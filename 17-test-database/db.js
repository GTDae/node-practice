// The Testing Database Operations lesson: which database the app talks to
// depends on NODE_ENV. Jest sets NODE_ENV to "test" by itself, so under Jest
// this picks the test database and the real one is never touched.
const { Pool } = require("pg");

function connectionString(env = process.env) {
  const url = env.NODE_ENV === "test" ? env.TEST_DATABASE_URL : env.DATABASE_URL;
  if (!url) throw new Error(env.NODE_ENV === "test" ? "TEST_DATABASE_URL is not set" : "DATABASE_URL is not set");
  // A seatbelt on top of the switch: tests refuse to run against a database
  // whose name does not start with test_.
  if (env.NODE_ENV === "test" && !/\/test_[a-z0-9_]+(\?|$)/.test(url)) {
    throw new Error("Refusing to run tests: the test database's name must start with test_");
  }
  return url;
}

let pool;
// Made on first use, so just requiring this file connects to nothing.
const getPool = () => (pool ??= new Pool({ connectionString: connectionString() }));
const closePool = async () => {
  await pool?.end();
  pool = undefined;
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR ( 80 ) NOT NULL
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title VARCHAR ( 120 ) NOT NULL,
  hours INTEGER NOT NULL CHECK (hours >= 0),
  done BOOLEAN NOT NULL DEFAULT false,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE
);`;

module.exports = { connectionString, getPool, closePool, SCHEMA };
