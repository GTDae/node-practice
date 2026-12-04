// Project: Basic Informational Site.
// A Node server, with no framework, that sends one of four HTML files
// depending on the path of the request.
// Run with: node basic-informational-site/index.js  then open localhost:8080
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

// Which file answers which path. Anything not listed here gets the 404 page.
// Looking the path up in a fixed table also means a request can never name a
// file of its own choosing.
const pages = new Map([
  ["/", "index.html"],
  ["/about", "about.html"],
  ["/contact-me", "contact-me.html"],
]);

async function sendPage(res, status, file) {
  const html = await fs.readFile(path.join(__dirname, file), "utf8");
  res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

function createSite() {
  return http.createServer(async (req, res) => {
    try {
      // req.url is only the path and query, so URL needs a base to parse it.
      const { pathname } = new URL(req.url, "http://localhost");
      const file = pages.get(pathname);

      if (file) await sendPage(res, 200, file);
      else await sendPage(res, 404, "404.html");
    } catch (error) {
      // A file that cannot be read should not take the server down.
      console.error(error);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Something went wrong on the server.");
    }
  });
}

if (require.main === module) {
  const port = process.env.PORT || 8080;
  createSite().listen(port, () => console.log(`Listening on http://localhost:${port}`));
}

module.exports = { createSite };
