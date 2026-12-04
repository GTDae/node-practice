// A stand-in for a database: arrays in memory and async functions that read
// them, so the controllers already use await the way they will with a real one.
const authors = [
  { id: 1, name: "Bryan" },
  { id: 2, name: "Christian" },
  { id: 3, name: "Jason" },
];

const books = [
  { id: 1, title: "Eloquent JavaScript", authorId: 1 },
  { id: 2, title: "You Don't Know JS", authorId: 2 },
  { id: 3, title: "JavaScript: The Good Parts", authorId: 3 },
  { id: 4, title: "A Second Book", authorId: 1 },
];

async function getAuthors() {
  return authors;
}

async function getAuthorById(authorId) {
  return authors.find((author) => author.id === authorId);
}

async function getBooks({ authorId } = {}) {
  if (authorId === undefined) return books;
  return books.filter((book) => book.authorId === authorId);
}

async function getBookById(bookId) {
  // Id 13 is cursed, so there is a way to see a 500 error on purpose.
  if (bookId === 13) throw new Error("The database fell over");
  return books.find((book) => book.id === bookId);
}

module.exports = { getAuthors, getAuthorById, getBooks, getBookById };
