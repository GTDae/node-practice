#! /usr/bin/env node
// Creates the usernames table and puts three rows in it. Run it once.
//
//   node 12-postgres/db/populatedb.js <database-url>
//
// The address is an argument, so the same script on this machine can fill
// the local database or, once, a hosted one.
const { Client } = require("pg");

const SQL = `
CREATE TABLE IF NOT EXISTS usernames (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  username VARCHAR ( 255 )
);

INSERT INTO usernames (username)
VALUES
  ('Bryan'),
  ('Odin'),
  ('Damon');
`;

async function populate(connectionString) {
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query(SQL);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  const connectionString = process.argv[2] ?? process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("usage: node db/populatedb.js <database-url>");
    process.exit(1);
  }
  console.log("seeding...");
  populate(connectionString).then(
    () => console.log("done"),
    (error) => {
      console.error(error.message);
      process.exit(1);
    },
  );
}

module.exports = { populate, SQL };
