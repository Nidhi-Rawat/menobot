const symptoms = require("../repositories/symptomRepository");
const validate = require("./validate");
const { AppError } = require("../middleware/errors");
const { calculatePain, hasPain } = require("../rules/pain");
const cycles = require("../repositories/cycleRepository");
const { planPeriodForFlow, fillEndDates, getFlowDays } = require("../rules/flow");

const withPain = (entry) => ({ ...entry, pain: calculatePain(entry) });

const list = async (req, res) => res.json((await symptoms.listDays(req.user.id)).filter(hasPain).map(withPain));

// If the flow of a day touches a logged period, that period's dates move.
// A new period is never created silently: the page asks first.
async function applyFlowToPeriods(req, { logDate, flow }) {
  const plan = await cycles.withPeriodLock(req.user.id, async (run) => {
    const [periods, days] = [await cycles.listPeriods(req.user.id, run), await symptoms.listDays(req.user.id, run)];
    const result = planPeriodForFlow(fillEndDates(periods, days, req.today), logDate, flow);
    if (result.period) await cycles.updatePeriod(req.user.id, result.period.id, result.period.startDate, result.period.endDate, run);
    return result;
  });
  return { askNewPeriod: plan.askNewPeriod, message: plan.message };
}

async function save(req, res) {
  const entry = {
    logDate: validate.pastDate(req.body?.logDate ?? req.today, "Date", req.today),
    cramps: validate.score(req.body?.cramps, "Cramps"),
    mood: validate.score(req.body?.mood, "Mood"),
    fatigue: validate.score(req.body?.fatigue, "Fatigue"),
    flow: validate.score(req.body?.flow, "Flow"),
  };
  const saved = await symptoms.saveSymptoms(req.user.id, entry);
  res.status(201).json({ ...withPain(saved), ...(await applyFlowToPeriods(req, entry)) });
}

// Each logged period with one slot per day, for the daily flow log.
async function listFlow(req, res) {
  const [periods, days] = await Promise.all([cycles.listPeriods(req.user.id), symptoms.listDays(req.user.id)]);
  const past = periods.filter((period) => period.startDate <= req.today);
  res.json({
    today: req.today,
    flowByDate: Object.fromEntries(days.map((day) => [day.logDate, day.flow])),
    periods: getFlowDays(fillEndDates(past, days, req.today), days, req.today),
  });
}

// Saves only the flow of one day.
async function saveFlow(req, res) {
  const entry = {
    logDate: validate.pastDate(req.body?.logDate, "Date", req.today),
    flow: validate.score(req.body?.flow, "Flow"),
  };
  await symptoms.saveFlow(req.user.id, entry.logDate, entry.flow);
  res.status(201).json({ ...entry, ...(await applyFlowToPeriods(req, entry)) });
}

async function remove(req, res) {
  if (!(await symptoms.deleteSymptoms(req.user.id, validate.uuid(req.params.id)))) throw new AppError(404, "Entry not found.");
  res.status(204).end();
}

module.exports = { list, save, listFlow, saveFlow, remove };
