const { AppError } = require("./errors");
const { getUserFromToken, COOKIE_NAME } = require("../services/authService");

// Puts the logged-in user on req.user. Every private route runs this first.
async function requireUser(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  const user = typeof token === "string" ? await getUserFromToken(token) : null;
  if (!user) throw new AppError(401, "Please log in first.", "NOT_LOGGED_IN");

  // The page says who it thinks is logged in. If another tab switched accounts, stop here,
  // so nothing is shown or saved under the wrong person. Data access still uses only the session.
  const expected = req.get("X-Expected-User");
  if (expected && expected !== user.id) throw new AppError(409, "You switched accounts in another tab.", "USER_CHANGED");

  req.user = user;
  next();
}

// The demo password is public, so visitors may look but not change anything.
function blockDemoWrites(req, res, next) {
  if (req.user.isDemo && req.method !== "GET") {
    throw new AppError(403, "The demo account is read-only. Create a free account to try this.", "DEMO_READ_ONLY");
  }
  next();
}

module.exports = { requireUser, blockDemoWrites };
