const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const { AppError } = require("../middleware/errors");
const users = require("../repositories/userRepository");
const sessions = require("../repositories/sessionRepository");
const attempts = require("../repositories/loginAttemptRepository");

const COOKIE_NAME = "menobot_session";
const SESSION_DAYS = 7;
const HASH_ROUNDS = 12;
const WINDOW_MINUTES = 15;
const MAX_PER_EMAIL_AND_IP = 5;
const MAX_PER_IP = 20;
const MAX_PER_EMAIL = 50; // from all addresses together. High, so strangers cannot easily lock someone out

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", HASH_ROUNDS);

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

async function startSession(userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  await sessions.createSession(hashToken(token), userId, SESSION_DAYS);
  return token;
}

async function limitAttempts(email, ip) {
  await attempts.recordAttempt(email, ip);
  const recent = await attempts.countRecentAttempts(email, ip, WINDOW_MINUTES);
  if (recent.forEmailAndIp > MAX_PER_EMAIL_AND_IP || recent.forIp > MAX_PER_IP || recent.forEmail > MAX_PER_EMAIL) {
    throw new AppError(429, `Too many attempts. Please wait ${WINDOW_MINUTES} minutes and try again.`, "TOO_MANY_ATTEMPTS");
  }
}

async function register({ email, password, name }, ip) {
  await limitAttempts(email, ip);
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  const user = await users.createUser({ email, passwordHash, name });
  if (!user) throw new AppError(409, "An account with this email already exists. Please log in.");
  return { user, token: await startSession(user.id) };
}

async function login({ email, password }, ip) {
  await limitAttempts(email, ip);
  const found = await users.findCredentials(email);
  const matches = await bcrypt.compare(password, found?.passwordHash || DUMMY_HASH);
  if (!found || !matches) throw new AppError(401, "Email or password is wrong.");
  await attempts.clearAttempts(email, ip);
  const token = await startSession(found.id);
  return { user: await getUserFromToken(token), token };
}

const getUserFromToken = (token) => sessions.findSessionUser(hashToken(token));
const logout = (token) => sessions.deleteSession(hashToken(token));

async function deleteAccount(user, password, ip) {
  await limitAttempts(user.email, ip);
  if (!(await bcrypt.compare(password, await users.getPasswordHash(user.id)))) {
    throw new AppError(403, "Password is wrong. Your account was not deleted.");
  }
  await attempts.clearAttempts(user.email, ip);
  await users.deleteUser(user.id);
}

module.exports = { COOKIE_NAME, SESSION_DAYS, HASH_ROUNDS, register, login, logout, getUserFromToken, deleteAccount };
