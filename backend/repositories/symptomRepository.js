const { query } = require("../config/db");

const COLUMNS = 'id, log_date AS "logDate", cramps, mood, fatigue, flow';
const HISTORY_LIMIT = 180;

// The newest entries, returned oldest first.
async function listSymptoms(userId) {
  const { rows } = await query(
    `SELECT ${COLUMNS} FROM symptom_logs WHERE user_id = $1 ORDER BY log_date DESC LIMIT ${HISTORY_LIMIT}`,
    [userId]
  );
  return rows.reverse();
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

module.exports = { listSymptoms, saveSymptoms, deleteSymptoms };
