const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./app.js");

const FRONT_END = "https://blog.example.com";
let server;
let base;

beforeEach(async () => {
  server = createApp({ allowedOrigins: [FRONT_END] }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterEach(() => server.close());

const send = (method, path, body, headers = {}) =>
  fetch(base + path, {
    method,
    headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

// ---------- JSON and REST ----------

test("res.json sends JSON with the right content type", async () => {
  const response = await send("GET", "/users");
  assert.match(response.headers.get("content-type"), /^application\/json/);
  assert.deepEqual(await response.json(), [{ id: "1", username: "Robin Wieruch" }, { id: "2", username: "Dave Davids" }]);
});

test("a resource has two addresses: the collection and one thing in it", async () => {
  assert.equal((await (await send("GET", "/messages")).json()).length, 2);
  assert.deepEqual(await (await send("GET", "/messages/1")).json(), { id: "1", text: "Hello World", userId: "1" });
  assert.deepEqual(await (await send("GET", "/users/2")).json(), { id: "2", username: "Dave Davids" });
});

test("POST creates: 201, a Location header, and the new thing as JSON", async () => {
  const response = await send("POST", "/messages", { text: "Hi again" });
  assert.equal(response.status, 201);
  assert.equal(response.headers.get("location"), "/messages/3");
  assert.deepEqual(await response.json(), { id: "3", text: "Hi again", userId: "1" });
  assert.equal((await (await send("GET", "/messages")).json()).length, 3);
});

test("PUT updates and DELETE deletes, each on the address of the one thing", async () => {
  const updated = await send("PUT", "/messages/1", { text: "Hello again" });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).text, "Hello again");

  const deleted = await send("DELETE", "/messages/1");
  assert.equal(deleted.status, 204);
  assert.equal(await deleted.text(), "");
  assert.equal((await send("GET", "/messages/1")).status, 404);
});

test("the same address does different things for different verbs", async () => {
  assert.equal((await send("GET", "/messages")).status, 200);
  assert.equal((await send("POST", "/messages", { text: "x" })).status, 201);
  assert.equal((await send("DELETE", "/messages")).status, 404);
});

test("status codes say what went wrong, and the body is still JSON", async () => {
  const cases = [
    [await send("GET", "/messages/99"), 404, "No such message"],
    [await send("POST", "/messages", { text: "   " }), 400, "A message needs some text"],
    [await send("POST", "/messages", "{ not json"), 400, "The request body is not valid JSON"],
    [await send("PUT", "/messages/2", { text: "mine now" }), 403, "That is not your message"],
    [await send("DELETE", "/messages/2"), 403, "That is not your message"],
    [await send("GET", "/nope"), 404, "Not found"],
  ];
  for (const [response, status, error] of cases) {
    assert.equal(response.status, status, error);
    assert.deepEqual(await response.json(), { error });
  }
});

test("the custom middleware gives every route the current user", async () => {
  assert.deepEqual(await (await send("GET", "/session")).json(), { id: "1", username: "Robin Wieruch" });
});

// ---------- CORS ----------
// fetch in Node does not enforce the same origin policy. A browser does. So
// these tests read the headers a browser would base its decision on.

test("the listed front end is told it may read responses", async () => {
  const response = await send("GET", "/messages", undefined, { Origin: FRONT_END });
  assert.equal(response.headers.get("access-control-allow-origin"), FRONT_END);
});

test("another origin gets no permission header, so a browser would block its script from reading", async () => {
  const response = await send("GET", "/messages", undefined, { Origin: "https://evil.example.com" });
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  // The server still answered. CORS is enforced by the browser, not here.
  assert.equal(response.status, 200);
});

test("CORS on a single route: /users is open to every origin", async () => {
  const response = await send("GET", "/users", undefined, { Origin: "https://anyone.example.com" });
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
});

test("a preflight: before a PUT with JSON, the browser asks with OPTIONS and the server lists what is allowed", async () => {
  const response = await send("OPTIONS", "/messages/1", undefined, {
    Origin: FRONT_END,
    "Access-Control-Request-Method": "PUT",
    "Access-Control-Request-Headers": "content-type",
  });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), FRONT_END);
  assert.equal(response.headers.get("access-control-allow-methods"), "GET,POST,PUT,DELETE");
  assert.equal(response.headers.get("access-control-allow-headers"), "content-type");
});
