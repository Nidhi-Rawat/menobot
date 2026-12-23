const config = require("../config/healthRules");
const { mean, getGaps } = require("./cycle");
const { calculatePain, PAIN_SCORE_NOTE } = require("./pain");
const { checkAccuracy } = require("./accuracy");
const { loggedLength } = require("./phase");
const { getFlowDays } = require("./flow");
const { daysBetween } = require("./dates");

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
const oneDecimal = (value) => Number(value.toFixed(1));

function summarise(values) {
  const recent = values.slice(-config.cycle.recentGaps);
  if (!recent.length) return null;
  const shortest = Math.min(...recent);
  const longest = Math.max(...recent);
  return { average: Math.round(mean(recent)), shortest, longest, difference: longest - shortest, count: recent.length, values: recent };
}

// [{ day, value }] -> one average per day number
function averageByDay(entries) {
  const groups = new Map();
  for (const { day, value } of entries) groups.set(day, [...(groups.get(day) || []), value]);
  return [...groups]
    .map(([day, values]) => ({ day, average: oneDecimal(mean(values)), count: values.length }))
    .sort((a, b) => a.day - b.day);
}

// Exactly what to log so that an empty part of the page fills up.
function getNextSteps({ startCount, gapCount, missingEnds, openPeriod, unloggedFlow, flowCount, painCount, hasPeriods }) {
  const steps = [];
  if (!hasPeriods) steps.push({ to: "/periods", text: "Add the first and last day of your most recent period." });
  if (gapCount < 1 && hasPeriods) steps.push({ to: "/periods", text: "Add the first day of the period before this one. Two periods give your first cycle length." });
  else if (startCount === 2) steps.push({ to: "/periods", text: "Add 1 more past period. With 3, the app can show how much your cycles vary and check a past prediction." });
  if (missingEnds.length) steps.push({ to: "/periods", text: `Add the last day of the period that started on ${missingEnds.at(-1)}, to get its length.` });
  if (openPeriod) steps.push({ to: "/periods", text: `Add the last day of the period that started on ${openPeriod}, or tap None on the first day without bleeding.` });
  if (hasPeriods && flowCount === 0) steps.push({ to: "/periods", text: "Log the flow for each day of your last period, to see flow by day and your heaviest day." });
  else if (unloggedFlow > 0) steps.push({ to: "/periods", text: `Log the flow for ${plural(unloggedFlow, "more day")} of your last period.` });
  if (painCount < 3) steps.push({ to: "/pain", text: `Log how you feel on ${plural(3 - painCount, "more day")}, for example on days 1 to 3 of your next period, to see pain by cycle day.` });
  return steps;
}

// Every number on the Insights page. periods must already have their last days filled in from the flow.
function buildStats({ periods, days, painDays, today }) {
  const startDates = periods.map((period) => period.startDate);
  const cycle = summarise(getGaps(startDates));
  const period = summarise(periods.map(loggedLength).filter(Boolean));

  const byPeriod = getFlowDays(periods, days, today);
  const flowEntries = byPeriod.flatMap((item) => item.days.filter((day) => day.flow > 1 || (day.flow && day.date <= item.endDate)));
  const flowByDay = averageByDay(flowEntries.map((day) => ({ day: day.periodDay, value: day.flow })));
  const top = Math.max(0, ...flowByDay.map((item) => item.average));
  const heaviestDays = top > 1 ? flowByDay.filter((item) => item.average === top).map((item) => item.day) : [];

  const painByDay = averageByDay(
    painDays.flatMap((entry) => {
      const current = periods.findLast((item) => item.startDate <= entry.logDate);
      return current ? [{ day: daysBetween(current.startDate, entry.logDate) + 1, value: calculatePain(entry).score }] : [];
    })
  );
  const accuracy = checkAccuracy(startDates);

  // For a period with no last day, only days up to the last logged bleeding are surely period days.
  const newest = byPeriod[0];
  const surePeriodDays = newest?.length || newest?.bleedingDays || 0;
  const isOpenTooLong = newest && !newest.endDate && daysBetween(newest.startDate, today) >= config.cycle.maxUsualPeriodLength;

  const facts = [];
  if (cycle) {
    facts.push(`Average cycle length: ${cycle.average} days, from ${plural(cycle.count, "cycle")}.`);
    if (cycle.count > 1) facts.push(`Shortest cycle: ${cycle.shortest} days. Longest cycle: ${cycle.longest} days. Difference: ${cycle.difference} days.`);
  }
  if (period) facts.push(`Average period length: ${period.average} days, from ${plural(period.count, "period")}.`);
  if (heaviestDays.length) facts.push(`Heaviest flow is on period day ${heaviestDays.join(" and ")}, average ${top} on a scale where 5 is heavy.`);
  if (painByDay.length) {
    const worst = painByDay.reduce((best, item) => (item.average > best.average ? item : best));
    facts.push(`Highest average pain score: ${worst.average} out of 10, on cycle day ${worst.day}.`);
  }
  if (accuracy.count) facts.push(`Past predictions missed by ${accuracy.averageErrorDays} days on average, from ${plural(accuracy.count, "check")}.`);

  return {
    cycle,
    period,
    flowByDay,
    heaviestDays,
    painByDay,
    painNote: PAIN_SCORE_NOTE,
    accuracy,
    facts,
    nextSteps: getNextSteps({
      startCount: startDates.length,
      gapCount: getGaps(startDates).length,
      missingEnds: periods.slice(0, -1).filter((item) => !item.endDate).map((item) => item.startDate),
      openPeriod: isOpenTooLong ? newest.startDate : null,
      unloggedFlow: newest?.days.filter((day) => day.flow === null && day.periodDay <= surePeriodDays).length || 0,
      flowCount: flowEntries.length,
      painCount: painByDay.length,
      hasPeriods: periods.length > 0,
    }),
  };
}

module.exports = buildStats;
