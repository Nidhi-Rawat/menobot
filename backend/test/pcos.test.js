const test = require("node:test");
const assert = require("node:assert/strict");
const { assessPcos, DISCLAIMER } = require("../rules/pcos");
const { addDays } = require("../rules/dates");

const NO = { irregularCycles: false, missedPeriods: false, persistentAcne: false, weightChanges: false, excessFacialHair: false };
const starts = (...gaps) => gaps.reduce((dates, gap) => [...dates, addDays(dates.at(-1), gap)], ["2026-01-01"]);
const check = (dates, answers = NO, daysLater = 5) => assessPcos(dates, answers, addDays(dates.at(-1), daysLater));
const present = (result, key) => result.indicators.find((item) => item.key === key).present;

test("irregular: gaps of 21 and 35 days are usual, 20 and 36 are not", () => {
  assert.equal(present(check(starts(21, 35)), "irregularCycles"), false);
  assert.equal(present(check(starts(28, 20)), "irregularCycles"), true);
  assert.equal(present(check(starts(28, 36)), "irregularCycles"), true);
});

test("missed: a gap of 90 days is not counted, 91 is", () => {
  assert.equal(present(check(starts(90)), "missedPeriods"), false);
  assert.equal(present(check(starts(91)), "missedPeriods"), true);
});

test("late now: 35 days since the last start is not late, 36 is", () => {
  assert.equal(present(check(starts(28), NO, 35), "missedPeriods"), false);
  assert.equal(present(check(starts(28), NO, 36), "missedPeriods"), true);
});

test("one very long gap is one sign, not two", () => {
  assert.equal(check(starts(100)).count, 1);
});

test("someone with a usual 40-day cycle is not late on day 37", () => {
  assert.equal(present(assessPcos(["2026-01-01"], NO, "2026-02-07", 40), "missedPeriods"), false);
});

test("level changes exactly at 2 signs", () => {
  assert.equal(check(starts(28)).level, "none");
  assert.equal(check(starts(28), { ...NO, persistentAcne: true }).level, "one");
  assert.equal(check(starts(28), { ...NO, persistentAcne: true, weightChanges: true }).level, "several");
});

test("the disclaimer is always there, and works with no data", () => {
  const result = assessPcos([], null, "2026-01-01");
  assert.equal(result.disclaimer, DISCLAIMER);
  assert.equal(result.count, 0);
});
