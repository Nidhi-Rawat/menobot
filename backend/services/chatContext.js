const PAIN_WORDS = /\b(pain|cramp|hurt|ache|dard|yoga|exercise|stretch|score)/i;
const PHASE_WORDS = /\b(phase|cycle|day|period|food|eat|meal|diet|khana|khaun|mood|tired|energy|fatigue|ovulat|luteal|follicular)/i;
const NEXT_WORDS = /\b(next|when|late|predict|kab|due)\b/i;
const MOOD_WORDS = /\b(mood|sad|stress|anx|irritat|tired|fatigue|energy|sleep)/i;

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Only the facts this question needs. The name, email and account details are never included.
function pickContext(message, data) {
  const facts = [];
  if (data.phase && PHASE_WORDS.test(message)) {
    facts.push(`Cycle phase (estimate): ${data.phase.label}, cycle day ${data.phase.cycleDay}.`);
  }
  if (data.pain && PAIN_WORDS.test(message)) facts.push(`Latest pain score: ${data.pain.score}/10 (${data.pain.category}). This is ${data.pain.note}.`);
  if (data.symptoms && MOOD_WORDS.test(message)) {
    facts.push(`Latest ratings, 5 is severe: mood trouble ${data.symptoms.mood}, fatigue ${data.symptoms.fatigue}.`);
  }
  if (data.prediction && NEXT_WORDS.test(message)) {
    facts.push(`Next period estimate: ${data.prediction.earliest} to ${data.prediction.latest}.`);
  }
  return facts;
}

// 10 to 13 digits, but not dates or a list of cycle lengths like "28 29 30 31 28".
function looksLikePhone(found) {
  const digits = found.replace(/\D/g, "").length;
  const hasDate = /\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[-.]\d{1,2}[-.]\d{4}/.test(found);
  const isShortNumbers = found.split(/\D+/).every((part) => part.length <= 2);
  return digits >= 10 && digits <= 13 && !hasDate && !isShortNumbers;
}

// If the user types their own name or any email or phone number, remove it before it leaves our server.
function removePersonalDetails(message, user) {
  let text = message
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email]")
    .replace(/\+?\(?\d[\d\s().-]{7,}\d/g, (found) => (looksLikePhone(found) ? "[number]" : found));
  for (const part of user.name.split(/\s+/).filter((word) => word.length > 1)) {
    // Two-letter names such as "Om" must match exactly, or common small words would vanish.
    const flags = part.length > 2 ? "giu" : "gu";
    text = text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(part)}(?![\\p{L}\\p{N}])`, flags), "[name]");
  }
  return text;
}

module.exports = { pickContext, removePersonalDetails };
