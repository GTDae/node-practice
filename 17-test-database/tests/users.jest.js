// Integration tests: the route, the query and a real PostgreSQL database
// together. The database is the test one, chosen by NODE_ENV.
const request = require("supertest");
const { createApp } = require("../app");
const { connectionString } = require("../db");
const { resetDatabase, closePool, getPool } = require("./helpers");

const app = createApp();
beforeEach(resetDatabase);
afterAll(closePool);

test("under Jest the app is pointed at the test database", () => {
  expect(process.env.NODE_ENV).toBe("test");
  expect(connectionString()).toBe(process.env.TEST_DATABASE_URL);
  expect(connectionString()).toMatch(/\/test_/);
});

test("the switch: development uses DATABASE_URL, test uses TEST_DATABASE_URL, and a badly named test database is refused", () => {
  const env = { DATABASE_URL: "postgresql://localhost/app", TEST_DATABASE_URL: "postgresql://localhost/test_app" };
  expect(connectionString({ ...env, NODE_ENV: "development" })).toBe("postgresql://localhost/app");
  expect(connectionString({ ...env, NODE_ENV: "test" })).toBe("postgresql://localhost/test_app");
  expect(() => connectionString({ NODE_ENV: "test", TEST_DATABASE_URL: "postgresql://localhost/app" })).toThrow(/must start with test_/);
  expect(() => connectionString({ NODE_ENV: "test" })).toThrow("TEST_DATABASE_URL is not set");
});

test("creating a user writes a row", async () => {
  await request(app).post("/users").send({ name: "  Naledi " }).expect(201, { id: 1, name: "Naledi" });
  const { rows } = await getPool().query("SELECT * FROM users");
  expect(rows).toEqual([{ id: 1, name: "Naledi" }]);
});

test("the table is empty again at the start of the next test, and ids start again from 1", async () => {
  await request(app).get("/users").expect(200, []);
  await request(app).post("/users").send({ name: "Thabo" }).expect(201, { id: 1, name: "Thabo" });
});

test("a user needs a name", async () => {
  await request(app).post("/users").send({ name: "   " }).expect(400, { error: "A user needs a name" });
  await request(app).get("/users").expect([]);
});
