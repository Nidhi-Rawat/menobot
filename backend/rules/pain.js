const config = require("../config/healthRules");

const PAIN_SCORE_NOTE = "MenoBot's own score, not a medical scale";

const CRAMPS_ADVICE =
  "Your cramps are strong. If they are worse than usual, painkillers have not helped, or they stop your usual activities, please see a doctor.";

const percent = (weight) => `${Math.round(weight * 100)}%`;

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
  // Severe cramps are never called mild, whatever the score says. The score itself does not change.
  const isRaised = cramps >= config.pain.crampsNeverMildFrom && getPainCategory(score) === "mild";
  const category = isRaised ? "moderate" : getPainCategory(score);

  return {
    score,
    category,
    note: PAIN_SCORE_NOTE,
    doctorAdvice: cramps >= config.pain.crampsDoctorAdviceFrom ? CRAMPS_ADVICE : null,
    reason: `(${percent(weights.flow)} flow ${flow} + ${percent(weights.cramps)} cramps ${cramps} + ${percent(weights.mood)} mood ${mood} + ${percent(weights.fatigue)} fatigue ${fatigue}) x 2 = ${score}/10. ${config.pain.moderateFrom} or more is moderate, ${config.pain.severeFrom} or more is severe.${isRaised ? ` Shown as moderate because you rated cramps ${cramps} of 5.` : ""}`,
  };
}

// A day can also hold only the flow, without pain scores.
const hasPain = (day) => day.cramps !== null;

module.exports = { calculatePain, hasPain, getPainCategory, PAIN_SCORE_NOTE };
