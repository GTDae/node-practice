// The Authentication Basics lesson's app: sign up, log in and log out with
// Passport, sessions and bcrypt. Like the lesson, everything but the views is
// in this one file. A real project would split it up.
//
// Run with: node --env-file=13-auth/.env 13-auth/app.js
const path = require("node:path");
const express = require("express");
const session = require("express-session");
const { Passport } = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcryptjs");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  username VARCHAR ( 255 ) UNIQUE NOT NULL,
  password VARCHAR ( 255 ) NOT NULL
);`;

// The lesson uses 10. Each step up doubles the work of hashing one password,
// for the server and for anyone trying to guess.
const SALT_ROUNDS = 10;

function createApp({ pool, sessionSecret = process.env.SESSION_SECRET, saltRounds = SALT_ROUNDS }) {
  if (!sessionSecret) throw new Error("SESSION_SECRET is not set. Copy .env.sample to .env and fill it in.");

  const app = express();
  // Passport is normally one shared object. Making one for each app keeps
  // tests from sharing strategies.
  const passport = new Passport();

  app.set("views", path.join(__dirname, "views"));
  app.set("view engine", "ejs");

  // ----- Function one: the strategy -----
  // Called by passport.authenticate("local"). Given what was typed, it says
  // who the user is, or that there is no such user.
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const { rows } = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
        const user = rows[0];
        if (!user) return done(null, false, { message: "Incorrect username or password" });

        // compare hashes what was typed with the salt stored inside the saved
        // hash, and checks the two hashes match.
        const match = await bcrypt.compare(password, user.password);
        if (!match) return done(null, false, { message: "Incorrect username or password" });

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }),
  );

  // ----- Functions two and three: what goes in the session -----
  // Only the id is stored in the session. On each later request the id is
  // used to look the user up again, and the result becomes req.user.
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      const { rows } = await pool.query("SELECT id, username FROM users WHERE id = $1", [id]);
      // No row means the account is gone. false logs the session out.
      done(null, rows[0] ?? false);
    } catch (error) {
      done(error);
    }
  });

  // ----- Middleware, in the order Passport needs -----
  // 1. The session: reads the connect.sid cookie and loads req.session.
  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: "lax" },
    }),
  );
  // 2. Passport reads the user id out of the session and sets req.user.
  app.use(passport.session());
  // 3. Form bodies, for the sign up and log in forms.
  app.use(express.urlencoded({ extended: false }));
  // 4. The lesson's quick tip: every view can use currentUser.
  app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    next();
  });

  app.get("/", (req, res) => {
    // failureMessage: true leaves the strategy's messages here. Show the
    // newest once, then clear them.
    const messages = req.session.messages ?? [];
    req.session.messages = [];
    res.render("index", { error: messages.at(-1) });
  });

  app.get("/sign-up", (req, res) => res.render("sign-up-form", { error: null, username: "" }));

  app.post("/sign-up", async (req, res) => {
    const username = String(req.body?.username ?? "").trim();
    const password = String(req.body?.password ?? "");
    const refuse = (error) => res.status(400).render("sign-up-form", { error, username });

    if (!username || username.length > 255) return refuse("Choose a username of up to 255 characters.");
    // bcrypt only reads the first 72 bytes, so a longer password is refused
    // here and not silently cut short.
    if (password.length < 8 || Buffer.byteLength(password) > 72) return refuse("Choose a password of 8 to 72 characters.");

    // Never the password itself. The hash cannot be turned back into it.
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    try {
      await pool.query("INSERT INTO users (username, password) VALUES ($1, $2)", [username, hashedPassword]);
    } catch (error) {
      if (error.code === "23505") return refuse("That username is taken.");
      throw error;
    }
    res.redirect("/");
  });

  app.post(
    "/log-in",
    passport.authenticate("local", { successRedirect: "/", failureRedirect: "/", failureMessage: true }),
  );

  // The lesson logs out with a link, which is a GET. A GET should not change
  // anything: another site could log you out with an image tag. So this is a
  // POST from a small form.
  app.post("/log-out", (req, res, next) => {
    req.logout((error) => {
      if (error) return next(error);
      res.redirect("/");
    });
  });

  // A page only for logged in users, to show a guard.
  const mustBeLoggedIn = (req, res, next) => (req.isAuthenticated() ? next() : res.status(401).send("Please log in first."));
  app.get("/secret", mustBeLoggedIn, (req, res) => res.send(`Only ${req.user.username} can see this.`));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send("Internal Server Error");
  });

  return app;
}

if (require.main === module) {
  const { Pool } = require("pg");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const PORT = process.env.PORT || 3000;
  pool.query(SCHEMA).then(() => {
    createApp({ pool }).listen(PORT, (error) => {
      if (error) throw error;
      console.log(`app listening on port ${PORT}!`);
    });
  });
}

module.exports = { createApp, SCHEMA };
