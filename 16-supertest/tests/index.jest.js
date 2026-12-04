// The lesson's tests, with Jest and SuperTest. Run with: npm run test:jest
//
// SuperTest is given the Express app itself. It starts the app on a spare
// port for the length of one request and closes it again, so no test ever
// calls app.listen.
const request = require("supertest");
const express = require("express");
const { makeIndexRouter } = require("../index");

// A fresh app for every test. The file under test is the router. This
// small app exists only to mount it, with just the middleware it needs.
let app;
beforeEach(() => {
  app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use("/", makeIndexRouter());
});

// ----- the lesson's two tests, with the done callback -----

// "done" tells Jest the test has finished. SuperTest calls it when given as
// the last argument of the last expect, with an error if one failed.
test("index route works", (done) => {
  request(app)
    .get("/")
    .expect("Content-Type", /json/)
    .expect({ name: "frodo" })
    .expect(200, done);
});

test("testing route works", (done) => {
  request(app)
    .post("/test")
    .type("form")
    .send({ item: "hey" })
    .then(() => {
      request(app)
        .get("/test")
        .expect({ array: ["hey"] }, done);
    });
});

// ----- the same again with async and await, and no done -----

test("a request is a promise, so it can be awaited", async () => {
  await request(app).post("/test").type("form").send({ item: "hey" }).expect(200).expect("success!");
  const response = await request(app).get("/test");
  expect(response.status).toBe(200);
  expect(response.body).toEqual({ array: ["hey"] });
});

// ----- what expect can check -----

describe(".expect()", () => {
  test("a number is the status", async () => {
    await request(app).get("/").expect(200);
    await request(app).get("/nope").expect(404);
  });

  test("two arguments are a header and its value, as a string or a pattern", async () => {
    await request(app).get("/").expect("Content-Type", "application/json; charset=utf-8").expect("Content-Type", /json/);
  });

  test("an object or a string is the body", async () => {
    await request(app).get("/").expect({ name: "frodo" });
    await request(app).post("/test").type("form").send({ item: "x" }).expect("success!");
  });

  test("a function gets the whole response, for anything else", async () => {
    await request(app)
      .get("/")
      .expect((response) => {
        if (!("name" in response.body)) throw new Error("no name in the body");
      });
  });

  test("a failed expect rejects, which fails the test", async () => {
    await expect(request(app).get("/").expect(404)).rejects.toThrow('expected 404 "Not Found", got 200 "OK"');
  });
});

// ----- what comes from SuperAgent: building the request -----

describe("SuperAgent's methods work on a SuperTest request", () => {
  test(".send with an object sends JSON by default", async () => {
    await request(app).post("/test").send({ item: "from json" }).expect(200);
    await request(app).get("/test").expect({ array: ["from json"] });
  });

  test(".type('form') sends it as a form", async () => {
    const response = await request(app).post("/test").type("form").send({ item: "from a form" });
    expect(response.request.header["Content-Type"]).toBe("application/x-www-form-urlencoded");
  });

  test(".set sets a request header", async () => {
    await request(app).get("/secret").expect(401).expect("WWW-Authenticate", "Bearer");
    await request(app).get("/secret").set("Authorization", "Bearer let-me-in").expect(200, { secret: "the ring" });
  });

  test(".query builds the query string", async () => {
    await request(app).get("/search").query({ q: "ring", page: 2 }).expect({ query: { q: "ring", page: "2" } });
  });

  test("redirects are not followed unless asked", async () => {
    await request(app).get("/old-page").expect(301).expect("Location", "/");
    await request(app).get("/old-page").redirects(1).expect(200, { name: "frodo" });
  });

  test("the response has status, headers, body and text", async () => {
    const response = await request(app).post("/test").send({});
    expect(response.status).toBe(400);
    expect(response.headers["content-type"]).toMatch(/json/);
    expect(response.body).toEqual({ error: "Send an item" });
    expect(response.text).toBe('{"error":"Send an item"}');
  });
});

// ----- state -----

test("each test gets its own app, so one test's items are not in the next", async () => {
  await request(app).get("/test").expect({ array: [] });
});
