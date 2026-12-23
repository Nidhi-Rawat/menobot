const { listPeriods } = require("../repositories/cycleRepository");
const { listSymptoms } = require("../repositories/symptomRepository");
const pcos = require("../repositories/pcosRepository");
const buildRecommendations = require("../rules/recommendations");
const validate = require("./validate");
const { REGIONS, DIETS } = require("../content/meals");

async function loadRecommendations(user, today, overrides = {}) {
  const [periods, symptoms, pcosAnswers] = await Promise.all([
    listPeriods(user.id),
    listSymptoms(user.id),
    pcos.getLatestAnswers(user.id),
  ]);
  return buildRecommendations({ periods, symptoms, pcosAnswers, today, profile: { ...user, ...overrides } });
}

async function get(req, res) {
  const overrides = {};
  if (req.query.region) overrides.region = validate.option(req.query.region, "Region", REGIONS);
  if (req.query.diet) overrides.diet = validate.option(req.query.diet, "Diet", DIETS);
  res.json(await loadRecommendations(req.user, req.today, overrides));
}

async function savePcos(req, res) {
  await pcos.saveAnswers(req.user.id, {
    irregularCycles: validate.bool(req.body?.irregularCycles, "Irregular cycles"),
    missedPeriods: validate.bool(req.body?.missedPeriods, "Missed periods"),
    persistentAcne: validate.bool(req.body?.persistentAcne, "Acne"),
    weightChanges: validate.bool(req.body?.weightChanges, "Weight changes"),
    excessFacialHair: validate.bool(req.body?.excessFacialHair, "Facial hair"),
  });
  res.status(201).json((await loadRecommendations(req.user, req.today)).pcos);
}

module.exports = { get, savePcos, loadRecommendations };
