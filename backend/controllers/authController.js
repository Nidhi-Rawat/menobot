const auth = require("../services/authService");
const users = require("../repositories/userRepository");
const validate = require("./validate");
const { REGIONS, DIETS } = require("../content/meals");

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

async function updateProfile(req, res) {
  const typical = req.body?.typicalCycleLength ?? null;
  if (typical !== null && (!Number.isInteger(typical) || typical < 15 || typical > 90)) {
    validate.fail("Usual cycle length must be a whole number from 15 to 90, or empty.");
  }

  const user = await users.updateProfile(req.user.id, {
    name: validate.text(req.body?.name, "Name", 60),
    region: validate.option(req.body?.region, "Region", REGIONS),
    diet: validate.option(req.body?.diet, "Diet", DIETS),
    typicalCycleLength: typical,
  });
  res.json({ user });
}

async function deleteAccount(req, res) {
  await auth.deleteAccount(req.user, validate.password(req.body?.password), req.ip);
  res.clearCookie(auth.COOKIE_NAME, cookieOptions());
  res.status(204).end();
}

module.exports = { register, login, logout, me, updateProfile, deleteAccount };
