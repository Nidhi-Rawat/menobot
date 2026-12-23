const auth = require("../services/authService");
const users = require("../repositories/userRepository");
const validate = require("./validate");
const { DIETS } = require("../content/foods");
const cycles = require("../repositories/cycleRepository");
const { readPeriod, checkOverlap } = require("./cycleController");

// httpOnly: page JavaScript cannot read it. sameSite: other sites cannot send it with a POST.
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL),
  path: "/",
});

function sendSession(res, status, { user, token }) {
  res.cookie(auth.COOKIE_NAME, token, { ...cookieOptions(), maxAge: auth.SESSION_DAYS * 24 * 60 * 60 * 1000 });
  res.status(status).json({ user });
}

async function register(req, res) {
  const input = {
    name: validate.text(req.body?.name, "Name", 60),
    email: validate.email(req.body?.email),
    password: validate.newPassword(req.body?.password),
  };
  sendSession(res, 201, await auth.register(input, req.ip));
}

async function login(req, res) {
  const input = { email: validate.email(req.body?.email), password: validate.password(req.body?.password) };
  sendSession(res, 200, await auth.login(input, req.ip));
}

async function logout(req, res) {
  const token = req.cookies[auth.COOKIE_NAME];
  if (typeof token === "string") await auth.logout(token);
  res.clearCookie(auth.COOKIE_NAME, cookieOptions());
  res.status(204).end();
}

const me = (req, res) => res.json({ user: req.user });

// The answers asked in the first-time setup. The profile page can change them later.
const readAnswers = (body) => ({
  typicalPeriodLength: validate.optionalInt(body?.typicalPeriodLength, "Usual period length", 1, 30),
  usualFlow: validate.optionalInt(body?.usualFlow, "Usual flow", 2, 5),
  diet: validate.option(body?.diet, "Diet", Object.keys(DIETS)),
  avoidFoods: validate.foodList(body?.avoidFoods, "Foods to avoid"),
  allergies: validate.foodList(body?.allergies, "Allergies"),
});

async function updateProfile(req, res) {
  const user = await users.updateProfile(req.user.id, {
    name: validate.text(req.body?.name, "Name", 60),
    typicalCycleLength: validate.optionalInt(req.body?.typicalCycleLength, "Usual cycle length", 15, 90),
    ...readAnswers(req.body),
  });
  res.json({ user });
}

// Saves the past periods and the other answers together: either everything is saved, or nothing.
async function finishSetup(req, res) {
  if (!Array.isArray(req.body?.periods) || req.body.periods.length > 3) validate.fail("Send up to 3 periods.");
  const periods = req.body.periods.map((period) => readPeriod(period, req.today));
  const answers = readAnswers(req.body);

  const user = await cycles.withPeriodLock(req.user.id, async (run) => {
    // Pressing Finish again after a lost answer, or in a second tab, must not fail or save twice.
    const current = await users.findUser(req.user.id, run);
    if (current.setupDone) return current;

    const saved = await cycles.listPeriods(req.user.id, run);
    for (const period of periods) {
      checkOverlap(saved, period);
      saved.push(await cycles.createPeriod(req.user.id, period.startDate, period.endDate, run));
    }
    return users.finishSetup(req.user.id, answers, run);
  });
  res.json({ user });
}

async function setAiConsent(req, res) {
  const allowed = validate.bool(req.body?.allowed, "Consent");
  await users.setAiConsent(req.user.id, allowed);
  res.json({ user: { ...req.user, aiConsent: allowed } });
}

async function deleteAccount(req, res) {
  await auth.deleteAccount(req.user, validate.password(req.body?.password), req.ip);
  res.clearCookie(auth.COOKIE_NAME, cookieOptions());
  res.status(204).end();
}

module.exports = { register, login, logout, me, updateProfile, finishSetup, setAiConsent, deleteAccount };
