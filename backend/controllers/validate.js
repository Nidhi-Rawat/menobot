const { AppError } = require("../middleware/errors");
const { isIsoDate } = require("../rules/dates");

const fail = (message) => {
  throw new AppError(400, message);
};

function email(value) {
  const text = clean(value).toLowerCase();
  if (text.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) fail("Please enter a valid email.");
  return text;
}

// PostgreSQL cannot store the NUL character, so it is removed here.
const clean = (value) => (typeof value === "string" ? value.replaceAll("\0", "").trim() : "");

function text(value, label, max) {
  const trimmed = clean(value);
  if (!trimmed) fail(`${label} is required.`);
  if (trimmed.length > max) fail(`${label} can be at most ${max} characters.`);
  return trimmed;
}

// bcrypt only reads the first 72 bytes, so longer passwords are refused instead of silently cut.
function newPassword(value) {
  if (typeof value !== "string" || value.length < 8) fail("Password must have at least 8 characters.");
  if (value.includes("\0")) fail("Password contains a character that cannot be used.");
  if (Buffer.byteLength(value) > 72) fail("Password is too long.");
  return value;
}

function password(value) {
  if (typeof value !== "string" || !value || value.length > 200) fail("Password is required.");
  return value;
}

function pastDate(value, label, today) {
  if (!isIsoDate(value)) fail(`${label} must be a valid date.`);
  if (value > today) fail(`${label} cannot be in the future.`);
  if (value < "2000-01-01") fail(`${label} is too far in the past.`);
  return value;
}

function score(value, label) {
  if (!Number.isInteger(value) || value < 1 || value > 5) fail(`${label} must be a whole number from 1 to 5.`);
  return value;
}

function option(value, label, options) {
  if (!options.includes(value)) fail(`${label} must be one of: ${options.join(", ")}.`);
  return value;
}

function bool(value, label) {
  if (typeof value !== "boolean") fail(`${label} must be yes or no.`);
  return value;
}

function uuid(value) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) throw new AppError(404, "Entry not found.");
  return value;
}

module.exports = { fail, email, text, newPassword, password, pastDate, score, option, bool, uuid };
