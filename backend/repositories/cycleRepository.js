const { getPool, query } = require("../config/db");

const COLUMNS = 'id, start_date AS "startDate", end_date AS "endDate"';

async function listPeriods(userId, run = query) {
  const { rows } = await run(`SELECT ${COLUMNS} FROM cycle_logs WHERE user_id = $1 ORDER BY start_date`, [userId]);
  return rows;
}

async function createPeriod(userId, startDate, endDate, run) {
  const { rows } = await run(
    `INSERT INTO cycle_logs (user_id, start_date, end_date) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, start_date) DO NOTHING RETURNING ${COLUMNS}`,
    [userId, startDate, endDate]
  );
  return rows[0] || null;
}

async function updatePeriod(userId, id, startDate, endDate, run) {
  const { rows } = await run(
    `UPDATE cycle_logs SET start_date = $3, end_date = $4 WHERE id = $2 AND user_id = $1 RETURNING ${COLUMNS}`,
    [userId, id, startDate, endDate]
  );
  return rows[0] || null;
}

// Locks the user's row, so two requests cannot both pass the overlap check and then both save.
async function withPeriodLock(userId, work) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT 1 FROM users WHERE id = $1 FOR UPDATE", [userId]);
    const result = await work((text, params) => client.query(text, params));
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function deletePeriod(userId, id) {
  const { rowCount } = await query("DELETE FROM cycle_logs WHERE id = $2 AND user_id = $1", [userId, id]);
  return rowCount > 0;
}

module.exports = { listPeriods, createPeriod, updatePeriod, withPeriodLock, deletePeriod };
