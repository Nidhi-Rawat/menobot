const test = require("node:test");
const assert = require("node:assert/strict");
const { getPoolSize } = require("../config/db");

test("the local database gets one connection, so users can never receive each other's answers", () => {
  assert.equal(getPoolSize("postgres://postgres:postgres@127.0.0.1:5433/postgres"), 1);
  assert.equal(getPoolSize("postgres://postgres:postgres@localhost:5433/postgres"), 1);
});

test("a hosted database gets several connections", () => {
  assert.equal(getPoolSize("postgres://user:secret@db.example.com/menobot"), 5);
});
