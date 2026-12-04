// A small JSON API over two tables. Routes, queries and our own logic are
// kept apart, so each can be tested at the right level.
const express = require("express");
const { getPool } = require("./db");
const { summarise } = require("./summary");

function createApp() {
  const app = express();
  app.use(express.json());

  app.post("/users", async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!name) return res.status(400).json({ error: "A user needs a name" });
    const { rows } = await getPool().query("INSERT INTO users (name) VALUES ($1) RETURNING id, name", [name]);
    res.status(201).json(rows[0]);
  });

  app.get("/users", async (req, res) => {
    const { rows } = await getPool().query("SELECT id, name FROM users ORDER BY id");
    res.json(rows);
  });

  app.post("/users/:userId/projects", async (req, res) => {
    const { title, hours } = req.body ?? {};
    if (typeof title !== "string" || !title.trim() || !Number.isInteger(hours) || hours < 0) {
      return res.status(400).json({ error: "A project needs a title and a whole number of hours" });
    }
    try {
      const { rows } = await getPool().query(
        "INSERT INTO projects (title, hours, user_id) VALUES ($1, $2, $3) RETURNING id, title, hours, done",
        [title.trim(), hours, Number(req.params.userId) || 0],
      );
      res.status(201).json(rows[0]);
    } catch (error) {
      if (error.code === "23503") return res.status(404).json({ error: "No such user" }); // foreign key
      throw error;
    }
  });

  app.patch("/projects/:projectId/done", async (req, res) => {
    const { rows } = await getPool().query("UPDATE projects SET done = true WHERE id = $1 RETURNING id, title, hours, done", [Number(req.params.projectId) || 0]);
    if (rows.length === 0) return res.status(404).json({ error: "No such project" });
    res.json(rows[0]);
  });

  app.get("/users/:userId/summary", async (req, res) => {
    const { rows } = await getPool().query("SELECT title, hours, done FROM projects WHERE user_id = $1", [Number(req.params.userId) || 0]);
    res.json(summarise(rows));
  });

  return app;
}

module.exports = { createApp };
