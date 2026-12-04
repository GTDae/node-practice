const { Router } = require("express");

const router = Router();

// REST: the address names the thing, the verb names the action.
//   GET    /messages             read them all
//   POST   /messages             create one
//   GET    /messages/:messageId  read one
//   PUT    /messages/:messageId  replace one
//   DELETE /messages/:messageId  delete one

router.get("/", (req, res) => res.json(Object.values(req.context.models.messages)));

router.get("/:messageId", (req, res) => {
  const message = req.context.models.messages[req.params.messageId];
  if (!message) return res.status(404).json({ error: "No such message" });
  res.json(message);
});

router.post("/", (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) return res.status(400).json({ error: "A message needs some text" });

  const { models, me } = req.context;
  const message = { id: models.newMessageId(), text, userId: me.id };
  models.messages[message.id] = message;
  // 201 Created, with the address of the new thing in the Location header.
  res.status(201).location(`/messages/${message.id}`).json(message);
});

router.put("/:messageId", (req, res) => {
  const { models, me } = req.context;
  const message = models.messages[req.params.messageId];
  if (!message) return res.status(404).json({ error: "No such message" });
  if (message.userId !== me.id) return res.status(403).json({ error: "That is not your message" });
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) return res.status(400).json({ error: "A message needs some text" });
  message.text = text;
  res.json(message);
});

router.delete("/:messageId", (req, res) => {
  const { models, me } = req.context;
  const message = models.messages[req.params.messageId];
  if (!message) return res.status(404).json({ error: "No such message" });
  if (message.userId !== me.id) return res.status(403).json({ error: "That is not your message" });
  delete models.messages[req.params.messageId];
  // 204 No Content: it worked and there is nothing to send back.
  res.status(204).end();
});

module.exports = router;
