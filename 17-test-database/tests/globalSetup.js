// Runs once, before any test file. It loads the environment, makes sure the
// test database exists, and creates the tables in it.
const fs = require("node:fs");
const path = require("node:path");
const { Client } = require("pg");

module.exports = async () => {
  // Jest is not started with "node --env-file", so the .env file is loaded
  // here by hand. NODE_ENV is already "test": Jest set it.
  const envFile = path.join(__dirname, "..", ".env");
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
  process.env.TEST_DATABASE_URL ??= "postgresql://localhost:5432/test_node_practice";

  const { connectionString, SCHEMA } = require("../db");
  const url = new URL(connectionString()); // throws unless the name starts with test_
  const name = url.pathname.slice(1);

  const admin = new Client({ connectionString: Object.assign(new URL(url), { pathname: "/postgres" }).href });
  await admin.connect();
  const { rowCount } = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
  if (rowCount === 0) await admin.query(`CREATE DATABASE ${name}`); // name was checked by the pattern in db.js
  await admin.end();

  const client = new Client({ connectionString: url.href });
  await client.connect();
  await client.query(SCHEMA);
  await client.end();
};
