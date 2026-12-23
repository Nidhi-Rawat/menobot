const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestApp, daysAgo } = require("./helpers");

const ANSWERS = { typicalPeriodLength: 5, usualFlow: 4, diet: "vegan", avoidFoods: ["Onion"], allergies: ["peanut"] };
const PERIODS = [[8, 4], [38, 34], [66, 62]].map(([start, end]) => ({ startDate: daysAgo(start), endDate: daysAgo(end) }));
let app;
test.before(async () => { app = await startTestApp(); });
test.after(() => app.stop());

test("a new user needs the setup, and finishing it feeds every page", async () => {
  const user = await app.createUser("anu");
  assert.equal(user.user.setupDone, false);
  const { status, body } = await user.call("POST", "/setup", { periods: PERIODS, ...ANSWERS });
  assert.equal(status, 200);
  assert.equal(body.user.setupDone, true);
  assert.deepEqual([body.user.diet, body.user.avoidFoods, body.user.allergies, body.user.usualFlow], ["vegan", ["onion"], ["peanut"], 4]);

  assert.equal((await user.call("GET", "/cycles")).body.length, 3);
  assert.equal((await user.call("GET", "/auth/me")).body.user.setupDone, true);
  const data = (await user.call("GET", "/recommendations")).body;
  assert.equal(data.prediction.cycleLength, 29);
  assert.match(data.prediction.roughNote, /rough estimate: it uses only 2 of your cycles\. Log 1 more period /);
  assert.equal(data.stats.accuracy.count, 1);
});

test("a user who remembers nothing can still finish, and gets no invented dates", async () => {
  const user = await app.createUser("bela");
  const nothing = { periods: [], typicalPeriodLength: null, usualFlow: null, diet: "veg", avoidFoods: [], allergies: [] };
  assert.equal((await user.call("POST", "/setup", nothing)).status, 200);
  const data = (await user.call("GET", "/recommendations")).body;
  assert.equal(data.prediction, null);
  assert.match(data.stats.nextSteps[0].text, /first and last day of your most recent period/);
});

test("pressing Finish twice saves once and does not fail", async () => {
  const user = await app.createUser("bindu");
  for (let count = 1; count <= 2; count += 1) assert.equal((await user.call("POST", "/setup", { periods: PERIODS, ...ANSWERS })).status, 200);
  assert.equal((await user.call("GET", "/cycles")).body.length, 3);
});

test("one bad date saves nothing at all", async () => {
  const user = await app.createUser("chandni");
  const overlapping = [PERIODS[0], { startDate: daysAgo(6), endDate: daysAgo(3) }];
  assert.equal((await user.call("POST", "/setup", { periods: overlapping, ...ANSWERS })).status, 409);
  assert.equal((await user.call("POST", "/setup", { periods: [{ startDate: daysAgo(-2) }], ...ANSWERS })).status, 400);
  assert.equal((await user.call("GET", "/cycles")).body.length, 0);
  assert.equal((await user.call("GET", "/auth/me")).body.user.setupDone, false);
});

test("the answers can be changed later, and wrong ones are refused", async () => {
  const user = await app.createUser("devi");
  const save = (changes) => user.call("PUT", "/profile", { name: "Devi", typicalCycleLength: null, ...ANSWERS, ...changes });
  assert.equal((await save({ usualFlow: 2, diet: "egg" })).body.user.usualFlow, 2);
  for (const bad of [{ diet: "keto" }, { usualFlow: 1 }, { usualFlow: 6 }, { typicalPeriodLength: 0 }, { allergies: "milk" }, { avoidFoods: [""] }, { avoidFoods: ["x".repeat(41)] }, { allergies: [5] }]) {
    assert.equal((await save(bad)).status, 400, JSON.stringify(bad));
  }
});

test("the usual period length from the setup is used until a period has both dates", async () => {
  const user = await app.createUser("ekta");
  await user.call("POST", "/setup", { ...ANSWERS, typicalPeriodLength: 7, periods: [{ startDate: daysAgo(5), endDate: null }] });
  assert.equal((await user.call("GET", "/recommendations")).body.phase.periodLength, 7);
});
