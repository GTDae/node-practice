const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { makeNotes } = require("./notes.js");

// Every test gets an empty folder of its own in the system's temp directory.
async function freshNotes() {
  return makeNotes(await fs.mkdtemp(path.join(os.tmpdir(), "notes-")));
}

test("create then read", async () => {
  const notes = await freshNotes();
  await notes.create("shopping", "boerewors\n");
  assert.equal(await notes.read("shopping"), "boerewors\n");
});

test("create refuses to overwrite a file that is already there", async () => {
  const notes = await freshNotes();
  await notes.create("shopping", "boerewors\n");
  await assert.rejects(notes.create("shopping", "other"), { code: "EEXIST" });
  assert.equal(await notes.read("shopping"), "boerewors\n");
});

test("append adds to the end and replace swaps the lot", async () => {
  const notes = await freshNotes();
  await notes.create("shopping", "boerewors\n");
  await notes.append("shopping", "rolls\n");
  assert.equal(await notes.read("shopping"), "boerewors\nrolls\n");
  await notes.replace("shopping", "nothing\n");
  assert.equal(await notes.read("shopping"), "nothing\n");
});

test("rename and list", async () => {
  const notes = await freshNotes();
  await notes.create("b", "");
  await notes.create("a", "");
  await notes.rename("b", "c");
  assert.deepEqual(await notes.list(), ["a", "c"]);
});

test("remove deletes, and reading a missing file is an ENOENT error", async () => {
  const notes = await freshNotes();
  await notes.create("gone", "x");
  await notes.remove("gone");
  await assert.rejects(notes.read("gone"), { code: "ENOENT" });
});
