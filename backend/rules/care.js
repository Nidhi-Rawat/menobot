const yoga = require("../content/yoga");

// Pain category -> advice and yoga videos.
function suggestCare(pain) {
  const { type, advice, videos } = yoga[pain.category];
  return { type, advice, videos, reason: `Chosen because your latest pain entry counts as ${pain.category}. ${pain.reason}` };
}

module.exports = suggestCare;
