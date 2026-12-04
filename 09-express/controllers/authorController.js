// Controllers are the functions at the end of a route's chain. They read
// the request, ask the model (db.js here) for data, and send a response.
const db = require("../db");
const CustomNotFoundError = require("../errors/CustomNotFoundError");

async function getAuthors(req, res) {
  res.json(await db.getAuthors());
}

async function getAuthorById(req, res) {
  // Route parameters are always strings.
  const author = await db.getAuthorById(Number(req.params.authorId));

  // Throwing is enough. Express 5 catches errors from async handlers and
  // hands them to the error handler, so there is no try/catch here.
  if (!author) throw new CustomNotFoundError("Author not found");

  res.send(`Author Name: ${author.name}`);
}

module.exports = { getAuthors, getAuthorById };
