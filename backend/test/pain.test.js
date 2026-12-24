const test = require("node:test");
const assert = require("node:assert/strict");
const { calculatePain, getPainCategory } = require("../rules/pain");
const generateInsights = require("../rules/insights");

const entry = (logDate, cramps, mood, fatigue, flow) => ({ logDate, cramps, mood, fatigue, flow });

test("pain score covers its full range", () => {
  assert.equal(calculatePain({ cramps: 1, mood: 1, fatigue: 1, flow: 1 }).score, 2);
  assert.equal(calculatePain({ cramps: 3, mood: 2, fatigue: 3, flow: 2 }).score, 4.8);
  assert.equal(calculatePain({ cramps: 5, mood: 5, fatigue: 5, flow: 5 }).score, 10);
});

test("flow counts for 40% and the other three for 20% each, and the reason says so", () => {
  const base = { cramps: 1, mood: 1, fatigue: 1, flow: 1 };
  const rise = (name) => Number((calculatePain({ ...base, [name]: 5 }).score - 2).toFixed(1));
  assert.deepEqual(["flow", "cramps", "mood", "fatigue"].map(rise), [3.2, 1.6, 1.6, 1.6]);
  assert.match(calculatePain(base).reason, /40% flow 1 \+ 20% cramps 1 \+ 20% mood 1 \+ 20% fatigue 1/);
});

test("every pain score says it is not a medical scale", () => {
  assert.equal(calculatePain({ cramps: 3, mood: 3, fatigue: 3, flow: 3 }).note, "MenoBot's own score, not a medical scale");
});

test("pain categories just below and exactly at each threshold", () => {
  assert.equal(getPainCategory(3.9), "mild");
  assert.equal(getPainCategory(4), "moderate");
  assert.equal(getPainCategory(6.9), "moderate");
  assert.equal(getPainCategory(7), "severe");
});

test("bug 5: mood going up from 2 to 4 is worse, because 5 is severe", () => {
  const insights = generateInsights([entry("2026-01-01", 1, 2, 1, 1), entry("2026-01-02", 1, 4, 1, 1)], []);
  assert.match(insights[1].text, /worse/);
});

test("severe pain on the same cycle day in 2 cycles is reported, once is not", () => {
  const periods = [{ startDate: "2026-01-01" }, { startDate: "2026-01-29" }];
  const first = entry("2026-01-02", 5, 5, 5, 5);
  const second = entry("2026-01-30", 5, 5, 5, 5);
  assert.match(generateInsights([first, second], periods).at(-1).text, /cycle day 2/);
  assert.equal(generateInsights([first], periods).length, 0);
});
