const { query } = require("../config/db");

const COLUMNS = `irregular_cycles AS "irregularCycles", missed_periods AS "missedPeriods",
  persistent_acne AS "persistentAcne", weight_changes AS "weightChanges",
  excess_facial_hair AS "excessFacialHair", created_at AS "createdAt"`;

async function getLatestAnswers(userId) {
  const { rows } = await query(
    `SELECT ${COLUMNS} FROM pcos_assessments WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

async function saveAnswers(userId, answers) {
  await query(
    `INSERT INTO pcos_assessments
       (user_id, irregular_cycles, missed_periods, persistent_acne, weight_changes, excess_facial_hair)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      userId,
      answers.irregularCycles,
      answers.missedPeriods,
      answers.persistentAcne,
      answers.weightChanges,
      answers.excessFacialHair,
    ]
  );
}

module.exports = { getLatestAnswers, saveAnswers };
