const cycles = require("../repositories/cycleRepository");
const validate = require("./validate");
const { AppError } = require("../middleware/errors");
const { addDays } = require("../rules/dates");
const { predictNextPeriod } = require("../rules/cycle");
const { buildCalendar } = require("../rules/phase");
const { fillEndDates } = require("../rules/flow");
const { listDays } = require("../repositories/symptomRepository");

function readPeriod(body, today) {
  const startDate = validate.pastDate(body?.startDate, "Start date", today);
  const endDate = body?.endDate ? validate.pastDate(body.endDate, "End date", today) : null;
  if (endDate && endDate < startDate) validate.fail("End date cannot be before the start date.");
  return { startDate, endDate };
}

function checkOverlap(periods, { startDate, endDate }) {
  const clash = periods.find(
    (other) => startDate <= (other.endDate || other.startDate) && (endDate || startDate) >= other.startDate
  );
  if (clash) throw new AppError(409, `This overlaps the period you logged on ${clash.startDate}.`);
}

const list = async (req, res) => res.json(await cycles.listPeriods(req.user.id));

async function create(req, res) {
  const period = readPeriod(req.body, req.today);
  const saved = await cycles.withPeriodLock(req.user.id, async (run) => {
    checkOverlap(await cycles.listPeriods(req.user.id, run), period);
    return cycles.createPeriod(req.user.id, period.startDate, period.endDate, run);
  });
  if (!saved) throw new AppError(409, "This period is already logged.");
  res.status(201).json(saved);
}

async function update(req, res) {
  const id = validate.uuid(req.params.id);
  const period = readPeriod(req.body, req.today);
  const saved = await cycles.withPeriodLock(req.user.id, async (run) => {
    const others = (await cycles.listPeriods(req.user.id, run)).filter((item) => item.id !== id);
    checkOverlap(others, period);
    return cycles.updatePeriod(req.user.id, id, period.startDate, period.endDate, run);
  });
  if (!saved) throw new AppError(404, "Entry not found.");
  res.json(saved);
}

async function remove(req, res) {
  if (!(await cycles.deletePeriod(req.user.id, validate.uuid(req.params.id)))) throw new AppError(404, "Entry not found.");
  res.status(204).end();
}

async function calendar(req, res) {
  const month = String(req.query.month || "");
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) validate.fail("Month must look like 2026-01.");

  const [logged, days] = await Promise.all([cycles.listPeriods(req.user.id), listDays(req.user.id)]);
  const periods = fillEndDates(logged.filter((period) => period.startDate <= req.today), days, req.today);
  if (periods.length === 0) return res.json({ days: [] });

  // Whole weeks, Sunday to Saturday, that cover the month.
  const first = `${month}-01`;
  const [year, monthNumber] = month.split("-").map(Number);
  const last = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10);
  const weekday = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
  const prediction = predictNextPeriod(periods.map((p) => p.startDate), req.today, req.user.typicalCycleLength);

  return res.json({
    days: buildCalendar(periods, prediction, req.today, addDays(first, -weekday(first)), addDays(last, 6 - weekday(last)), req.user.typicalPeriodLength),
  });
}

module.exports = { readPeriod, checkOverlap, list, create, update, remove, calendar };
