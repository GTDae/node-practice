const { Router } = require("express");

const router = Router();

// "Who am I?" The tutorial's pretend login: a middleware sets req.context.me.
router.get("/", (req, res) => res.json(req.context.me));

module.exports = router;
