const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestApp, daysAgo } = require("./helpers");
const { query, closePool } = require("../config/db");

const SCORES = { cramps: 3, mood: 2, fatigue: 3, flow: 2 };
let app;
test.before(async () => { app = await startTestApp(); });
test.after(() => app.stop());

test("logging periods feeds prediction, phase, meals, care and calendar", async () => {
  const user = await app.createUser("kavya");
  for (const [start, end] of [[70, 66], [40, 36], [10, 6]]) {
    assert.equal((await user.call("POST", "/cycles", { startDate: daysAgo(start), endDate: daysAgo(end) })).status, 201);
  }
  assert.equal((await user.call("POST", "/symptoms", SCORES)).body.pain.score, 5.2);

  const data = (await user.call("GET", "/recommendations?region=europe&diet=nonveg")).body;
  assert.equal(data.prediction.date, daysAgo(-20));
  assert.equal(data.phase.cycleDay, 11);
  assert.equal(data.phase.key, "follicular");
  assert.equal(data.meals.nutrient, "protein");
  assert.equal(data.meals.items[0].diet, "nonveg");
  assert.equal(data.care.type, "Gentle poses");
  for (const part of ["prediction", "phase", "pain", "meals", "care", "pcos", "accuracy"]) {
    assert.ok(data[part].reason.length > 10, `${part} must explain itself`);
  }

  const { days } = (await user.call("GET", `/cycles/calendar?month=${data.today.slice(0, 7)}`)).body;
  assert.equal(days.length % 7, 0);
  assert.equal(days.find((day) => day.date === data.today).phase, data.phase.key);
});

test("a new user with no data gets empty results, not an error", async () => {
  const user = await app.createUser("lata");
  const { status, body } = await user.call("GET", "/recommendations");
  assert.equal(status, 200);
  assert.deepEqual([body.prediction, body.phase, body.pain, body.meals], [null, null, null, null]);
});

test("wrong dates and overlaps are refused", async () => {
  const user = await app.createUser("mira");
  const add = (startDate, endDate) => user.call("POST", "/cycles", { startDate, endDate });
  assert.equal((await add(daysAgo(-3))).status, 400);
  assert.equal((await add("2026-02-30")).status, 400);
  assert.equal((await add(daysAgo(10), daysAgo(12))).status, 400);
  const saved = await add(daysAgo(30), daysAgo(26));
  assert.equal((await add(daysAgo(30))).status, 409);
  assert.equal((await add(daysAgo(28))).status, 409);
  assert.equal((await add(daysAgo(32), daysAgo(29))).status, 409);
  assert.equal((await user.call("PUT", `/cycles/${saved.body.id}`, { startDate: daysAgo(30), endDate: daysAgo(25) })).status, 200);
});

test("two overlapping periods sent at the same moment: only one is saved", async () => {
  const user = await app.createUser("meena");
  const results = await Promise.all([
    user.call("POST", "/cycles", { startDate: daysAgo(20), endDate: daysAgo(16) }),
    user.call("POST", "/cycles", { startDate: daysAgo(19), endDate: daysAgo(15) }),
  ]);
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
});

test("saving symptoms twice on one day updates that day", async () => {
  const user = await app.createUser("nisha");
  await user.call("POST", "/symptoms", SCORES);
  await user.call("POST", "/symptoms", { ...SCORES, cramps: 5 });
  const entries = (await user.call("GET", "/symptoms")).body;
  assert.deepEqual([entries.length, entries[0].cramps], [1, 5]);
  assert.equal((await user.call("POST", "/symptoms", { ...SCORES, cramps: 6 })).status, 400);
  assert.equal((await user.call("POST", "/symptoms", { ...SCORES, cramps: "3" })).status, 400);
});

test("bug 1: if the database is down the user sees an error, not a fake success", async () => {
  const user = await app.createUser("ojaswi");
  const realUrl = process.env.DATABASE_URL;
  await closePool();
  process.env.DATABASE_URL = "postgres://x:x@127.0.0.1:1/x";
  const result = await user.call("POST", "/symptoms", SCORES);
  await closePool();
  process.env.DATABASE_URL = realUrl;
  assert.equal(result.status, 503);
  assert.match(result.body.message, /nothing was saved/);
  assert.equal((await query("SELECT 1 FROM symptom_logs WHERE user_id = $1", [user.user.id])).rowCount, 0);
});
