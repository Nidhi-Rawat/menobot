const { flags, negations } = require("../config/redFlags");

// Returns the first matching red flag, or null. Runs before any AI call.
function findRedFlag(message) {
  const text = message
    .replace(/[\u2018\u2019`]/g, "'")
    .replace(/\b(don|can|won|isn|doesn|didn|hasn|aren)t\b/gi, "$1't") // "cant" -> "can't"
    .replace(/\s+/g, " ");
  const withoutNegations = negations.reduce((result, pattern) => result.replace(pattern, " "), text);

  const found = flags.find((flag) => {
    const subject = flag.always ? text : withoutNegations;
    return flag.all ? flag.all.every((pattern) => pattern.test(subject)) : flag.patterns.some((pattern) => pattern.test(subject));
  });
  return found ? { key: found.key, reply: found.reply } : null;
}

module.exports = findRedFlag;
