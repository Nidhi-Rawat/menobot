const { query } = require("../config/db");

const PUBLIC_COLUMNS = `u.id, u.email, u.name, u.diet,
  u.typical_cycle_length AS "typicalCycleLength",
  u.typical_period_length AS "typicalPeriodLength",
  u.usual_flow AS "usualFlow",
  u.avoid_foods AS "avoidFoods",
  u.allergies,
  u.setup_done_at IS NOT NULL AS "setupDone",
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

async function updateProfile(userId, { name, typicalCycleLength, ...answers }) {
  const { rows } = await query(
    `UPDATE users AS u SET name = $2, typical_cycle_length = $3,
       typical_period_length = $4, usual_flow = $5, diet = $6, avoid_foods = $7, allergies = $8
     WHERE u.id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [userId, name, typicalCycleLength, ...answerValues(answers)]
  );
  return rows[0];
}

const answerValues = ({ typicalPeriodLength, usualFlow, diet, avoidFoods, allergies }) => [
  typicalPeriodLength, usualFlow, diet, avoidFoods, allergies,
];

async function findUser(userId, run = query) {
  const { rows } = await run(`SELECT ${PUBLIC_COLUMNS} FROM users u WHERE u.id = $1`, [userId]);
  return rows[0] || null;
}

// Runs in the same transaction that saves the first periods.
async function finishSetup(userId, answers, run) {
  const { rows } = await run(
    `UPDATE users AS u SET typical_period_length = $2, usual_flow = $3, diet = $4, avoid_foods = $5, allergies = $6,
       setup_done_at = now()
     WHERE u.id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [userId, ...answerValues(answers)]
  );
  return rows[0];
}

async function setAiConsent(userId, allowed) {
  await query("UPDATE users SET ai_consent_at = CASE WHEN $2 THEN now() END WHERE id = $1", [userId, allowed]);
  if (!allowed) await query("DELETE FROM meal_ideas WHERE user_id = $1", [userId]);
}

// ON DELETE CASCADE removes every row that belongs to this user in the other tables.
async function deleteUser(userId) {
  await query("DELETE FROM users WHERE id = $1", [userId]);
}

module.exports = {
  PUBLIC_COLUMNS, createUser, findCredentials, getPasswordHash, updateProfile, findUser, finishSetup, setAiConsent, deleteUser,
};
