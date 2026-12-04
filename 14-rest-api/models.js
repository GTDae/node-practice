// Stand-in data for the API Basics lesson. A fresh copy for each app, so
// tests do not share state.
function createModels() {
  let nextMessageId = 3;
  const users = {
    1: { id: "1", username: "Robin Wieruch" },
    2: { id: "2", username: "Dave Davids" },
  };
  const messages = {
    1: { id: "1", text: "Hello World", userId: "1" },
    2: { id: "2", text: "By World", userId: "2" },
  };
  return { users, messages, newMessageId: () => String(nextMessageId++) };
}

module.exports = { createModels };
