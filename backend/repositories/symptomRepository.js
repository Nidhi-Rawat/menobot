const { query } = require("../config/db");

const COLUMNS = 'id, log_date AS "logDate", cramps, mood, fatigue, flow';
const HISTORY_LIMIT = 400; // days, a bit more than a year

// Every logged day, newest ones kept, returned oldest first. A day with only flow has no pain scores.
async function listDays(userId, run = query) {
  const { rows } = await run(
    `SELECT ${COLUMNS} FROM symptom_logs WHERE user_id = $1 ORDER BY log_date DESC LIMIT ${HISTORY_LIMIT}`,
    [userId]
  );
  return rows.reverse();
}

// Only the flow of that day. Pain scores saved earlier stay as they are.
async function saveFlow(userId, logDate, flow) {
  const { rows } = await query(
    `INSERT INTO symptom_logs (user_id, log_date, flow) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, log_date) DO UPDATE SET flow = $3, updated_at = now()
     RETURNING ${COLUMNS}`,
    [userId, logDate, flow]
  );
  return rows[0];
}

// One entry per day: saving the same day again updates it.
async function saveSymptoms(userId, { logDate, cramps, mood, fatigue, flow }) {
  const { rows } = await query(
    `INSERT INTO symptom_logs (user_id, log_date, cramps, mood, fatigue, flow) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id, log_date) DO UPDATE
       SET cramps = $3, mood = $4, fatigue = $5, flow = $6, updated_at = now()
     RETURNING ${COLUMNS}`,
    [userId, logDate, cramps, mood, fatigue, flow]
  );
  return rows[0];
}

async function deleteSymptoms(userId, id) {
  const { rowCount } = await query("DELETE FROM symptom_logs WHERE id = $2 AND user_id = $1", [userId, id]);
  return rowCount > 0;
}

module.exports = { listDays, saveFlow, saveSymptoms, deleteSymptoms };
