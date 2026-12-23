const { listPeriods } = require("../repositories/cycleRepository");
const { listDays } = require("../repositories/symptomRepository");
const pcos = require("../repositories/pcosRepository");
const buildRecommendations = require("../rules/recommendations");
const validate = require("./validate");
const { MAX_AI_PER_HOUR } = require("../config/limits");
const mealIdeas = require("../services/mealIdeas");
const explainStats = require("../services/insightText");
const { recordAiRequest } = require("../repositories/chatRepository");
const { AppError } = require("../middleware/errors");

async function loadRecommendations(user, today) {
  const [periods, days, pcosAnswers, savedIdeas] = await Promise.all([
    listPeriods(user.id),
    listDays(user.id),
    pcos.getLatestAnswers(user.id),
    mealIdeas.getSaved(user),
  ]);
  return buildRecommendations({ periods, days, pcosAnswers, savedIdeas, today, profile: user });
}

const get = async (req, res) => res.json(await loadRecommendations(req.user, req.today));

// Same meals as /recommendations, but asks the AI for today's dishes first if that has not happened yet.
async function getMeals(req, res) {
  const data = await loadRecommendations(req.user, req.today);
  if (!data.phase || !(await mealIdeas.refresh(req.user, data.phase, req.today))) return res.json(data);
  return res.json(await loadRecommendations(req.user, req.today));
}

// The AI only puts numbers that code has already calculated into words.
async function explainInsights(req, res) {
  if (!req.user.aiConsent) throw new AppError(403, "Please agree to AI first.", "CONSENT_NEEDED");
  const { stats } = await loadRecommendations(req.user, req.today);
  if (stats.facts.length === 0) throw new AppError(400, "There are no numbers to explain yet.");
  if ((await recordAiRequest(req.user.id, 60)) > MAX_AI_PER_HOUR) {
    throw new AppError(429, "You have used this hour's AI requests. Please come back later.", "AI_LIMIT");
  }
  res.json({ text: await explainStats(stats.facts) });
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

module.exports = { get, getMeals, explainInsights, savePcos, loadRecommendations };
