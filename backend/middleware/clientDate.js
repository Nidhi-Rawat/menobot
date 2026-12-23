const { isIsoDate, daysBetween } = require("../rules/dates");

// The server runs in UTC, but "today" must be the user's day. The browser sends its date;
// it is accepted only if it is within 1 day of the server's, which covers every time zone.
function clientDate(req, res, next) {
  const serverToday = new Date().toISOString().slice(0, 10);
  const sent = req.get("X-Client-Date");
  req.today = isIsoDate(sent) && Math.abs(daysBetween(serverToday, sent)) <= 1 ? sent : serverToday;
  next();
}

module.exports = clientDate;
