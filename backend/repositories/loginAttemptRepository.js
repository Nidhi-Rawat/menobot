const { query } = require("../config/db");

// The attempt is saved before the password is checked, so parallel guesses are counted too.
async function recordAttempt(email, ip) {
  await query("DELETE FROM login_attempts WHERE created_at < now() - interval '1 day'");
  await query("INSERT INTO login_attempts (email, ip) VALUES ($1, $2)", [email, ip]);
}

async function countRecentAttempts(email, ip, minutes) {
  const { rows } = await query(
    `SELECT count(*) FILTER (WHERE email = $1 AND ip = $2)::int AS "forEmailAndIp",
            count(*) FILTER (WHERE ip = $2)::int AS "forIp",
            count(*) FILTER (WHERE email = $1)::int AS "forEmail"
     FROM login_attempts WHERE (ip = $2 OR email = $1) AND created_at > now() - make_interval(mins => $3)`,
    [email, ip, minutes]
  );
  return rows[0];
}

async function clearAttempts(email, ip) {
  await query("DELETE FROM login_attempts WHERE email = $1 AND ip = $2", [email, ip]);
}

module.exports = { recordAttempt, countRecentAttempts, clearAttempts };
