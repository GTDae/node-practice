const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./app.js");

let server;
let base;

before(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const page = async (path) => (await fetch(base + path)).text();

test("res.render fills the template with the values it was given", async () => {
  const html = await page("/");
  assert.match(html, /<h1>EJS rocks!<\/h1>/);
  assert.match(html, /<title>Homepage<\/title>/);
});

test("the included navbar gets its links", async () => {
  const html = await page("/");
  assert.match(html, /<a href="\/">Home<\/a>/);
  assert.match(html, /<a href="\/about">About<\/a>/);
});

test("a loop includes a template from a subfolder once per user", async () => {
  const html = await page("/");
  assert.deepEqual(html.match(/<li>(Rose|Cake|Biff)<\/li>/g), ["<li>Rose</li>", "<li>Cake</li>", "<li>Biff</li>"]);
});

test("the output tag escapes HTML, so text from a visitor cannot become markup", async () => {
  const html = await page("/?message=" + encodeURIComponent("<script>alert(1)</script>"));
  assert.ok(html.includes("<h1>&lt;script&gt;alert(1)&lt;/script&gt;</h1>"));
  assert.ok(!html.includes("<script>alert(1)</script>"));
});

test("locals.foo is safe when foo was never passed", async () => {
  assert.match(await page("/"), /<p id="optional"><\/p>/);
});

test("a bare name that was never passed is a ReferenceError", async () => {
  const response = await fetch(base + "/broken");
  assert.equal(response.status, 500);
  assert.equal(await response.text(), "Template error: ReferenceError");
});

test("values set on res.locals in middleware reach the view", async () => {
  assert.match(await page("/"), /<p id="greeting">Not signed in<\/p>/);
  assert.match(await page("/?as=Thandi"), /<p id="greeting">Signed in as Thandi<\/p>/);
});

test("express.static serves a file from public with no route written for it", async () => {
  const response = await fetch(base + "/styles.css");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/css/);
});
