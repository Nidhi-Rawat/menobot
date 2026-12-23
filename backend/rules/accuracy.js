const config = require("../config/healthRules");
const { mean, median, getGaps } = require("./cycle");

const { gapsNeeded } = config.predictionRange;

// Three ways to guess the next gap from earlier ones. The app uses plainAverage.
const METHODS = {
  plainAverage: (gaps) => mean(gaps),
  weightedAverage: (gaps) => 0.5 * gaps.at(-1) + 0.3 * gaps.at(-2) + 0.2 * gaps.at(-3),
  median: (gaps) => median(gaps),
};

// Hide each past gap, predict it from the gaps before it, and measure the miss in days.
// The three methods need 3 earlier gaps to be compared fairly.
function backtest(startDates, minGaps = gapsNeeded, methods = METHODS) {
  const gaps = getGaps(startDates);
  const tests = [];

  for (let index = minGaps; index < gaps.length; index += 1) {
    const earlier = gaps.slice(Math.max(0, index - config.cycle.recentGaps), index);
    const errors = {};
    for (const [name, predict] of Object.entries(methods)) {
      errors[name] = Math.abs(Math.round(predict(earlier)) - gaps[index]);
    }
    tests.push({ cycle: index + 1, actual: gaps[index], predicted: Math.round(METHODS.plainAverage(earlier)), errors });
  }

  return tests;
}

function averageErrors(tests) {
  return Object.fromEntries(
    Object.keys(METHODS).map((name) => [name, Number(mean(tests.map((item) => item.errors[name])).toFixed(1))])
  );
}

function checkAccuracy(startDates) {
  // The app predicts from 1 gap onwards, so its own past predictions can be checked from the 3rd period.
  const tests = backtest(startDates, 1, { plainAverage: METHODS.plainAverage });

  if (tests.length === 0) {
    const missing = 3 - startDates.length;
    return { count: 0, reason: `Log ${missing} more period${missing === 1 ? "" : "s"} and the app can check its first past prediction.` };
  }

  return {
    count: tests.length,
    averageErrorDays: Number(mean(tests.map((item) => item.errors.plainAverage)).toFixed(1)),
    tests: tests.map(({ cycle, actual, predicted }) => ({ cycle, actual, predicted })),
    reason: `Each of your last ${tests.length} cycle length${tests.length === 1 ? " was" : "s was"} hidden and predicted from the cycles before it. This is the average miss.`,
  };
}

module.exports = { METHODS, backtest, averageErrors, checkAccuracy };
