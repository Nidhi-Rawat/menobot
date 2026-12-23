// Compares prediction methods on SYNTHETIC cycles. Same seed, same numbers: npm run accuracy
// This is not clinical accuracy and says nothing about real people.
const { backtest, averageErrors } = require("../rules/accuracy");
const { addDays } = require("../rules/dates");
const { createRandom, createGaps } = require("./syntheticCycles");

const SEED = 42;
const PEOPLE = 200;
const CYCLES = 12;
const GROUPS = [
  { name: "Regular (varies about 1.5 days)", spread: 1.5 },
  { name: "Slightly irregular (about 4 days)", spread: 4 },
  { name: "Irregular (about 8 days)", spread: 8 },
];

const random = createRandom(SEED);
const table = GROUPS.map(({ name, spread }) => {
  const tests = [];
  for (let person = 0; person < PEOPLE; person += 1) {
    const gaps = createGaps(random, { average: 25 + random() * 8, spread, count: CYCLES });
    tests.push(...backtest(gaps.reduce((dates, gap) => [...dates, addDays(dates.at(-1), gap)], ["2024-01-01"])));
  }
  return { "SYNTHETIC group": name, predictions: tests.length, ...averageErrors(tests) };
});

console.log(`SYNTHETIC data, seed ${SEED}, ${PEOPLE} made-up people per group, ${CYCLES} cycles each.`);
console.log("Average error in days (lower is better):");
console.table(table);
