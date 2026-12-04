const { Router } = require("express");
const { makeUsersController } = require("../controllers/usersController");

function makeUsersRouter(usersStorage) {
  const usersRouter = Router();
  const usersController = makeUsersController(usersStorage);

  usersRouter.get("/", usersController.usersListGet);
  usersRouter.get("/create", usersController.usersCreateGet);
  usersRouter.post("/create", usersController.usersCreatePost);
  usersRouter.get("/search", usersController.usersSearchGet);
  usersRouter.get("/:id/update", usersController.usersUpdateGet);
  usersRouter.post("/:id/update", usersController.usersUpdatePost);
  // HTML forms can only send GET and POST, so delete is a POST to its own path.
  usersRouter.post("/:id/delete", usersController.usersDeletePost);

  return usersRouter;
}

module.exports = { makeUsersRouter };
