const test = require("node:test");
const assert = require("node:assert/strict");
const suggestCare = require("../rules/care");
const { backtest, checkAccuracy } = require("../rules/accuracy");
const { addDays } = require("../rules/dates");

test("each pain category has its own kind of care", () => {
  const typeFor = (category) => suggestCare({ category, score: 5, reason: "" }).type;
  assert.deepEqual(["mild", "moderate", "severe"].map(typeFor), ["Stretching", "Gentle poses", "Relaxation and breathing"]);
});

test("backtest hides each gap and measures the miss", () => {
  const starts = [28, 28, 28, 31].reduce((dates, gap) => [...dates, addDays(dates.at(-1), gap)], ["2026-01-01"]);
  assert.deepEqual(backtest(starts).map(({ predicted, actual, errors }) => [predicted, actual, errors.plainAverage]), [[28, 31, 3]]);
});

test("the app checks its own past predictions from the 3rd period onwards", () => {
  const starts = [28, 30, 32].reduce((dates, gap) => [...dates, addDays(dates.at(-1), gap)], ["2026-01-01"]);
  assert.deepEqual(checkAccuracy(starts).tests, [{ cycle: 2, actual: 30, predicted: 28 }, { cycle: 3, actual: 32, predicted: 29 }]);
  assert.equal(checkAccuracy(starts).averageErrorDays, 2.5);
  assert.equal(checkAccuracy(starts.slice(0, 2)).count, 0);
  assert.match(checkAccuracy(starts.slice(0, 2)).reason, /Log 1 more period /);
});
