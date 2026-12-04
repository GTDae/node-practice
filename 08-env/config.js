// Environment variables: values that come from where the program runs, not
// from the source code. Node puts them all on process.env.
//
// Three ways to set them, from the lesson:
//   NODE_ENV=prod PORT=3000 node 08-env/show.js      in the command itself
//   export NODE_ENV=prod                             for this shell session
//   node --env-file=08-env/.env 08-env/show.js       from a file
//
// Every value arrives as a string, so numbers and booleans need converting.
function readConfig(env = process.env) {
  const port = Number(env.PORT ?? 8080);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a whole number from 1 to 65535, got "${env.PORT}"`);
  }

  return {
    mode: env.NODE_ENV ?? "dev",
    isProduction: env.NODE_ENV === "prod",
    port,
    // "false" is a non-empty string, so it is truthy. Compare the text.
    verbose: env.VERBOSE === "true",
    // Secrets have no default. A missing one should be noticed.
    hasApiKey: Boolean(env.API_KEY),
  };
}

module.exports = { readConfig };
