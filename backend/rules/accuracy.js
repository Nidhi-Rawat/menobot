const config = require("../config/healthRules");
const { mean, median, getGaps } = require("./cycle");

const MIN_GAPS = 3;

// Three ways to guess the next gap from earlier ones. The app uses plainAverage.
const METHODS = {
  plainAverage: (gaps) => mean(gaps),
  weightedAverage: (gaps) => 0.5 * gaps.at(-1) + 0.3 * gaps.at(-2) + 0.2 * gaps.at(-3),
  median: (gaps) => median(gaps),
};

// Hide each past gap, predict it from the gaps before it, and measure the miss in days.
function backtest(startDates) {
  const gaps = getGaps(startDates);
  const tests = [];

  for (let index = MIN_GAPS; index < gaps.length; index += 1) {
    const earlier = gaps.slice(Math.max(0, index - config.cycle.recentGaps), index);
    const errors = {};
    for (const [name, predict] of Object.entries(METHODS)) {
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
  const tests = backtest(startDates);

  if (tests.length === 0) {
    return { count: 0, reason: `Log at least ${MIN_GAPS + 2} periods and the app will test its own past predictions.` };
  }

  const averages = averageErrors(tests);
  return {
    count: tests.length,
    averageErrorDays: averages.plainAverage,
    methods: averages,
    tests: tests.map(({ cycle, actual, predicted }) => ({ cycle, actual, predicted })),
    reason: `Each of your last ${tests.length} cycle length${tests.length === 1 ? " was" : "s was"} hidden and predicted from the cycles before it. This is the average miss.`,
  };
}

module.exports = { METHODS, backtest, averageErrors, checkAccuracy };
