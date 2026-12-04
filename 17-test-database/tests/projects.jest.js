// A second file that uses the same database. Without --runInBand this file
// and users.jest.js would run at once and reset each other's rows.
const request = require("supertest");
const { createApp } = require("../app");
const { resetDatabase, closePool, getPool } = require("./helpers");

const app = createApp();
let userId;

beforeEach(async () => {
  await resetDatabase();
  // Seed what every test here needs.
  userId = (await getPool().query("INSERT INTO users (name) VALUES ('Naledi') RETURNING id")).rows[0].id;
});
afterAll(closePool);

const addProject = (title, hours) => request(app).post(`/users/${userId}/projects`).send({ title, hours });

test("a project is created for a user", async () => {
  await addProject("Shed", 10).expect(201, { id: 1, title: "Shed", hours: 10, done: false });
});

test("a project for a user who does not exist is a 404, from the foreign key", async () => {
  await request(app).post("/users/999/projects").send({ title: "Shed", hours: 10 }).expect(404, { error: "No such user" });
});

test("bad input is refused before it reaches the database", async () => {
  await addProject("", 10).expect(400);
  await addProject("Shed", -1).expect(400);
  await addProject("Shed", 1.5).expect(400);
  expect((await getPool().query("SELECT 1 FROM projects")).rowCount).toBe(0);
});

test("the summary route: rows from the database, through our own logic, out as JSON", async () => {
  await addProject("Fence", 6);
  await addProject("Gate", 2);
  await addProject("Shed", 10);
  await request(app).patch("/projects/1/done").expect(200);
  await request(app).get(`/users/${userId}/summary`).expect(200, { total: 3, done: 1, hoursLogged: 6, hoursLeft: 12, next: ["Shed", "Gate"] });
});

test("deleting a user deletes their projects", async () => {
  await addProject("Shed", 10);
  await getPool().query("DELETE FROM users WHERE id = $1", [userId]);
  expect((await getPool().query("SELECT 1 FROM projects")).rowCount).toBe(0);
});
