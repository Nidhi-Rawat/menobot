const { calculatePain } = require("./pain");
const { daysBetween } = require("./dates");

// For every score, 5 is severe. So a higher number always means "worse".
function describeChange(name, previous, latest) {
  if (latest > previous) return `${name} is worse than in your last entry (${previous} to ${latest}).`;
  if (latest < previous) return `${name} is better than in your last entry (${previous} to ${latest}).`;
  return `${name} is the same as in your last entry (${latest}).`;
}

function getSeverePainDays(symptoms, periods) {
  const counts = new Map();

  for (const entry of symptoms) {
    const period = periods.findLast((item) => item.startDate <= entry.logDate);
    if (!period || calculatePain(entry).category !== "severe") continue;
    const cycleDay = daysBetween(period.startDate, entry.logDate) + 1;
    counts.set(cycleDay, (counts.get(cycleDay) || 0) + 1);
  }

  return [...counts].filter(([, count]) => count >= 2).map(([day]) => day).sort((a, b) => a - b);
}

// Both lists must be sorted oldest first.
function generateInsights(symptoms, periods) {
  const insights = [];

  if (symptoms.length >= 2) {
    const [previous, latest] = symptoms.slice(-2);
    insights.push({
      text: describeChange("Pain score", calculatePain(previous).score, calculatePain(latest).score),
      reason: `Compares your entries of ${previous.logDate} and ${latest.logDate}.`,
    });
    insights.push({
      text: describeChange("Mood trouble", previous.mood, latest.mood),
      reason: `Compares your entries of ${previous.logDate} and ${latest.logDate}. For mood, 5 means severe.`,
    });
  }

  const days = getSeverePainDays(symptoms, periods);
  if (days.length > 0) {
    insights.push({
      text: `Severe pain has come back on cycle day ${days.join(", ")}.`,
      reason: "Severe pain was logged on the same cycle day in at least 2 cycles.",
    });
  }

  return insights;
}

module.exports = generateInsights;
