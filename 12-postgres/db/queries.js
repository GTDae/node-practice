// Every SQL statement the app runs lives here. Controllers call these
// functions and never see SQL.
function makeQueries(pool) {
  // The assignment: search in SQL, not in JavaScript.
  // ILIKE is LIKE that ignores case. In a LIKE pattern % and _ are
  // wildcards, so any typed by the visitor are escaped with a backslash
  // first, to be matched as the plain characters they are.
  async function getAllUsernames(search = "") {
    if (search === "") {
      const { rows } = await pool.query("SELECT * FROM usernames ORDER BY id");
      return rows;
    }
    const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    const { rows } = await pool.query("SELECT * FROM usernames WHERE username ILIKE $1 ORDER BY id", [pattern]);
    return rows;
  }

  // $1 is a placeholder. The value travels to PostgreSQL separately from
  // the SQL text, so it can never be read as SQL. Building the string by
  // hand ("... VALUES ('" + username + "')") is how SQL injection happens.
  async function insertUsername(username) {
    await pool.query("INSERT INTO usernames (username) VALUES ($1)", [username]);
  }

  async function deleteAllUsernames() {
    const { rowCount } = await pool.query("DELETE FROM usernames");
    return rowCount;
  }

  return { getAllUsernames, insertUsername, deleteAllUsernames };
}

module.exports = { makeQueries };
