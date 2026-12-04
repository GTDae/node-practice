const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./app.js");
const { UsersStorage } = require("./storages/usersStorage");

let server;
let base;
let usersStorage;

beforeEach(async () => {
  usersStorage = new UsersStorage();
  server = createApp({ usersStorage }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterEach(() => server.close());

const page = async (path) => (await fetch(base + path)).text();
const post = (path, fields) =>
  fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
    redirect: "manual",
  });

const thandi = { firstName: "Thandi", lastName: "Mokoena", email: "thandi@example.com", age: "34", bio: "Braai master" };

test("a valid form creates a user and redirects to the list", async () => {
  const response = await post("/create", thandi);
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/");
  assert.match(await page("/"), /ID: 0, Name: Thandi Mokoena, Email: thandi@example.com, Age: 34, Bio: Braai master/);
});

test("sanitisers run before the value is stored: trimmed, and age becomes a number", async () => {
  await post("/create", { ...thandi, firstName: "  Thandi  ", age: " 34 " });
  const user = usersStorage.getUser(0);
  assert.equal(user.firstName, "Thandi");
  assert.equal(user.age, 34);
});

test("only validated fields are stored, whatever else the request carries", async () => {
  await post("/create", { ...thandi, isAdmin: "true" });
  assert.equal("isAdmin" in usersStorage.getUser(0), false);
});

test("an invalid form is a 400 with one message per problem and nothing stored", async () => {
  const response = await post("/create", { firstName: "Th4ndi", lastName: "Averyveryverylongname", email: "not-an-email", age: "12", bio: "x".repeat(201) });
  assert.equal(response.status, 400);
  const html = await response.text();
  for (const message of [
    "First name must only contain letters.",
    "Last name must be between 1 and 10 characters.",
    "Email must be formatted properly, like name@example.com.",
    "Age must be a number between 18 and 120.",
    "Bio can be at most 200 characters.",
  ]) {
    assert.ok(html.includes(message), message);
  }
  assert.equal(usersStorage.getUsers().length, 0);
});

test("email is required, age and bio are optional", async () => {
  const missing = await post("/create", { firstName: "Thandi", lastName: "Mokoena", email: "" });
  assert.equal(missing.status, 400);
  const html = await missing.text();
  assert.ok(html.includes("Email is required."));
  assert.ok(!html.includes("formatted properly"));

  const minimal = await post("/create", { firstName: "Thandi", lastName: "Mokoena", email: "thandi@example.com", age: "", bio: "" });
  assert.equal(minimal.status, 302);
  assert.equal(usersStorage.getUser(0).age, undefined);
});

test("age must be a whole number from 18 to 120", async () => {
  for (const age of ["17", "121", "abc", "30.5"]) {
    assert.equal((await post("/create", { ...thandi, age })).status, 400, age);
  }
  for (const age of ["18", "120"]) {
    assert.equal((await post("/create", { ...thandi, age })).status, 302, age);
  }
});

test("a refused form comes back with what was typed, escaped", async () => {
  const html = await (await post("/create", { ...thandi, firstName: '"><script>x</script>' })).text();
  assert.ok(html.includes('value="&#34;&gt;&lt;script&gt;x&lt;/script&gt;"'));
  assert.ok(!html.includes("<script>x</script>"));
  assert.ok(html.includes('value="thandi@example.com"'));
});

test("the update form is filled with the user, and posting it changes them", async () => {
  await post("/create", thandi);
  const form = await page("/0/update");
  assert.match(form, /<form action="\/0\/update" method="POST">/);
  assert.ok(form.includes('value="Thandi"'));

  const response = await post("/0/update", { ...thandi, firstName: "Thando", age: "" });
  assert.equal(response.status, 302);
  assert.equal(usersStorage.getUser(0).firstName, "Thando");
  assert.equal(usersStorage.getUsers().length, 1);
});

test("an invalid update is refused and the user is unchanged", async () => {
  await post("/create", thandi);
  const response = await post("/0/update", { ...thandi, email: "nope" });
  assert.equal(response.status, 400);
  assert.equal(usersStorage.getUser(0).email, "thandi@example.com");
});

test("updating a user who does not exist is a 404", async () => {
  assert.equal((await fetch(base + "/7/update")).status, 404);
  assert.equal((await post("/7/update", thandi)).status, 404);
});

test("delete removes the user", async () => {
  await post("/create", thandi);
  const response = await post("/0/delete", {});
  assert.equal(response.status, 302);
  assert.equal(usersStorage.getUsers().length, 0);
});

test("search is a GET form, so the fields arrive in the query string", async () => {
  await post("/create", thandi);
  await post("/create", { firstName: "Pieter", lastName: "Botha", email: "piet@example.org" });
  await post("/create", { firstName: "Naledi", lastName: "Mokoena", email: "naledi@example.com" });

  const form = await page("/search");
  assert.match(form, /<form action="\/search" method="GET">/);
  assert.ok(!form.includes("<h2>Results</h2>"));

  const byName = await page("/search?name=mokoena");
  assert.ok(byName.includes("Thandi Mokoena, thandi@example.com"));
  assert.ok(byName.includes("Naledi Mokoena, naledi@example.com"));
  assert.ok(!byName.includes("Pieter"));

  const byEmail = await page("/search?email=example.org");
  assert.ok(byEmail.includes("Pieter Botha, piet@example.org"));
  assert.ok(!byEmail.includes("Thandi"));

  const both = await page("/search?name=mokoena&email=naledi");
  assert.equal(both.match(/<li>/g).length, 1);

  assert.ok((await page("/search?name=zzz")).includes("No users match."));
});

test("the search form keeps the terms, escaped", async () => {
  const html = await page("/search?name=" + encodeURIComponent('"><b>'));
  assert.ok(html.includes('value="&#34;&gt;&lt;b&gt;"'));
});
