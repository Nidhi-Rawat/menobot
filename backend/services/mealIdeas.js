const { callGroq } = require("./groqService");
const { MAX_AI_PER_HOUR } = require("../config/limits");
const { MEAL_TYPES, PHASES } = require("../content/meals");
const { getFoodLimits } = require("../rules/foodCheck");
const { getPlanKey, focusFoods, readAiDishes } = require("../rules/meals");
const ideas = require("../repositories/mealIdeaRepository");
const { recordAiRequest } = require("../repositories/chatRepository");

const RETRY_AFTER_MS = 10 * 60 * 1000;

const SYSTEM_PROMPT = [
  "You suggest real Indian home dishes that most people in India know.",
  "Use only ingredients from the allowed list, spelled exactly as in the list. Water, salt and common spices need no mention.",
  "Every dish must include at least one ingredient from the focus list.",
  "Never name a dish after a food that is not in its ingredients.",
  'Answer with JSON only: {"dishes":[{"meal":"breakfast","name":"...","ingredients":["..."],"portion":"...","minutes":20}]}.',
  "portion is a rough amount for one person, such as \"1 katori dal and 2 rotis\". minutes is the total cooking time.",
  "No health claims and no extra text.",
].join("\n");

const getSaved = async (user) => (user.aiConsent ? ideas.getIdeas(user.id) : null);

// Asks the AI for today's dishes at most once. Returns true if there are new ideas to show.
// On any failure it returns false and the built-in library is used.
async function refresh(user, phase, today) {
  if (!user.aiConsent || !process.env.GROQ_API_KEY) return false;

  const planKey = getPlanKey(phase, user, today);
  const saved = await ideas.getIdeas(user.id);
  if (saved?.planKey === planKey && (saved.dishes.length || Date.now() - saved.createdAt < RETRY_AFTER_MS)) return false;
  if ((await recordAiRequest(user.id, 60)) > MAX_AI_PER_HOUR) return false;

  let dishes = [];
  try {
    // Only the food group and the allowed foods are sent: no name, email, dates or list of allergies.
    const { nutrient } = PHASES[phase.key];
    const { allowed } = getFoodLimits(user);
    const answer = await callGroq({
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Food group: ${nutrient}.\nFocus list: ${focusFoods(allowed, nutrient).join(", ")}.\nAllowed list: ${allowed.join(", ")}.\nGive 3 different dishes for each of: ${MEAL_TYPES.join(", ")}.`,
        },
      ],
      maxTokens: 3000,
      timeoutMs: 12000,
      json: true,
    });
    dishes = readAiDishes(answer, phase, user);
  } catch (error) {
    console.error("AI meal ideas failed:", error.code || error.name);
  }
  await ideas.saveIdeas(user.id, planKey, dishes);
  return dishes.length > 0;
}

module.exports = { getSaved, refresh };
