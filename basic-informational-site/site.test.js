const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createSite } = require("./index.js");

let server;
let base;

before(async () => {
  // createSite() gives an Express app. Its listen() returns the real server.
  server = createSite().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const routes = [
  ["/", 200, "<h1>Home</h1>"],
  ["/about", 200, "<h1>About</h1>"],
  ["/contact-me", 200, "<h1>Contact me</h1>"],
];

for (const [path, status, heading] of routes) {
  test(`${path} sends the right page`, async () => {
    const response = await fetch(base + path);
    assert.equal(response.status, status);
    assert.equal(response.headers.get("content-type").toLowerCase(), "text/html; charset=utf-8");
    assert.ok((await response.text()).includes(heading));
  });
}

test("a query string does not change which page is sent", async () => {
  const response = await fetch(`${base}/about?ref=home`);
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes("<h1>About</h1>"));
});

for (const path of ["/nope", "/about/team", "/index.html", "/about.html", "/..%2Fpackage.json", "/index.js"]) {
  test(`${path} gets the 404 page with a 404 status`, async () => {
    const response = await fetch(base + path);
    assert.equal(response.status, 404);
    assert.ok((await response.text()).includes("404: page not found"));
  });
}
