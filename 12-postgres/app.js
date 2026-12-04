// The Using PostgreSQL lesson's app: usernames kept in a real database.
// Run with: node --env-file=12-postgres/.env 12-postgres/app.js
const express = require("express");
const path = require("node:path");
const { makeUsernameRouter } = require("./routes/usernameRouter");
const { makeQueries } = require("./db/queries");

function createApp({ pool }) {
  const app = express();
  app.set("views", path.join(__dirname, "views"));
  app.set("view engine", "ejs");
  app.use(express.urlencoded({ extended: true }));
  app.use("/", makeUsernameRouter(makeQueries(pool)));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send("Internal Server Error");
  });

  return app;
}

if (require.main === module) {
  const { createPool } = require("./db/pool");
  const PORT = process.env.PORT || 3000;
  createApp({ pool: createPool() }).listen(PORT, (error) => {
    if (error) throw error;
    console.log(`Express app listening on port ${PORT}!`);
  });
}

module.exports = { createApp };
