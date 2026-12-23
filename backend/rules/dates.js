// All dates are "YYYY-MM-DD" text. The maths uses UTC so clock changes cannot move a day.
const DAY_MS = 24 * 60 * 60 * 1000;

const toMs = (iso) => Date.parse(`${iso}T00:00:00Z`);
const fromMs = (ms) => new Date(ms).toISOString().slice(0, 10);

function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toMs(value);
  return !Number.isNaN(ms) && fromMs(ms) === value;
}

const addDays = (iso, days) => fromMs(toMs(iso) + days * DAY_MS);
const daysBetween = (from, to) => Math.round((toMs(to) - toMs(from)) / DAY_MS);

module.exports = { isIsoDate, addDays, daysBetween };
