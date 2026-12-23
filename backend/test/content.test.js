const test = require("node:test");
const assert = require("node:assert/strict");
const suggestMeals = require("../rules/meals");
const suggestCare = require("../rules/care");
const { backtest, checkAccuracy } = require("../rules/accuracy");
const { REGIONS, DIETS } = require("../content/meals");
const { addDays } = require("../rules/dates");

test("every phase, region and diet has meals, and veg users never get non-veg", () => {
  const nutrients = { menstrual: "iron", follicular: "protein", ovulation: "antioxidants", luteal: "calcium and magnesium" };
  for (const [phase, nutrient] of Object.entries(nutrients)) {
    for (const region of REGIONS) {
      for (const diet of DIETS) {
        const meals = suggestMeals(phase, region, diet);
        assert.equal(meals.nutrient, nutrient);
        assert.ok(meals.items.length >= 3);
        if (diet === "veg") assert.ok(meals.items.every((item) => item.diet === "veg"));
      }
    }
  }
});

test("each pain category has its own kind of care", () => {
  const typeFor = (category) => suggestCare({ category, score: 5 }).type;
  assert.deepEqual(["mild", "moderate", "severe"].map(typeFor), ["Stretching", "Gentle poses", "Relaxation and breathing"]);
});

test("backtest hides each gap and measures the miss", () => {
  const starts = [28, 28, 28, 31].reduce((dates, gap) => [...dates, addDays(dates.at(-1), gap)], ["2026-01-01"]);
  assert.deepEqual(backtest(starts).map(({ predicted, actual, errors }) => [predicted, actual, errors.plainAverage]), [[28, 31, 3]]);
  assert.equal(checkAccuracy(starts).averageErrorDays, 3);
  assert.equal(checkAccuracy(starts.slice(0, 4)).count, 0);
});
