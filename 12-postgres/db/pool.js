// A Pool keeps a few connections to the database open and hands one out
// for each query. Opening a connection is slow, so a web server reuses them.
// (A Client is one connection you open and close yourself. Fine for a
// one-off script such as populatedb.js.)
const { Pool } = require("pg");

// The assignment: connection details come from the environment, not the code.
// DATABASE_URL looks like postgresql://role:password@host:5432/database
function createPool(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.sample to .env and fill it in.");
  }
  return new Pool({ connectionString });
}

module.exports = { createPool };
