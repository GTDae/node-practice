// These tests need the local PostgreSQL server to be running.
const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./app.js");
const { createPool } = require("./db/pool");
const { makeQueries } = require("./db/queries");
const { populate } = require("./db/populatedb");
const { createTestDatabase } = require("./testDatabase");

let database;
let pool;
let db;
let server;
let base;

before(async () => {
  database = await createTestDatabase("top_users_test");
  pool = createPool(database.connectionString);
  db = makeQueries(pool);
  server = createApp({ pool }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await pool.end();
  await database.drop();
});

// Every test starts from the three seeded rows.
beforeEach(async () => {
  await pool.query("DROP TABLE IF EXISTS usernames");
  await populate(database.connectionString);
});

const page = async (path) => (await fetch(base + path)).text();
const post = (path, fields = {}) =>
  fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
    redirect: "manual",
  });
const names = async (search) => (await db.getAllUsernames(search)).map((row) => row.username);

test("the populate script makes the table and seeds it", async () => {
  assert.deepEqual(await db.getAllUsernames(), [
    { id: 1, username: "Bryan" },
    { id: 2, username: "Odin" },
    { id: 3, username: "Damon" },
  ]);
});

test("GET / lists the usernames from the database", async () => {
  const html = await page("/");
  for (const name of ["Bryan", "Odin", "Damon"]) assert.ok(html.includes(`<li>${name}</li>`));
});

test("POST /new saves the username and redirects", async () => {
  const response = await post("/new", { username: "Thandi" });
  assert.equal(response.status, 302);
  assert.deepEqual(await names(), ["Bryan", "Odin", "Damon", "Thandi"]);
  assert.ok((await page("/")).includes("<li>Thandi</li>"));
});

test("the identity column numbers new rows by itself and refuses a hand picked id", async () => {
  await db.insertUsername("Thandi");
  const { rows } = await pool.query("SELECT id FROM usernames WHERE username = 'Thandi'");
  assert.equal(rows[0].id, 4);
  await assert.rejects(pool.query("INSERT INTO usernames (id, username) VALUES (99, 'x')"), /cannot insert a non-DEFAULT value into column "id"/);
});

test("an SQL injection attempt is stored as plain text and the table survives", async () => {
  const attack = "sike'); DROP TABLE usernames; --";
  const response = await post("/new", { username: attack });
  assert.equal(response.status, 302);
  assert.deepEqual(await names(), ["Bryan", "Odin", "Damon", attack]);
});

test("an empty username is refused with a 400", async () => {
  assert.equal((await post("/new", { username: "   " })).status, 400);
  assert.equal((await names()).length, 3);
});

test("GET /?search= filters in SQL, ignoring case", async () => {
  assert.deepEqual(await names("d"), ["Odin", "Damon"]);
  assert.deepEqual(await names("BRY"), ["Bryan"]);
  const html = await page("/?search=mon");
  assert.ok(html.includes("<li>Damon</li>"));
  assert.ok(!html.includes("<li>Bryan</li>"));
  assert.ok((await page("/?search=zzz")).includes("No usernames match."));
});

test("% and _ typed into the search are matched as themselves, not as wildcards", async () => {
  await db.insertUsername("100%_sure");
  assert.deepEqual(await names("%"), ["100%_sure"]);
  assert.deepEqual(await names("_"), ["100%_sure"]);
  assert.deepEqual(await names("0%_s"), ["100%_sure"]);
});

test("GET /delete only asks. It deletes nothing", async () => {
  const html = await page("/delete");
  assert.match(html, /<form action="\/delete" method="POST">/);
  assert.equal((await names()).length, 3);
});

test("POST /delete removes every username", async () => {
  const response = await post("/delete");
  assert.equal(response.status, 302);
  assert.deepEqual(await names(), []);
  assert.ok((await page("/")).includes("No usernames yet."));
});

test("createPool without a connection string says what is missing", () => {
  const saved = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  try {
    assert.throws(() => createPool(), /DATABASE_URL is not set/);
  } finally {
    if (saved !== undefined) process.env.DATABASE_URL = saved;
  }
});
