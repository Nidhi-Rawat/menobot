const config = require("../config/healthRules");
const { getGaps } = require("./cycle");
const { daysBetween } = require("./dates");

const DISCLAIMER = "This is not a diagnosis. Please consult a doctor.";

// Two of the five signs can also be read from the logged periods.
function readFromLogs(startDates, today, cycleLength) {
  const { minUsualGap, maxUsualGap, recentGaps } = config.cycle;
  const gaps = getGaps(startDates).slice(-recentGaps);
  // A very long gap counts as a missed period only, so one event is never counted as two signs.
  const missed = gaps.filter((gap) => gap > config.pcos.missedGapDays);
  const unusual = gaps.filter((gap) => (gap < minUsualGap || gap > maxUsualGap) && !missed.includes(gap));
  const lateAfter = Math.max(maxUsualGap, cycleLength || 0);
  const daysSinceStart = startDates.length ? daysBetween([...startDates].sort().at(-1), today) : 0;

  return {
    irregular: unusual.length
      ? `Logged gaps outside ${minUsualGap}-${maxUsualGap} days: ${unusual.join(", ")}.`
      : null,
    missed: missed.length
      ? `Logged gap longer than ${config.pcos.missedGapDays} days: ${missed.join(", ")}.`
      : daysSinceStart > lateAfter
        ? `${daysSinceStart} days since your last logged period started. If you had one since, please log it.`
        : null,
  };
}

function assessPcos(startDates, answers, today, cycleLength) {
  const logs = readFromLogs(startDates, today, cycleLength);
  const toIndicator = (key, label, fromLogs = null) => ({
    key,
    label,
    present: Boolean(fromLogs || answers?.[key]),
    reason: fromLogs || (answers ? `You answered ${answers[key] ? "yes" : "no"}.` : "Not answered yet."),
  });

  const indicators = [
    toIndicator("irregularCycles", "Irregular cycles", logs.irregular),
    toIndicator("missedPeriods", "Missed or late periods", logs.missed),
    toIndicator("persistentAcne", "Acne that does not go away"),
    toIndicator("weightChanges", "Unexplained weight changes"),
    toIndicator("excessFacialHair", "Extra hair on the face or body"),
  ];
  const count = indicators.filter((item) => item.present).length;
  const several = config.pcos.severalIndicators;

  let level = "none";
  let message = "None of the 5 signs is noted right now. Keep logging your periods.";
  if (count >= several) {
    level = "several";
    message = `${count} of the 5 signs are noted. Many things can cause these, so it is a good idea to talk to a doctor.`;
  } else if (count === 1) {
    level = "one";
    message = "1 of the 5 signs is noted. Keep tracking, and talk to a doctor if it continues or worries you.";
  }

  return {
    level,
    count,
    message,
    indicators,
    answered: Boolean(answers),
    disclaimer: DISCLAIMER,
    reason: `Counts how many of 5 signs are present. ${several} or more gives the stronger message.`,
  };
}

module.exports = { assessPcos, DISCLAIMER };
