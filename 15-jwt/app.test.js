const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { createApp } = require("./app.js");
const { makeTokens } = require("./tokens");

const SECRET = "test-only-secret-that-is-long-enough-to-pass";
let server;
let base;

before(async () => {
  server = createApp({ secret: SECRET }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const logIn = async (password = "correct horse battery") =>
  fetch(`${base}/log-in`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "naledi", password }) });
const getPrivate = (authorization) => fetch(`${base}/private`, { headers: authorization ? { Authorization: authorization } : {} });
const decodePart = (part) => JSON.parse(Buffer.from(part, "base64url").toString());

test("logging in returns a token made of three parts", async () => {
  const response = await logIn();
  assert.equal(response.status, 200);
  const { token } = await response.json();
  assert.equal(token.split(".").length, 3);
});

test("the payload is readable by anyone, so it must hold nothing secret", async () => {
  const { token } = await (await logIn()).json();
  const [header, payload] = token.split(".").map((part, index) => (index < 2 ? decodePart(part) : part));
  assert.deepEqual(header, { alg: "HS256", typ: "JWT" });
  assert.equal(payload.sub, "1");
  assert.equal(payload.username, "naledi");
  assert.equal(payload.exp - payload.iat, 3600); // expires an hour after it was issued
  assert.equal(payload.password, undefined);
});

test("a wrong password gets no token", async () => {
  const response = await logIn("guess");
  assert.equal(response.status, 401);
  assert.equal((await response.json()).token, undefined);
});

test("the token in an Authorization header opens the protected route, with no cookie and no session", async () => {
  const login = await logIn();
  assert.equal(login.headers.get("set-cookie"), null);
  const { token } = await login.json();
  const response = await getPrivate(`Bearer ${token}`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).user, { id: 1, username: "naledi" });
});

test("no token, or the wrong scheme, is a 401 that says how to authenticate", async () => {
  for (const authorization of [undefined, "Bearer", "Basic abc", "token-without-a-scheme"]) {
    const response = await getPrivate(authorization);
    assert.equal(response.status, 401, String(authorization));
    assert.equal(response.headers.get("www-authenticate"), "Bearer");
  }
  assert.equal((await fetch(`${base}/public`)).status, 200);
});

test("changing the payload breaks the signature", async () => {
  const { token } = await (await logIn()).json();
  const [header, payload, signature] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ ...decodePart(payload), sub: "2", username: "admin" })).toString("base64url");
  const response = await getPrivate(`Bearer ${header}.${forged}.${signature}`);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, "That token is not valid");
});

test("a token signed with a different secret is refused", async () => {
  const other = jwt.sign({ sub: "1", username: "naledi" }, "some-other-secret-that-is-also-long-enough");
  assert.equal((await getPrivate(`Bearer ${other}`)).status, 401);
});

test("a token that claims to need no signature is refused", async () => {
  const part = (object) => Buffer.from(JSON.stringify(object)).toString("base64url");
  const unsigned = `${part({ alg: "none", typ: "JWT" })}.${part({ sub: "1", username: "naledi" })}.`;
  assert.equal((await getPrivate(`Bearer ${unsigned}`)).status, 401);
});

test("an expired token is refused, with a message that says so", async () => {
  const expired = jwt.sign({ sub: "1", username: "naledi" }, SECRET, { expiresIn: -10 });
  const response = await getPrivate(`Bearer ${expired}`);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, "That token has expired. Log in again.");
});

test("sign and verify are a pair, and the secret must be long", () => {
  const tokens = makeTokens({ secret: SECRET, expiresIn: "5m" });
  const payload = tokens.verify(tokens.sign({ id: 7, username: "thabo" }));
  assert.equal(payload.sub, "7");
  assert.equal(payload.exp - payload.iat, 300);
  assert.throws(() => makeTokens({ secret: "short" }), /at least 32 characters/);
  assert.throws(() => makeTokens({}), /at least 32 characters/);
});
