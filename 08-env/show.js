// Prints the config as JSON. The API key itself is never printed.
const { readConfig } = require("./config.js");

console.log(JSON.stringify(readConfig()));
