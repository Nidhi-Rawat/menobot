const config = require("../config/healthRules");
const { addDays, daysBetween } = require("./dates");

const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function standardDeviation(values) {
  const average = mean(values);
  return Math.sqrt(values.reduce((total, value) => total + (value - average) ** 2, 0) / (values.length - 1));
}

// Start dates -> days between neighbouring starts. [1 Jan, 30 Jan, 28 Feb] -> [29, 29]
function getGaps(startDates) {
  const sorted = [...startDates].sort();
  return sorted.slice(1).map((date, index) => daysBetween(sorted[index], date));
}

// Usual cycle length: the plain average of recent gaps, or a fallback when there are none.
function getCycleLength(startDates, typicalLength = null) {
  const gaps = getGaps(startDates).slice(-config.cycle.recentGaps);

  if (gaps.length > 0) {
    const length = Math.round(mean(gaps));
    const reason =
      gaps.length === 1
        ? `Based on your one logged gap of ${gaps[0]} days between period starts.`
        : `Average of your last ${gaps.length} gaps between period starts (${gaps.join(", ")}) = ${length} days.`;
    return { length, gaps, source: "logs", reason };
  }

  if (typicalLength) {
    return {
      length: typicalLength,
      gaps,
      source: "profile",
      reason: `You told us your usual cycle is ${typicalLength} days. Log one more period to use your real gaps.`,
    };
  }

  return {
    length: config.cycle.defaultLength,
    gaps,
    source: "default",
    reason: `Using the common ${config.cycle.defaultLength}-day average, because fewer than 2 periods are logged.`,
  };
}

// How many days either side of the predicted date to show. Irregular cycles get a wider range.
function getMargin(gaps) {
  const { gapsNeeded, marginWithoutHistory, minMargin } = config.predictionRange;

  if (gaps.length < gapsNeeded) {
    return {
      days: marginWithoutHistory,
      reason: `Shown as plus or minus ${marginWithoutHistory} days until ${gapsNeeded} gaps are logged.`,
    };
  }

  const days = Math.max(minMargin, Math.ceil(standardDeviation(gaps)));
  return { days, reason: `Your gaps usually vary by about ${days} day${days === 1 ? "" : "s"}, so the range is plus or minus ${days}.` };
}

// Next period = last start + average gap.
function predictNextPeriod(startDates, today, typicalLength = null) {
  if (startDates.length === 0) return null;

  const lastStart = [...startDates].sort().at(-1);
  const cycle = getCycleLength(startDates, typicalLength);
  const margin = getMargin(cycle.gaps);
  const date = addDays(lastStart, cycle.length);
  const daysUntil = daysBetween(today, date);
  const missing = config.predictionRange.gapsNeeded - cycle.gaps.length;

  return {
    date,
    earliest: addDays(date, -margin.days),
    latest: addDays(date, margin.days),
    marginDays: margin.days,
    daysUntil,
    daysLate: Math.max(0, -daysUntil),
    cycleLength: cycle.length,
    source: cycle.source,
    roughNote:
      missing > 0
        ? `This is a rough estimate: it uses ${cycle.gaps.length === 0 ? "no cycle of your own yet" : `only ${cycle.gaps.length} of your cycles`}. Log ${missing} more period${missing === 1 ? "" : "s"} for a better one.`
        : null,
    reason: `${cycle.reason} Last period started ${lastStart}, so ${lastStart} + ${cycle.length} days = ${date}. ${margin.reason}`,
  };
}

module.exports = { mean, median, getGaps, getCycleLength, getMargin, predictNextPeriod };
