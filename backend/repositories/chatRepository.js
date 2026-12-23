const { query } = require("../config/db");

async function listMessages(userId, limit = 50) {
  const { rows } = await query(
    `SELECT id, role, content, source, created_at AS "createdAt" FROM chat_messages
     WHERE user_id = $1 ORDER BY id DESC LIMIT $2`,
    [userId, limit]
  );
  return rows.reverse();
}

// Question and answer are saved by one statement, so history never holds half a conversation.
async function saveExchange(userId, question, answer, source) {
  await query(
    `INSERT INTO chat_messages (user_id, role, content, source)
     VALUES ($1, 'user', $2, 'user'), ($1, 'assistant', $3, $4)`,
    [userId, question, answer, source]
  );
}

async function countRecentAiReplies(userId, minutes) {
  const { rows } = await query(
    `SELECT count(*)::int AS total FROM chat_messages
     WHERE user_id = $1 AND source = 'ai' AND created_at > now() - make_interval(mins => $2)`,
    [userId, minutes]
  );
  return rows[0].total;
}

async function deleteMessages(userId) {
  await query("DELETE FROM chat_messages WHERE user_id = $1", [userId]);
}

module.exports = { listMessages, saveExchange, countRecentAiReplies, deleteMessages };
