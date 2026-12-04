// Unit tests. Our own logic, tested with plain arrays. No database, no
// server, and they run in a few milliseconds.
const { summarise } = require("../summary");

test("an empty list", () => {
  expect(summarise([])).toEqual({ total: 0, done: 0, hoursLogged: 0, hoursLeft: 0, next: [] });
});

test("hours are split between done and open work", () => {
  const result = summarise([
    { title: "Fence", hours: 6, done: true },
    { title: "Gate", hours: 2, done: false },
    { title: "Shed", hours: 10, done: false },
  ]);
  expect(result).toMatchObject({ total: 3, done: 1, hoursLogged: 6, hoursLeft: 12 });
});

test("open work is listed biggest first, ties by title, and the input is left alone", () => {
  const projects = [
    { title: "Gate", hours: 2, done: false },
    { title: "Shed", hours: 10, done: false },
    { title: "Braai", hours: 10, done: false },
  ];
  expect(summarise(projects).next).toEqual(["Braai", "Shed", "Gate"]);
  expect(projects[0].title).toBe("Gate");
});
