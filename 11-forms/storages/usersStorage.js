// The lesson's stand-in for a database: a class holding users in memory.
class UsersStorage {
  constructor() {
    this.storage = {};
    this.id = 0;
  }

  addUser({ firstName, lastName, email, age, bio }) {
    const id = this.id;
    this.storage[id] = { id, firstName, lastName, email, age, bio };
    this.id += 1;
    return this.storage[id];
  }

  getUsers() {
    return Object.values(this.storage);
  }

  getUser(id) {
    return this.storage[id];
  }

  updateUser(id, { firstName, lastName, email, age, bio }) {
    this.storage[id] = { id, firstName, lastName, email, age, bio };
  }

  deleteUser(id) {
    delete this.storage[id];
  }

  // The assignment's search. Either field may be left out. Matching ignores
  // case and looks for the text anywhere in the name or email.
  searchUsers({ name = "", email = "" }) {
    const wantedName = name.toLowerCase();
    const wantedEmail = email.toLowerCase();

    return this.getUsers().filter((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      return fullName.includes(wantedName) && user.email.toLowerCase().includes(wantedEmail);
    });
  }
}

module.exports = { UsersStorage };
