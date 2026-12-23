const { query } = require("../config/db");
const { PUBLIC_COLUMNS } = require("./userRepository");

async function createSession(tokenHash, userId, days) {
  await query("DELETE FROM sessions WHERE expires_at < now()");
  await query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))",
    [tokenHash, userId, days]
  );
}

async function findSessionUser(tokenHash) {
  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS} FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [tokenHash]
  );
  return rows[0] || null;
}

async function deleteSession(tokenHash) {
  await query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
}

module.exports = { createSession, findSessionUser, deleteSession };
