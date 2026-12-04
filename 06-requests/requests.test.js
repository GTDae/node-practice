// The HTTP module from both sides: the hello world server answers, and
// fetch (built in to Node) makes the requests.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { createHelloServer } = require("../01-hello/server.js");

// Port 0 asks the system for any free port, so tests never clash.
function start(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${server.address().port}`));
  });
}

test("the hello world server answers every request the same way", async (t) => {
  const server = createHelloServer();
  const base = await start(server);
  t.after(() => server.close());

  for (const path of ["/", "/anything", "/at/all"]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "text/html");
    assert.equal(await response.text(), "Hello World!");
  }
});

test("a server sees the method, the url and the body of a request", async (t) => {
  const seen = {};
  const server = http.createServer((req, res) => {
    seen.method = req.method;
    seen.url = req.url;
    // The body arrives in chunks, as events.
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      seen.body = JSON.parse(body);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ saved: true }));
    });
  });
  const base = await start(server);
  t.after(() => server.close());

  const response = await fetch(`${base}/notes?draft=1`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Braai" }),
  });

  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { saved: true });
  assert.deepEqual(seen, { method: "POST", url: "/notes?draft=1", body: { title: "Braai" } });
});
