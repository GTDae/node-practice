const { getPool, closePool } = require("../db");

// Back to a known, empty state. Every test starts from here, so no test can
// pass or fail because of what another one left behind.
// With Prisma the lesson's version is:
//   await prisma.$transaction([prisma.project.deleteMany(), prisma.user.deleteMany()]);
async function resetDatabase() {
  await getPool().query("TRUNCATE users, projects RESTART IDENTITY CASCADE");
}

module.exports = { resetDatabase, closePool, getPool };
