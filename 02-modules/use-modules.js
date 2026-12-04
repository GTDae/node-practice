// Three kinds of module, all loaded the same way.
// Run with: node 02-modules/use-modules.js

// 1. Built in to Node. The node: prefix says so plainly.
const os = require("node:os");
const path = require("node:path");

// 2. Your own file. The path starts with ./ or ../
const { greet, shout } = require("./greeter.js");

// 3. Installed from npm into node_modules. The name has no path.
//    const express = require("express");
//    npm init makes package.json, npm install <name> adds a dependency to it.

console.log(greet("Thandi"));
console.log(shout("lekker"));
console.log("Platform:", os.platform());
console.log("This folder is called:", path.basename(__dirname));
