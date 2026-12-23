const config = require("../config/healthRules");
const { addDays, daysBetween } = require("./dates");

const { heavy, heavyDaysForAdvice, joinDays, maxOpenDays, startsPeriodFrom } = config.flow;
const NO_BLEEDING = 1;

// The last day a period with no saved last day could still reach.
function getOpenLimit(period, next, today) {
  const limits = [addDays(period.startDate, maxOpenDays - 1), today];
  if (next) limits.push(addDays(next.startDate, -1));
  return limits.sort()[0];
}

// The last bleeding day of a period, walking forward from its first day.
// Bleeding that comes back long after it stopped, such as spotting in mid-cycle, is not part of the period.
function findLastBleeding(logged) {
  let last = null;
  let sawDryDay = false;
  for (const day of logged) {
    if (day.flow === NO_BLEEDING) {
      sawDryDay = last !== null;
    } else {
      const allowedGap = sawDryDay ? joinDays : config.cycle.maxUsualPeriodLength;
      if (last && daysBetween(last, day.logDate) > allowedGap) break;
      last = day.logDate;
      sawDryDay = false;
    }
  }
  return last;
}

// Uses the daily flow to find the last day of a period that has none saved.
// It ends only when "no bleeding" is logged right after a bleeding day. An empty day proves nothing.
// Both lists must be sorted oldest first.
function fillEndDates(periods, days, today) {
  return periods.map((period, index) => {
    if (period.endDate) return period;
    const limit = getOpenLimit(period, periods[index + 1], today);
    const logged = days.filter((day) => day.logDate >= period.startDate && day.logDate <= limit);
    const last = findLastBleeding(logged);
    if (!last) return period;

    const hasEnded = logged.some((day) => day.logDate === addDays(last, 1) && day.flow === NO_BLEEDING);
    return hasEnded
      ? { ...period, endDate: last, endFromFlow: true }
      : { ...period, bleedingDays: daysBetween(period.startDate, last) + 1 };
  });
}

// What a newly logged flow day means for the saved periods. `periods` come from fillEndDates.
function planPeriodForFlow(periods, date, flow) {
  const result = { period: null, askNewPeriod: false, message: null };
  const previous = periods.findLast((period) => period.startDate <= date);
  const next = periods.find((period) => period.startDate > date);
  const move = (period, change, message) => ({ ...result, period: { ...period, ...change }, message });

  if (flow === NO_BLEEDING) {
    // "None" on the first or last saved day corrects that day. An end worked out from the flow corrects itself.
    if (!previous?.endDate || previous.endFromFlow || previous.startDate === previous.endDate) return result;
    if (date === previous.endDate) {
      const endDate = addDays(date, -1);
      return move(previous, { endDate }, `Your period of ${previous.startDate} now ends on ${endDate}. If that is not right, edit its dates.`);
    }
    if (date === previous.startDate) {
      const startDate = addDays(date, 1);
      return move(previous, { startDate }, `Your period of ${date} now starts on ${startDate}. If that is not right, edit its dates.`);
    }
    return result;
  }

  if (previous) {
    if (previous.endDate ? date <= previous.endDate : daysBetween(previous.startDate, date) < maxOpenDays) return result;
    if (previous.endDate && daysBetween(previous.endDate, date) <= joinDays) {
      return move(previous, { endDate: date }, `Your period that started on ${previous.startDate} now ends on ${date}.`);
    }
  }
  if (flow < startsPeriodFrom) return result;
  if (next && daysBetween(date, next.startDate) <= joinDays) {
    // An end worked out from the flow is never saved as if she had typed it.
    const endDate = next.endFromFlow ? null : next.endDate;
    return move(next, { startDate: date, endDate }, `Your period of ${next.startDate} now starts on ${date}.`);
  }
  return { ...result, askNewPeriod: true };
}

// The days with the highest flow. Ties give several days; no bleeding gives none.
function getHeaviest(days) {
  const top = Math.max(0, ...days.map((day) => day.flow || 0));
  return top > NO_BLEEDING ? days.filter((day) => day.flow === top) : [];
}

// Newest period first, with one slot for each of its days.
function getFlowDays(periods, days, today) {
  const flowOn = new Map(days.map((day) => [day.logDate, day.flow]));
  return periods
    .map((period, index) => {
      // When "no bleeding" ended the period, show that day too, so it can still be corrected.
      const closed = period.endFromFlow ? addDays(period.endDate, 1) : period.endDate;
      const last = closed || getOpenLimit(period, periods[index + 1], today);
      const slots = [];
      for (let date = period.startDate; date <= last; date = addDays(date, 1)) {
        slots.push({ date, periodDay: slots.length + 1, flow: flowOn.get(date) ?? null });
      }
      return {
        ...period,
        length: period.endDate ? daysBetween(period.startDate, period.endDate) + 1 : null,
        days: slots,
        heaviestDays: getHeaviest(slots).map((day) => day.periodDay),
      };
    })
    .reverse();
}

// Suggests a doctor for long or heavy periods, as the NHS does. Uses logs first, then the setup answers.
function getPeriodAdvice(periods, days, today, profile = {}) {
  const [last] = getFlowDays(periods, days, today);
  const maxLength = config.cycle.maxUsualPeriodLength;
  const advice = [];

  const length = last?.length || last?.bleedingDays;
  if (length > maxLength) {
    advice.push({
      key: "long",
      text: `Your last period lasted ${last.length ? "" : "at least "}${length} days. The NHS suggests seeing a doctor when periods last more than ${maxLength} days.`,
    });
  } else if (!length && profile.typicalPeriodLength > maxLength) {
    advice.push({
      key: "long",
      text: `You said your periods usually last ${profile.typicalPeriodLength} days. The NHS suggests seeing a doctor when periods last more than ${maxLength} days.`,
    });
  }

  const flowLogged = last?.days.some((day) => day.flow > NO_BLEEDING);
  const heavyDays = last?.days.filter((day) => day.flow === heavy).length || 0;
  const heavyText = "Heavy periods can be normal for you, but the NHS suggests seeing a doctor if they affect your life or have gone on for some time. If you soak through a pad every hour, or feel faint, get medical help now.";
  if (heavyDays >= heavyDaysForAdvice) {
    advice.push({ key: "heavy", text: `You logged heavy flow on ${heavyDays} day${heavyDays === 1 ? "" : "s"} of your last period. ${heavyText}` });
  } else if (!flowLogged && profile.usualFlow === heavy) {
    advice.push({ key: "heavy", text: `You said your flow is usually heavy. ${heavyText}` });
  }

  return advice;
}

module.exports = { fillEndDates, planPeriodForFlow, getFlowDays, getHeaviest, getPeriodAdvice };
