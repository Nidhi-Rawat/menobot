const test = require("node:test");
const assert = require("node:assert/strict");
const { getGaps, getCycleLength, getMargin, predictNextPeriod } = require("../rules/cycle");
const { addDays, isIsoDate } = require("../rules/dates");

const startsFromGaps = (first, gaps) => gaps.reduce((dates, gap) => [...dates, addDays(dates.at(-1), gap)], [first]);

test("report example: 1 Jan, 30 Jan, 28 Feb gives 29 days", () => {
  const starts = ["2026-01-01", "2026-01-30", "2026-02-28"];
  assert.deepEqual(getGaps(starts), [29, 29]);
  assert.equal(predictNextPeriod(starts, "2026-03-01").date, "2026-03-29");
});

test("bug 2: cycles 24, 28, 35 use the plain average (29), not the weighted one (31)", () => {
  assert.equal(getCycleLength(startsFromGaps("2026-01-01", [24, 28, 35])).length, 29);
});

test("bug 6: very short and very long gaps are kept, not dropped", () => {
  assert.deepEqual(getCycleLength(startsFromGaps("2026-01-01", [12, 60])).gaps, [12, 60]);
});

test("start dates can be given in any order", () => {
  assert.deepEqual(getGaps(["2026-02-28", "2026-01-01", "2026-01-30"]), [29, 29]);
});

test("only the last 6 gaps are averaged", () => {
  assert.equal(getCycleLength(startsFromGaps("2025-01-01", [60, 28, 28, 28, 28, 28, 28])).length, 28);
});

test("with one period: uses the typical length, then the default", () => {
  assert.equal(getCycleLength(["2026-01-01"], 32).source, "profile");
  assert.equal(getCycleLength(["2026-01-01"]).length, 28);
});

test("no periods gives no prediction", () => {
  assert.equal(predictNextPeriod([], "2026-01-01"), null);
});

test("a late period stays late instead of jumping to the next cycle", () => {
  const result = predictNextPeriod(["2026-01-01"], "2026-02-03");
  assert.equal(result.date, "2026-01-29");
  assert.equal(result.daysLate, 5);
});

test("irregular cycles get a wider range than regular ones", () => {
  assert.equal(getMargin([28, 28, 28]).days, 1);
  assert.ok(getMargin([22, 35, 27]).days > getMargin([28, 29, 28]).days);
});

test("impossible dates are rejected and leap years work", () => {
  assert.equal(isIsoDate("2026-02-30"), false);
  assert.equal(isIsoDate("2028-02-29"), true);
  assert.equal(addDays("2028-02-28", 2), "2028-03-01");
});
