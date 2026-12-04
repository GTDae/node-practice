// Project: Basic Informational Site, rewritten with Express as the
// Introduction to Express lesson asks. The plain Node version is in this
// file's git history (commit H).
// Run with: node basic-informational-site/index.js  then open localhost:8080
const express = require("express");
const path = require("node:path");

const page = (file) => path.join(__dirname, file);

function createSite() {
  const app = express();

  // A route: an HTTP verb, a path, and what to do when both match.
  app.get("/", (req, res) => res.sendFile(page("index.html")));
  app.get("/about", (req, res) => res.sendFile(page("about.html")));
  app.get("/contact-me", (req, res) => res.sendFile(page("contact-me.html")));

  // Routes are tried in order, so this catch-all only sees what the three
  // above did not match.
  app.use((req, res) => res.status(404).sendFile(page("404.html")));

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 8080;
  createSite().listen(PORT, (error) => {
    // Without this, a startup error such as a port in use fails silently.
    if (error) throw error;
    console.log(`Listening on http://localhost:${PORT}`);
  });
}

module.exports = { createSite };
