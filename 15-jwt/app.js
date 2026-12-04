// Token authentication on an API. Compare with 13-auth, which used a
// session and a cookie:
//
//   Session: the server remembers who is logged in. The browser holds an id.
//   Token:   the server remembers nothing. The client holds a signed note
//            that says who it is, and shows it on every request.
//
// Run with: JWT_SECRET=<32 or more characters> node 15-jwt/app.js
const express = require("express");
const { makeTokens } = require("./tokens");

// A stand-in for a users table and a password check.
const USERS = [{ id: 1, username: "naledi", password: "correct horse battery" }];

function createApp({ secret = process.env.JWT_SECRET, expiresIn } = {}) {
  const app = express();
  const tokens = makeTokens({ secret, expiresIn });
  app.use(express.json());

  // Custom middleware that guards a route. It reads the header
  //   Authorization: Bearer <token>
  // verifies the token and puts the user on req.user.
  function verifyToken(req, res, next) {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token) {
      // 401 means "I do not know who you are". WWW-Authenticate says how to tell me.
      return res.status(401).set("WWW-Authenticate", "Bearer").json({ error: "Send a token in the Authorization header" });
    }
    try {
      const payload = tokens.verify(token);
      req.user = { id: Number(payload.sub), username: payload.username };
      next();
    } catch (error) {
      const expired = error.name === "TokenExpiredError";
      res.status(401).set("WWW-Authenticate", 'Bearer error="invalid_token"').json({ error: expired ? "That token has expired. Log in again." : "That token is not valid" });
    }
  }

  // Logging in swaps a username and password for a token, once.
  app.post("/log-in", (req, res) => {
    const user = USERS.find((candidate) => candidate.username === req.body?.username && candidate.password === req.body?.password);
    if (!user) return res.status(401).json({ error: "Wrong username or password" });
    res.json({ token: tokens.sign(user) });
  });

  app.get("/public", (req, res) => res.json({ message: "Anyone can read this" }));
  app.get("/private", verifyToken, (req, res) => res.json({ message: `Only ${req.user.username} can read this`, user: req.user }));

  app.use((req, res) => res.status(404).json({ error: "Not found" }));
  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, (error) => {
    if (error) throw error;
    console.log(`JWT practice listening on port ${PORT}`);
  });
}

module.exports = { createApp };
