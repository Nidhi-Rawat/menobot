const { query } = require("../config/db");

async function getIdeas(userId) {
  const { rows } = await query(
    `SELECT plan_key AS "planKey", dishes, created_at AS "createdAt" FROM meal_ideas WHERE user_id = $1`,
    [userId]
  );
  return rows[0] || null;
}

// Only the newest ideas are kept for each user.
async function saveIdeas(userId, planKey, dishes) {
  await query(
    `INSERT INTO meal_ideas (user_id, plan_key, dishes) VALUES ($1, $2, $3)
     ON CONFLICT (user_id) DO UPDATE SET plan_key = $2, dishes = $3, created_at = now()`,
    [userId, planKey, JSON.stringify(dishes)]
  );
}

module.exports = { getIdeas, saveIdeas };
