// Starts the app. Nothing here is our own logic, so nothing here is tested.
// Run with: node 16-supertest/app.js
const express = require("express");
const { makeIndexRouter } = require("./index");

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use("/", makeIndexRouter());

app.listen(3000, (error) => {
  if (error) throw error;
  console.log("running");
});
