// A module made by hand. Whatever is put on module.exports is what another
// file gets back from require().
function greet(name) {
  return `Hello, ${name}!`;
}

function shout(text) {
  return text.toUpperCase();
}

// Not exported, so no other file can reach it.
const secret = "only this file can see me";

module.exports = { greet, shout };
