// The API Security lesson: JSON Web Tokens.
//
// A JWT is three base64url parts joined by dots: header.payload.signature.
// The payload is NOT secret. Anyone can read it. The signature is what
// matters: it proves the server made the token and nobody changed it.
const jwt = require("jsonwebtoken");

function makeTokens({ secret, expiresIn = "1h" }) {
  // HS256 signs and verifies with one shared secret. A short secret can be
  // guessed by trying, so insist on a long one.
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be at least 32 characters.");

  return {
    // Called once, after a login has been checked. "sub" (subject) is the
    // standard claim for who the token is about.
    sign(user) {
      return jwt.sign({ sub: String(user.id), username: user.username }, secret, { algorithm: "HS256", expiresIn });
    },

    // Throws if the signature is wrong, the token has expired, or it was
    // signed some other way. Naming the algorithm matters: without it a
    // forged token could choose its own.
    verify(token) {
      return jwt.verify(token, secret, { algorithms: ["HS256"] });
    },
  };
}

module.exports = { makeTokens };
