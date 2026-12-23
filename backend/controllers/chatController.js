const chat = require("../repositories/chatRepository");
const users = require("../repositories/userRepository");
const askGroq = require("../services/groqService");
const { pickContext, removePersonalDetails } = require("../services/chatContext");
const { loadRecommendations } = require("./recommendationController");
const findRedFlag = require("../rules/redFlags");
const validate = require("./validate");
const { AppError } = require("../middleware/errors");

const MAX_PER_HOUR = 30;
const TURNS_SENT = 6;

const list = async (req, res) => res.json({ consent: req.user.aiConsent, messages: await chat.listMessages(req.user.id) });

async function send(req, res) {
  const message = validate.text(req.body?.message, "Message", 1000);

  // 1. Safety first. This path never contacts the AI, so it needs no consent and no key.
  const redFlag = findRedFlag(message);
  if (redFlag) {
    await chat.saveExchange(req.user.id, message, redFlag.reply, "safety");
    return res.json({ reply: redFlag.reply, source: "safety" });
  }

  // 2. Nothing goes to the AI provider without permission.
  if (!req.user.aiConsent) throw new AppError(403, "Please agree to AI chat first.", "CONSENT_NEEDED");
  if ((await chat.countRecentAiReplies(req.user.id, 60)) >= MAX_PER_HOUR) {
    throw new AppError(429, `You can ask ${MAX_PER_HOUR} questions an hour. Please come back later.`, "CHAT_LIMIT");
  }

  // 3. Send the question, a few recent AI turns, and only the facts it needs.
  const [data, messages] = await Promise.all([
    loadRecommendations(req.user, req.today),
    chat.listMessages(req.user.id, TURNS_SENT),
  ]);
  const history = messages.map(({ role, content }) => ({ role, content: removePersonalDetails(content, req.user) }));
  const reply = await askGroq(history, removePersonalDetails(message, req.user), pickContext(message, data));

  await chat.saveExchange(req.user.id, message, reply, "ai");
  return res.json({ reply, source: "ai" });
}

async function setConsent(req, res) {
  const allowed = validate.bool(req.body?.allowed, "Consent");
  await users.setAiConsent(req.user.id, allowed);
  res.json({ consent: allowed });
}

async function clear(req, res) {
  await chat.deleteMessages(req.user.id);
  res.status(204).end();
}

module.exports = { list, send, setConsent, clear };
