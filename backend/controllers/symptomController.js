const symptoms = require("../repositories/symptomRepository");
const validate = require("./validate");
const { AppError } = require("../middleware/errors");
const { calculatePain } = require("../rules/pain");

const withPain = (entry) => ({ ...entry, pain: calculatePain(entry) });

const list = async (req, res) => res.json((await symptoms.listSymptoms(req.user.id)).map(withPain));

async function save(req, res) {
  const entry = {
    logDate: validate.pastDate(req.body?.logDate ?? req.today, "Date", req.today),
    cramps: validate.score(req.body?.cramps, "Cramps"),
    mood: validate.score(req.body?.mood, "Mood"),
    fatigue: validate.score(req.body?.fatigue, "Fatigue"),
    flow: validate.score(req.body?.flow, "Flow"),
  };
  res.status(201).json(withPain(await symptoms.saveSymptoms(req.user.id, entry)));
}

async function remove(req, res) {
  if (!(await symptoms.deleteSymptoms(req.user.id, validate.uuid(req.params.id)))) throw new AppError(404, "Entry not found.");
  res.status(204).end();
}

module.exports = { list, save, remove };
