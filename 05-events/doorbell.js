// Create, fire and listen for your own events.
// EventEmitter is Node's version of addEventListener: on() listens,
// emit() fires. Much of Node, servers included, is built on it.
const EventEmitter = require("node:events");

class Doorbell extends EventEmitter {
  #rings = 0;

  ring(visitor) {
    this.#rings += 1;
    // emit runs every listener for "ring", in the order they were added,
    // and passes the extra arguments along.
    this.emit("ring", visitor, this.#rings);

    if (this.#rings === 3) this.emit("annoyed");
  }
}

module.exports = { Doorbell };
