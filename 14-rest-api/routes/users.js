const { Router } = require("express");

const router = Router();

// The collection, and one thing in it. Two addresses for each resource.
router.get("/", (req, res) => res.json(Object.values(req.context.models.users)));

router.get("/:userId", (req, res) => {
  const user = req.context.models.users[req.params.userId];
  if (!user) return res.status(404).json({ error: "No such user" });
  res.json(user);
});

module.exports = router;
