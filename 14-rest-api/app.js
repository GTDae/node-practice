// The API Basics lesson: an Express app that speaks JSON, laid out the REST
// way, with CORS. Coded along the lines of the tutorial the lesson assigns.
// Run with: node 14-rest-api/app.js
const express = require("express");
const cors = require("cors");
const { createModels } = require("./models");

function createApp({ allowedOrigins = [] } = {}) {
  const app = express();
  const models = createModels();

  // ----- CORS -----
  // A browser will not let a page read a response from another origin
  // unless that server says it may. These headers are how the server says it.
  //
  // The public, read only part of the API is open to any origin.
  const openToAll = cors();
  // Everything else is only for the front ends on the list.
  const listedOnly = cors({ origin: allowedOrigins, methods: ["GET", "POST", "PUT", "DELETE"] });

  app.use("/users", openToAll); // CORS on a single route
  app.use(listedOnly); // CORS for the whole app

  // JSON bodies. express.json() fills req.body, as express.urlencoded() did
  // for forms.
  app.use(express.json());

  // The tutorial's custom middleware: every route gets the models and a
  // pretend logged in user through req.context.
  app.use((req, res, next) => {
    req.context = { models, me: models.users[1] };
    next();
  });

  app.use("/session", require("./routes/session"));
  app.use("/users", require("./routes/users"));
  app.use("/messages", require("./routes/messages"));

  // An API answers in JSON even when it has nothing, or has broken.
  app.use((req, res) => res.status(404).json({ error: "Not found" }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    // Bad JSON in a request body arrives here from express.json().
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "The request body is not valid JSON" });
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp({ allowedOrigins: ["http://localhost:5173"] }).listen(PORT, (error) => {
    if (error) throw error;
    console.log(`REST API listening on port ${PORT}`);
  });
}

module.exports = { createApp };
