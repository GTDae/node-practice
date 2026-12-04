const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { readConfig } = require("./config.js");

const show = path.join(__dirname, "show.js");
const sample = path.join(__dirname, ".env.sample");

test("sensible defaults when nothing is set", () => {
  assert.deepEqual(readConfig({}), { mode: "dev", isProduction: false, port: 8080, verbose: false, hasApiKey: false });
});

test("values are strings and get converted", () => {
  const config = readConfig({ NODE_ENV: "prod", PORT: "3000", VERBOSE: "true", API_KEY: "abc" });
  assert.deepEqual(config, { mode: "prod", isProduction: true, port: 3000, verbose: true, hasApiKey: true });
  assert.equal(typeof config.port, "number");
});

test('the string "false" does not switch a setting on', () => {
  assert.equal(readConfig({ VERBOSE: "false" }).verbose, false);
});

test("a port that is not a number is refused", () => {
  assert.throws(() => readConfig({ PORT: "eighty" }), /PORT must be/);
});

// A clean environment for the child processes, so nothing from this shell
// leaks in.
const clean = { PATH: process.env.PATH };

test("variables set for one command reach the program", () => {
  const out = execFileSync(process.execPath, [show], { env: { ...clean, NODE_ENV: "prod", PORT: "4000" } });
  assert.deepEqual(JSON.parse(out), { mode: "prod", isProduction: true, port: 4000, verbose: false, hasApiKey: false });
});

test("node --env-file loads them from a file", () => {
  const out = execFileSync(process.execPath, [`--env-file=${sample}`, show], { env: clean });
  assert.deepEqual(JSON.parse(out), { mode: "dev", isProduction: false, port: 3000, verbose: true, hasApiKey: true });
});

test("--env-file fails on a missing file, --env-file-if-exists does not", () => {
  const missing = path.join(__dirname, "no-such.env");
  assert.throws(() => execFileSync(process.execPath, [`--env-file=${missing}`, show], { env: clean, stdio: "pipe" }));
  const out = execFileSync(process.execPath, [`--env-file-if-exists=${missing}`, show], { env: clean });
  assert.equal(JSON.parse(out).mode, "dev");
});
