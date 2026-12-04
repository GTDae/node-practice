const { test } = require("node:test");
const assert = require("node:assert/strict");
const { describeUrl, pathOf } = require("./parse.js");

test("splits an address into its parts", () => {
  assert.deepEqual(describeUrl("https://example.com:8080/shop/tongs?colour=red&size=2#reviews"), {
    protocol: "https:",
    host: "example.com:8080",
    hostname: "example.com",
    port: "8080",
    pathname: "/shop/tongs",
    search: "?colour=red&size=2",
    query: { colour: "red", size: "2" },
    hash: "#reviews",
  });
});

test("the default port comes back as an empty string", () => {
  assert.equal(describeUrl("https://example.com/").port, "");
});

test("an address that is not a URL throws", () => {
  assert.throws(() => describeUrl("not a url"), TypeError);
});

test("pathOf pulls the path out of what a Node request gives you", () => {
  assert.equal(pathOf("/about?ref=home"), "/about");
  assert.equal(pathOf("/"), "/");
});
