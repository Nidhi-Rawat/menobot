const config = require("../config/healthRules");

const PAIN_SCORE_NOTE = "MenoBot's own score, not a medical scale";

function getPainCategory(score) {
  if (score >= config.pain.severeFrom) return "severe";
  if (score >= config.pain.moderateFrom) return "moderate";
  return "mild";
}

// Each input is 1 (minimal) to 5 (severe). The weighted sum is doubled to give a score out of 10.
function calculatePain({ cramps, mood, fatigue, flow }) {
  const { weights } = config.pain;
  const sum = weights.cramps * cramps + weights.mood * mood + weights.fatigue * fatigue + weights.flow * flow;
  const score = Number((sum * 2).toFixed(1));
  const category = getPainCategory(score);

  return {
    score,
    category,
    note: PAIN_SCORE_NOTE,
    reason: `(40% cramps ${cramps} + 20% mood ${mood} + 20% fatigue ${fatigue} + 20% flow ${flow}) x 2 = ${score}/10. ${config.pain.moderateFrom} or more is moderate, ${config.pain.severeFrom} or more is severe.`,
  };
}

// A day can also hold only the flow, without pain scores.
const hasPain = (day) => day.cramps !== null;

module.exports = { calculatePain, hasPain, getPainCategory, PAIN_SCORE_NOTE };
