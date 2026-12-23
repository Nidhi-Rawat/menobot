const { query } = require("../config/db");

async function listMessages(userId, limit = 50) {
  const { rows } = await query(
    `SELECT id, role, content, source, created_at AS "createdAt" FROM chat_messages
     WHERE user_id = $1 ORDER BY id DESC LIMIT $2`,
    [userId, limit]
  );
  return rows.reverse();
}

// What the AI may see again: only earlier AI exchanges, never messages with warning signs.
async function listAiMessages(userId, limit) {
  const { rows } = await query(
    `SELECT role, content FROM chat_messages WHERE user_id = $1 AND source = 'ai' ORDER BY id DESC LIMIT $2`,
    [userId, limit]
  );
  return rows.reverse();
}

// Question and answer are saved by one statement and share a source ('ai' or 'safety').
async function saveExchange(userId, question, answer, source) {
  await query(
    `INSERT INTO chat_messages (user_id, role, content, source)
     VALUES ($1, 'user', $2, $4), ($1, 'assistant', $3, $4)`,
    [userId, question, answer, source]
  );
}

// Saved before the AI is called, so failed and parallel requests count too.
async function recordAiRequest(userId, minutes) {
  await query("DELETE FROM ai_requests WHERE user_id = $1 AND created_at < now() - interval '1 day'", [userId]);
  await query("INSERT INTO ai_requests (user_id) VALUES ($1)", [userId]);
  const { rows } = await query(
    `SELECT count(*)::int AS total FROM ai_requests
     WHERE user_id = $1 AND created_at > now() - make_interval(mins => $2)`,
    [userId, minutes]
  );
  return rows[0].total;
}

async function deleteMessages(userId) {
  await query("DELETE FROM chat_messages WHERE user_id = $1", [userId]);
}

module.exports = { listMessages, listAiMessages, saveExchange, recordAiRequest, deleteMessages };
