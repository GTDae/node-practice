const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Doorbell } = require("./doorbell.js");

test("on() listens and emit() passes its arguments to the listener", () => {
  const bell = new Doorbell();
  const heard = [];
  bell.on("ring", (visitor, count) => heard.push(`${visitor} ${count}`));
  bell.ring("Pieter");
  bell.ring("Naledi");
  assert.deepEqual(heard, ["Pieter 1", "Naledi 2"]);
});

test("once() listens for the first event only", () => {
  const bell = new Doorbell();
  let first = null;
  bell.once("ring", (visitor) => (first = visitor));
  bell.ring("Pieter");
  bell.ring("Naledi");
  assert.equal(first, "Pieter");
});

test("off() removes a listener", () => {
  const bell = new Doorbell();
  let count = 0;
  const listener = () => (count += 1);
  bell.on("ring", listener);
  bell.ring("a");
  bell.off("ring", listener);
  bell.ring("b");
  assert.equal(count, 1);
});

test("emit is synchronous: listeners have run by the time it returns", () => {
  const bell = new Doorbell();
  const order = [];
  bell.on("ring", () => order.push("listener"));
  order.push("before");
  bell.ring("a");
  order.push("after");
  assert.deepEqual(order, ["before", "listener", "after"]);
});

test("a class can emit its own second event", () => {
  const bell = new Doorbell();
  let annoyed = false;
  bell.on("annoyed", () => (annoyed = true));
  bell.ring("a");
  bell.ring("a");
  assert.equal(annoyed, false);
  bell.ring("a");
  assert.equal(annoyed, true);
});
