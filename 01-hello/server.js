// The lesson's first server. Run with: node 01-hello/server.js
// then open http://localhost:8080
const http = require("node:http");

// createServer takes one callback. Node calls it every time a request
// arrives. Nothing here runs in a fixed order from top to bottom: the code
// says what to do WHEN something happens. That is "event driven".
function createHelloServer() {
  return http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("Hello World!");
  });
}

// Only listen when this file is run directly, so tests can import it and
// start it on a port of their own.
if (require.main === module) {
  createHelloServer().listen(8080, () => {
    console.log("Listening on http://localhost:8080");
  });
}

module.exports = { createHelloServer };
