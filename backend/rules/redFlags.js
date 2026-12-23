const flags = require("../config/redFlags");

// Returns the first matching red flag, or null. Runs before any AI call.
function findRedFlag(message) {
  const text = message.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ");
  const matches = (flag) =>
    flag.all ? flag.all.every((pattern) => pattern.test(text)) : flag.patterns.some((pattern) => pattern.test(text));
  const found = flags.find(matches);
  return found ? { key: found.key, reply: found.reply } : null;
}

module.exports = findRedFlag;
