function makeUsernameController(db) {
  async function getUsernames(req, res) {
    // GET /?search=sup  The search form is a GET form, so it lands on req.query.
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const usernames = await db.getAllUsernames(search);
    res.render("index", { usernames, search });
  }

  function createUsernameGet(req, res) {
    res.render("new", { error: null });
  }

  async function createUsernamePost(req, res) {
    const username = String(req.body?.username ?? "").trim();
    if (username === "" || username.length > 255) {
      return res.status(400).render("new", { error: "A username must be 1 to 255 characters." });
    }
    await db.insertUsername(username);
    res.redirect("/");
  }

  function deleteUsernamesGet(req, res) {
    res.render("delete");
  }

  // Deleting is a POST. A GET must never change data: links get followed by
  // browsers preloading pages and by search engines.
  async function deleteUsernamesPost(req, res) {
    await db.deleteAllUsernames();
    res.redirect("/");
  }

  return { getUsernames, createUsernameGet, createUsernamePost, deleteUsernamesGet, deleteUsernamesPost };
}

module.exports = { makeUsernameController };
