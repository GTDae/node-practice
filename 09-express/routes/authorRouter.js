// A router is a mini app for one group of routes. app.js mounts this one
// at /authors, so the paths here leave that part off.
const { Router } = require("express");
const { getAuthors, getAuthorById } = require("../controllers/authorController");

const authorRouter = Router();

authorRouter.get("/", getAuthors);
authorRouter.get("/:authorId", getAuthorById);

module.exports = authorRouter;
