// The Testing Routes and Controllers lesson's router. To be tested, a thing
// has to be exported, which a router in its own file already is.
const express = require("express");

function makeIndexRouter() {
  const index = express.Router();
  const array = [];

  index.get("/", (req, res) => {
    res.json({ name: "frodo" });
  });

  index.get("/test", (req, res) => res.json({ array }));

  index.post("/test", (req, res) => {
    if (!req.body?.item) return res.status(400).json({ error: "Send an item" });
    array.push(req.body.item);
    res.send("success!");
  });

  // Extra routes, to try more of SuperTest on.
  index.get("/secret", (req, res) => {
    if (req.get("Authorization") !== "Bearer let-me-in") return res.status(401).set("WWW-Authenticate", "Bearer").json({ error: "No" });
    res.json({ secret: "the ring" });
  });
  index.get("/old-page", (req, res) => res.redirect(301, "/"));
  index.get("/search", (req, res) => res.json({ query: req.query }));

  return index;
}

module.exports = { makeIndexRouter };
