const { getCycleLength, predictNextPeriod } = require("./cycle");
const { getCurrentPhase } = require("./phase");
const { calculatePain } = require("./pain");
const { assessPcos } = require("./pcos");
const { checkAccuracy } = require("./accuracy");
const config = require("../config/healthRules");
const { daysBetween } = require("./dates");
const suggestMeals = require("./meals");
const suggestCare = require("./care");
const generateInsights = require("./insights");

function getPeriodLengthNote(periods) {
  const last = periods.at(-1);
  if (!last?.endDate) return null;
  const days = daysBetween(last.startDate, last.endDate) + 1;
  return days > config.cycle.maxUsualPeriodLength
    ? `Your last period lasted ${days} days. The NHS suggests seeing a doctor when periods last more than ${config.cycle.maxUsualPeriodLength} days.`
    : null;
}

// Joins every rule into the one answer the dashboard needs. Still a pure function.
function buildRecommendations({ periods, symptoms, pcosAnswers, profile, today }) {
  // Someone who crosses a time zone could have an entry dated "tomorrow". Ignore it until then.
  const pastPeriods = periods.filter((period) => period.startDate <= today);
  const pastSymptoms = symptoms.filter((entry) => entry.logDate <= today);
  const startDates = pastPeriods.map((period) => period.startDate);
  const cycle = startDates.length ? getCycleLength(startDates, profile.typicalCycleLength) : null;
  const phase = cycle ? getCurrentPhase(pastPeriods, cycle.length, today) : null;
  const latest = pastSymptoms.at(-1);
  const pain = latest ? { ...calculatePain(latest), logDate: latest.logDate } : null;

  return {
    today,
    lastPeriod: pastPeriods.at(-1) || null,
    cycle,
    phase,
    prediction: predictNextPeriod(startDates, today, profile.typicalCycleLength),
    periodLengthNote: getPeriodLengthNote(pastPeriods),
    symptoms: latest || null,
    pain,
    meals: phase ? suggestMeals(phase.key, profile.region, profile.diet) : null,
    care: pain ? suggestCare(pain) : null,
    pcos: assessPcos(startDates, pcosAnswers, today, cycle?.length),
    accuracy: checkAccuracy(startDates),
    insights: generateInsights(pastSymptoms, pastPeriods),
  };
}

module.exports = buildRecommendations;
