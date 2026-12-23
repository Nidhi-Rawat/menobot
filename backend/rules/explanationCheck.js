const NUMBERS = /\d+(?:\.\d+)?/g;
const NUMBER_WORDS = /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|twenty|thirty|forty|fifty|half|twice|double|percent)\b|%/i;
const MEDICAL = /pcos|pmos|endometriosis|fibroid|an(a)?emi|thyroid|cancer|diagnos|disorder|disease|syndrome|abnormal|unhealthy|pregnan|medicine|tablet/i;

// An AI explanation is shown only if it is short, uses only given numbers, and names no illness.
function checkExplanation(text, facts) {
  const known = new Set(facts.join(" ").match(NUMBERS) || []);
  const sentences = text.split(/[.!?]+(?:\s|$)/).filter((part) => part.trim());
  return (
    text.length <= 700 &&
    sentences.length <= 3 &&
    (text.match(NUMBERS) || []).every((number) => known.has(number)) &&
    !NUMBER_WORDS.test(text) &&
    !MEDICAL.test(text)
  );
}

module.exports = checkExplanation;
