const { Router } = require("express");
const controller = require("../controllers/bookController");

const bookRouter = Router();

// Router-level middleware: runs only for requests that come through this
// router, so only for paths starting with /books.
bookRouter.use((req, res, next) => {
  res.set("X-Section", "books");
  next();
});

bookRouter.get("/", controller.getBooks);
bookRouter.get("/:bookId", controller.getBookById);
bookRouter.get("/:bookId/reserve", controller.getReserveForm);
bookRouter.post("/:bookId/reserve", controller.reserveBook);

module.exports = bookRouter;
