// These tests need the local PostgreSQL server to be running.
const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
const { createApp, SCHEMA } = require("./app.js");
const { createTestDatabase } = require("./testDatabase");

let database;
let pool;
let server;
let base;

before(async () => {
  database = await createTestDatabase("top_auth_test");
  pool = new Pool({ connectionString: database.connectionString });
  // 4 salt rounds keeps the tests quick. The app's own default is 10.
  server = createApp({ pool, sessionSecret: "test-only-secret", saltRounds: 4 }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await pool.end();
  await database.drop();
});

beforeEach(async () => {
  await pool.query("DROP TABLE IF EXISTS users");
  await pool.query(SCHEMA);
});

// fetch keeps no cookies, so this is a tiny browser: it remembers the
// cookies a response sets and sends them back on the next request.
function browser() {
  let cookie = "";
  const request = async (path, options = {}) => {
    const response = await fetch(base + path, { redirect: "manual", ...options, headers: { ...options.headers, cookie } });
    const set = response.headers.getSetCookie();
    if (set.length > 0) cookie = set.map((line) => line.split(";")[0]).join("; ");
    return response;
  };
  return {
    get: (path) => request(path),
    post: (path, fields = {}) =>
      request(path, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fields) }),
    cookie: () => cookie,
  };
}

const naledi = { username: "naledi", password: "correct horse battery" };

test("signing up stores a bcrypt hash, never the password", async () => {
  const response = await browser().post("/sign-up", naledi);
  assert.equal(response.status, 302);

  const { rows } = await pool.query("SELECT * FROM users");
  assert.equal(rows.length, 1);
  assert.notEqual(rows[0].password, naledi.password);
  assert.match(rows[0].password, /^\$2[aby]\$04\$.{53}$/); // version, rounds, then salt and hash
  assert.equal(await bcrypt.compare(naledi.password, rows[0].password), true);
  assert.equal(await bcrypt.compare("wrong", rows[0].password), false);
});

test("two users with the same password get different hashes, because each has its own salt", async () => {
  await browser().post("/sign-up", naledi);
  await browser().post("/sign-up", { ...naledi, username: "thabo" });
  const { rows } = await pool.query("SELECT password FROM users");
  assert.notEqual(rows[0].password, rows[1].password);
});

test("signing up does not log you in, and the home page asks you to", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);
  assert.ok((await (await tab.get("/")).text()).includes("Please log in"));
});

test("logging in sets a session cookie and the home page greets you", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);
  const response = await tab.post("/log-in", naledi);
  assert.equal(response.status, 302);
  assert.match(tab.cookie(), /^connect\.sid=/);
  assert.match(response.headers.getSetCookie()[0], /HttpOnly/);
  assert.ok((await (await tab.get("/")).text()).includes("Welcome back naledi"));
});

test("the session cookie holds a signed session id, not the user or the password", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);
  await tab.post("/log-in", naledi);
  const value = decodeURIComponent(tab.cookie());
  assert.ok(!value.includes("naledi"));
  assert.ok(!value.includes("correct horse"));
});

test("a wrong password and an unknown user get the same message, shown once", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);

  await tab.post("/log-in", { ...naledi, password: "not the password" });
  const first = await (await tab.get("/")).text();
  assert.ok(first.includes("Incorrect username or password"));
  assert.ok(first.includes("Please log in"));
  assert.ok(!(await (await tab.get("/")).text()).includes("Incorrect"));

  const other = browser();
  await other.post("/log-in", { username: "nobody", password: "whatever it is" });
  assert.ok((await (await other.get("/")).text()).includes("Incorrect username or password"));
});

test("each browser has its own session", async () => {
  const one = browser();
  const two = browser();
  await one.post("/sign-up", naledi);
  await one.post("/log-in", naledi);
  assert.ok((await (await one.get("/")).text()).includes("Welcome back"));
  assert.ok((await (await two.get("/")).text()).includes("Please log in"));
});

test("a guarded page needs a login", async () => {
  const tab = browser();
  assert.equal((await tab.get("/secret")).status, 401);
  await tab.post("/sign-up", naledi);
  await tab.post("/log-in", naledi);
  const response = await tab.get("/secret");
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "Only naledi can see this.");
});

test("logging out ends the session, and it is a POST, not a link", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);
  await tab.post("/log-in", naledi);

  assert.equal((await tab.get("/log-out")).status, 404);
  assert.equal((await tab.get("/secret")).status, 200);

  assert.equal((await tab.post("/log-out")).status, 302);
  assert.equal((await tab.get("/secret")).status, 401);
});

test("a cookie that was tampered with is not a login", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);
  await tab.post("/log-in", naledi);
  const forged = tab.cookie().slice(0, -3) + "abc";
  const response = await fetch(base + "/secret", { headers: { cookie: forged } });
  assert.equal(response.status, 401);
});

test("if the account is deleted, its session stops working", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);
  await tab.post("/log-in", naledi);
  await pool.query("DELETE FROM users");
  assert.equal((await tab.get("/secret")).status, 401);
});

test("sign up refuses a taken username, a short password and a password bcrypt would cut short", async () => {
  const tab = browser();
  await tab.post("/sign-up", naledi);

  const taken = await tab.post("/sign-up", naledi);
  assert.equal(taken.status, 400);
  assert.ok((await taken.text()).includes("That username is taken."));

  assert.equal((await tab.post("/sign-up", { username: "thabo", password: "short" })).status, 400);
  assert.equal((await tab.post("/sign-up", { username: "thabo", password: "x".repeat(73) })).status, 400);
  assert.equal((await pool.query("SELECT 1 FROM users")).rowCount, 1);
});

test("the app will not start without a session secret", () => {
  assert.throws(() => createApp({ pool, sessionSecret: "" }), /SESSION_SECRET is not set/);
});
