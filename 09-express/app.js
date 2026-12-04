// The Routes and Controllers lessons' library app.
// Run with: node --watch 09-express/app.js   (--watch restarts on a change)
const express = require("express");
const authorRouter = require("./routes/authorRouter");
const bookRouter = require("./routes/bookRouter");
const indexRouter = require("./routes/indexRouter");

function createApp({ log = () => {} } = {}) {
  const app = express();

  // Application-level middleware. It runs for every request, in the order
  // it is registered, before any route.
  app.use(express.urlencoded({ extended: true })); // parses form bodies into req.body
  app.use(express.json()); // parses JSON bodies into req.body

  // A middleware function made by hand: (req, res, next).
  app.use((req, res, next) => {
    log(`${req.method} ${req.path}`);
    req.requestedAt = "set by middleware"; // later functions can read this
    next(); // without this call the request would hang here for ever
  });

  // Routers, each mounted on a path. Order matters: the first match wins.
  app.use("/authors", authorRouter);
  app.use("/books", bookRouter);
  app.use("/", indexRouter);

  // Nothing matched. Not an error handler, only the last ordinary stop.
  app.use((req, res) => {
    res.status(404).send("Page not found");
  });

  // The error handler. Express knows it is one because it takes FOUR
  // parameters, and it must be registered last. Every thrown error and
  // every next(error) ends up here.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    log(`error: ${err.message}`);
    // Our own errors carry a status code. Anything else is a fault on our
    // side, and its details are not for the visitor.
    if (err.statusCode) res.status(err.statusCode).send(err.message);
    else res.status(500).send("Internal Server Error");
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp({ log: console.log }).listen(PORT, (error) => {
    if (error) throw error;
    console.log(`My first Express app - listening on port ${PORT}!`);
  });
}

module.exports = { createApp };
