// The Forms and Data Handling lesson's users app, with the assignment's
// extra fields and search. Run with: node --watch 11-forms/app.js
const express = require("express");
const path = require("node:path");
const { makeUsersRouter } = require("./routes/usersRouter");
const { UsersStorage } = require("./storages/usersStorage");

function createApp({ usersStorage = new UsersStorage() } = {}) {
  const app = express();

  app.set("views", path.join(__dirname, "views"));
  app.set("view engine", "ejs");

  // Forms send their fields as application/x-www-form-urlencoded. This
  // middleware parses that into req.body.
  app.use(express.urlencoded({ extended: true }));
  app.use("/", makeUsersRouter(usersStorage));

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, (error) => {
    if (error) throw error;
    console.log(`Express app listening on port ${PORT}!`);
  });
}

module.exports = { createApp };
