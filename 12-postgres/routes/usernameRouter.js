const { Router } = require("express");
const { makeUsernameController } = require("../controllers/usernameController");

function makeUsernameRouter(db) {
  const router = Router();
  const controller = makeUsernameController(db);

  router.get("/", controller.getUsernames);
  router.get("/new", controller.createUsernameGet);
  router.post("/new", controller.createUsernamePost);
  router.get("/delete", controller.deleteUsernamesGet);
  router.post("/delete", controller.deleteUsernamesPost);

  return router;
}

module.exports = { makeUsernameRouter };
