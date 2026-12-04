const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./app.js");

let server;
let base;
const logged = [];

before(async () => {
  server = createApp({ log: (line) => logged.push(line) }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const get = (path, options) => fetch(base + path, options);

test("each router answers for its own group of paths", async () => {
  assert.equal(await (await get("/")).text(), "Home");
  assert.equal(await (await get("/about")).text(), "About");
  assert.equal(await (await get("/authors/2")).text(), "Author Name: Christian");
  assert.equal((await (await get("/authors")).json()).length, 3);
  assert.equal((await (await get("/books/1")).json()).title, "Eloquent JavaScript");
});

test("the verb is part of the match: GET and POST on one path are two routes", async () => {
  assert.equal(await (await get("/contact")).text(), "Contact form");
  const posted = await get("/contact", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "name=Naledi",
  });
  assert.equal(posted.status, 201);
  assert.equal(await posted.text(), "Thanks, Naledi");
});

test("route parameters land on req.params, query parameters on req.query", async () => {
  const body = await (await get("/odin/messages/79687378?sort=date&sort=likes&direction=ascending")).json();
  assert.deepEqual(body, {
    params: { username: "odin", messageId: "79687378" },
    query: { sort: ["date", "likes"], direction: "ascending" },
  });
});

test("query parameters change the answer without changing the route", async () => {
  const byAuthor = await (await get("/books?authorId=1&sort=title")).json();
  assert.deepEqual(byAuthor.map((book) => book.title), ["A Second Book", "Eloquent JavaScript"]);
  assert.equal((await (await get("/books")).json()).length, 4);
});

test("res.json sets the JSON content type, res.send with text does not", async () => {
  assert.match((await get("/books")).headers.get("content-type"), /^application\/json/);
  assert.match((await get("/about")).headers.get("content-type"), /^text\/html/);
});

test("router-level middleware touches only that router's requests", async () => {
  assert.equal((await get("/books/1")).headers.get("x-section"), "books");
  assert.equal((await get("/authors/1")).headers.get("x-section"), null);
});

test("application-level middleware ran for every request, before the route", async () => {
  logged.length = 0;
  await get("/about");
  await get("/books/2");
  assert.deepEqual(logged, ["GET /about", "GET /books/2"]);
});

test("a POST answers with a redirect", async () => {
  const response = await get("/books/3/reserve", { method: "POST", redirect: "manual" });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/books/3");
});

test("a custom error thrown in an async controller becomes a 404 with its message", async () => {
  const response = await get("/authors/99");
  assert.equal(response.status, 404);
  assert.equal(await response.text(), "Author not found");
});

test("any other error becomes a 500 and its details stay on the server", async () => {
  logged.length = 0;
  const response = await get("/books/13");
  assert.equal(response.status, 500);
  assert.equal(await response.text(), "Internal Server Error");
  assert.ok(logged.includes("error: The database fell over"));
});

test("a path no route matches gets the 404 middleware", async () => {
  const response = await get("/no/such/page/here");
  assert.equal(response.status, 404);
  assert.equal(await response.text(), "Page not found");
});
