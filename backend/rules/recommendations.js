const { getCycleLength, predictNextPeriod } = require("./cycle");
const { getCurrentPhase, buildCyclePages } = require("./phase");
const { calculatePain, hasPain } = require("./pain");
const { assessPcos } = require("./pcos");
const { fillEndDates, getPeriodAdvice } = require("./flow");
const { suggestMeals, getPlanKey } = require("./meals");
const buildStats = require("./stats");
const suggestCare = require("./care");
const generateInsights = require("./insights");

// Joins every rule into the one answer the dashboard needs. Still a pure function.
function buildRecommendations({ periods, days, pcosAnswers, savedIdeas, profile, today }) {
  // Someone who crosses a time zone could have an entry dated "tomorrow". Ignore it until then.
  const pastDays = days.filter((entry) => entry.logDate <= today);
  const pastPeriods = fillEndDates(periods.filter((period) => period.startDate <= today), pastDays, today);
  const painDays = pastDays.filter(hasPain);
  const startDates = pastPeriods.map((period) => period.startDate);
  const cycle = startDates.length ? getCycleLength(startDates, profile.typicalCycleLength) : null;
  const phase = cycle ? getCurrentPhase(pastPeriods, cycle.length, today, profile.typicalPeriodLength) : null;
  const latest = painDays.at(-1);
  const pain = latest ? { ...calculatePain(latest), logDate: latest.logDate } : null;
  const aiDishes = phase && savedIdeas?.planKey === getPlanKey(phase, profile, today) ? savedIdeas.dishes : [];
  const stats = buildStats({ periods: pastPeriods, days: pastDays, painDays, today });

  const prediction = predictNextPeriod(startDates, today, profile.typicalCycleLength);
  const todayEntry = pastDays.find((entry) => entry.logDate === today);

  return {
    today,
    pages: buildCyclePages(pastPeriods, prediction, today, profile.typicalPeriodLength),
    loggedToday: { flow: Boolean(todayEntry), pain: Boolean(todayEntry && hasPain(todayEntry)) },
    lastPeriod: pastPeriods.at(-1) || null,
    cycle,
    phase,
    prediction,
    periodAdvice: getPeriodAdvice(pastPeriods, pastDays, today, profile),
    symptoms: latest || null,
    pain,
    meals: phase ? suggestMeals({ phase, profile, today, aiDishes }) : null,
    care: pain ? suggestCare(pain) : null,
    pcos: assessPcos(startDates, pcosAnswers, today, cycle?.length),
    accuracy: stats.accuracy,
    stats,
    insights: generateInsights(painDays, pastPeriods),
  };
}

module.exports = buildRecommendations;
