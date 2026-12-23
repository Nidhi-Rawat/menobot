const { query } = require("../config/db");

const PUBLIC_COLUMNS = `u.id, u.email, u.name, u.region, u.diet,
  u.typical_cycle_length AS "typicalCycleLength",
  u.ai_consent_at IS NOT NULL AS "aiConsent",
  u.is_demo AS "isDemo"`;

async function createUser({ email, passwordHash, name }) {
  const { rows } = await query(
    `INSERT INTO users AS u (email, password_hash, name) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING RETURNING ${PUBLIC_COLUMNS}`,
    [email, passwordHash, name]
  );
  return rows[0] || null;
}

async function findCredentials(email) {
  const { rows } = await query('SELECT id, password_hash AS "passwordHash" FROM users WHERE email = $1', [email]);
  return rows[0] || null;
}

async function getPasswordHash(userId) {
  const { rows } = await query('SELECT password_hash AS "passwordHash" FROM users WHERE id = $1', [userId]);
  return rows[0]?.passwordHash;
}

async function updateProfile(userId, { name, region, diet, typicalCycleLength }) {
  const { rows } = await query(
    `UPDATE users AS u SET name = $2, region = $3, diet = $4, typical_cycle_length = $5
     WHERE u.id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [userId, name, region, diet, typicalCycleLength]
  );
  return rows[0];
}

async function setAiConsent(userId, allowed) {
  await query("UPDATE users SET ai_consent_at = CASE WHEN $2 THEN now() END WHERE id = $1", [userId, allowed]);
}

// ON DELETE CASCADE removes every row that belongs to this user in the other tables.
async function deleteUser(userId) {
  await query("DELETE FROM users WHERE id = $1", [userId]);
}

module.exports = { PUBLIC_COLUMNS, createUser, findCredentials, getPasswordHash, updateProfile, setAiConsent, deleteUser };
