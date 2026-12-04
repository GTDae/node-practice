const { Router } = require("express");

const indexRouter = Router();

indexRouter.get("/", (req, res) => res.send("Home"));
indexRouter.get("/about", (req, res) => res.send("About"));
indexRouter.get("/contact", (req, res) => res.send("Contact form"));

// req.body exists because app.js registered express.urlencoded().
indexRouter.post("/contact", (req, res) => {
  res.status(201).send(`Thanks, ${req.body.name}`);
});

// Two route parameters in one path. Whatever sits in each slot lands on
// req.params under the name after the colon.
indexRouter.get("/:username/messages/:messageId", (req, res) => {
  res.json({ params: req.params, query: req.query });
});

module.exports = indexRouter;
