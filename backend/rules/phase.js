const config = require("../config/healthRules");
const { mean } = require("./cycle");
const { addDays, daysBetween } = require("./dates");

const LABELS = { menstrual: "Menstrual", follicular: "Follicular", ovulation: "Ovulation", luteal: "Luteal" };

// The only place that decides which phase a cycle day belongs to.
function getPhaseForDay(cycleDay, cycleLength, periodLength) {
  const ovulationDay = cycleLength - config.phase.ovulationDaysBeforeNextPeriod;
  const margin = config.phase.ovulationPhaseMargin;

  if (cycleDay <= periodLength) return "menstrual";
  if (cycleDay < ovulationDay - margin) return "follicular";
  if (cycleDay <= ovulationDay + margin) return "ovulation";
  return "luteal";
}

const loggedLength = (period) => (period.endDate ? daysBetween(period.startDate, period.endDate) + 1 : null);

// Usual period length from finished periods, or the default.
function getUsualPeriodLength(periods) {
  const lengths = periods.map(loggedLength).filter(Boolean).slice(-config.cycle.recentGaps);
  return lengths.length ? Math.round(mean(lengths)) : config.cycle.defaultPeriodLength;
}

// periods must be sorted by startDate, oldest first.
function getCurrentPhase(periods, cycleLength, today) {
  const last = periods.at(-1);
  if (!last || last.startDate > today) return null;

  const cycleDay = daysBetween(last.startDate, today) + 1;
  const periodLength = loggedLength(last) || getUsualPeriodLength(periods);
  const key = getPhaseForDay(cycleDay, cycleLength, periodLength);
  const isDueToday = cycleDay === cycleLength + 1;
  const isLate = cycleDay > cycleLength + 1;
  const ovulationDate = addDays(last.startDate, cycleLength - config.phase.ovulationDaysBeforeNextPeriod - 1);

  return {
    key,
    label: LABELS[key],
    cycleDay,
    isLate,
    periodLength,
    ovulationDate,
    fertileStart: addDays(ovulationDate, -config.phase.fertileDaysBeforeOvulation),
    fertileEnd: addDays(ovulationDate, config.phase.fertileDaysAfterOvulation),
    reason: isDueToday
      ? `Your usual ${cycleLength}-day cycle ended yesterday, so your next period is expected today.`
      : isLate
        ? `Today is day ${cycleDay}, past your usual ${cycleLength}-day cycle, so the phase is only a guess until your next period is logged.`
        : `Today is day ${cycleDay} of a ${cycleLength}-day cycle. Period days are 1-${periodLength} and ovulation is estimated around day ${cycleLength - config.phase.ovulationDaysBeforeNextPeriod}.`,
  };
}

// One entry per day from firstDay to lastDay, for the dashboard calendar.
function buildCalendar(periods, prediction, today, firstDay, lastDay) {
  const usualPeriodLength = getUsualPeriodLength(periods);
  const days = [];

  for (let date = firstDay; date <= lastDay; date = addDays(date, 1)) {
    const index = periods.findLastIndex((period) => period.startDate <= date);
    const day = { date, phase: null, label: null, cycleDay: null, isPredicted: date > today, isPredictedStart: false };

    if (index !== -1) {
      const period = periods[index];
      const next = periods[index + 1];
      let cycleLength = next ? daysBetween(period.startDate, next.startDate) : prediction.cycleLength;
      let cycleDay = daysBetween(period.startDate, date) + 1;
      let periodLength = loggedLength(period) || usualPeriodLength;
      const isOverdue = !next && prediction.date < today;

      // Only future days are projected into the next cycle. Until it is logged, today stays in this one.
      if (!next && !isOverdue && date > today && cycleDay > cycleLength) {
        cycleDay = ((cycleDay - 1) % cycleLength) + 1;
        periodLength = usualPeriodLength;
      }

      // Once a period is late we do not know when the next cycle starts, so future days stay blank.
      if (!(isOverdue && date > today)) {
        day.phase = getPhaseForDay(cycleDay, cycleLength, periodLength);
        day.label = LABELS[day.phase];
        day.cycleDay = cycleDay;
      }
      day.isPredictedStart = date === prediction.date;
    }

    days.push(day);
  }

  return days;
}

module.exports = { LABELS, getPhaseForDay, getUsualPeriodLength, getCurrentPhase, buildCalendar };
