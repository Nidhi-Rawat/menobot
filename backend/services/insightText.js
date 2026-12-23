const { callGroq } = require("./groqService");
const { AppError } = require("../middleware/errors");
const checkExplanation = require("../rules/explanationCheck");

const SYSTEM_PROMPT = [
  "You put numbers from a period tracking app into plain words for the user.",
  "Write 2 or 3 short sentences in simple English, speaking to the user as \"you\".",
  "Use only the numbers given, written as digits exactly as given. Do not calculate, round, compare with other people or add any new number.",
  "Do not name any illness, do not diagnose, do not say if something is normal or not, and do not give advice.",
  "Plain text only.",
].join("\n");

// facts are sentences made by rules/stats.js. No name, email or dates are in them.
async function explainStats(facts) {
  const text = await callGroq({
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: facts.join("\n") },
    ],
    maxTokens: 600,
  });
  if (!checkExplanation(text, facts)) {
    throw new AppError(502, "The AI's explanation did not match your numbers, so it is not shown. The numbers on this page are correct.", "AI_NOT_USABLE");
  }
  return text;
}

module.exports = explainStats;
