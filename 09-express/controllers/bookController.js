const db = require("../db");
const CustomNotFoundError = require("../errors/CustomNotFoundError");

// GET /books?authorId=1&sort=title
// Query parameters arrive on req.query. They are optional extras, not part
// of the path, so the same route matches with or without them.
async function getBooks(req, res) {
  const { authorId, sort } = req.query;
  const books = [...(await db.getBooks(authorId === undefined ? {} : { authorId: Number(authorId) }))];

  if (sort === "title") books.sort((a, b) => a.title.localeCompare(b.title));

  res.json(books);
}

async function getBookById(req, res) {
  const book = await db.getBookById(Number(req.params.bookId));
  if (!book) throw new CustomNotFoundError("Book not found");
  res.json(book);
}

function getReserveForm(req, res) {
  res.send(`Reserve form for book ${req.params.bookId}`);
}

function reserveBook(req, res) {
  // After a successful POST, redirect, so a refresh does not post again.
  res.redirect(`/books/${req.params.bookId}`);
}

module.exports = { getBooks, getBookById, getReserveForm, reserveBook };
