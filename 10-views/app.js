// The Views lesson: EJS templates rendered by Express.
// Run with: node --watch 10-views/app.js
const express = require("express");
const path = require("node:path");

function createApp() {
  const app = express();

  // Where the templates live, and which engine turns them into HTML.
  app.set("views", path.join(__dirname, "views"));
  app.set("view engine", "ejs");

  // Static assets: every file in public/ is served at its own path.
  app.use(express.static(path.join(__dirname, "public")));

  const links = [
    { href: "/", text: "Home" },
    { href: "/about", text: "About" },
  ];
  const users = ["Rose", "Cake", "Biff"];

  // res.locals is the other way to hand values to a view: set them in a
  // middleware, and any later res.render in the chain can use them.
  app.use((req, res, next) => {
    if (req.query.as) res.locals.signedInAs = req.query.as;
    next();
  });

  // res.render("index", {...}) finds views/index.ejs, runs it with these
  // values, and sends the HTML that comes out.
  app.get("/", (req, res) => {
    res.render("index", { message: req.query.message ?? "EJS rocks!", links, users });
  });

  app.get("/broken", (req, res) => res.render("broken"));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    res.status(500).send(`Template error: ${err.name}`);
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, (error) => {
    if (error) throw error;
    console.log(`Listening on http://localhost:${PORT}`);
  });
}

module.exports = { createApp };
