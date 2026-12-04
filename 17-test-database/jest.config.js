// Jest settings for this folder's tests. They run with:
//   npm run test:db
// which adds --runInBand, so the test files run one after another. Two
// files resetting the same database at the same time would trip each other.
module.exports = {
  rootDir: __dirname,
  testMatch: ["**/tests/*.jest.js"],
  globalSetup: "./tests/globalSetup.js",
};
