// Create, read, update and delete files with the fs module.
// fs/promises gives the same functions as promises, so they work with await.
const fs = require("node:fs/promises");
const path = require("node:path");

function makeNotes(folder) {
  const fileFor = (name) => path.join(folder, `${name}.txt`);

  return {
    // Create. The "wx" flag makes writeFile fail if the file already exists.
    async create(name, text) {
      await fs.writeFile(fileFor(name), text, { flag: "wx" });
    },

    // Read. Without "utf8" you get raw bytes (a Buffer), not a string.
    read(name) {
      return fs.readFile(fileFor(name), "utf8");
    },

    // Update, two ways: add to the end, or replace everything.
    append(name, text) {
      return fs.appendFile(fileFor(name), text);
    },
    replace(name, text) {
      return fs.writeFile(fileFor(name), text);
    },

    rename(from, to) {
      return fs.rename(fileFor(from), fileFor(to));
    },

    // Delete.
    remove(name) {
      return fs.unlink(fileFor(name));
    },

    async list() {
      const files = await fs.readdir(folder);
      return files.map((file) => path.basename(file, ".txt")).sort();
    },
  };
}

module.exports = { makeNotes };
