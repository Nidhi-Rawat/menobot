// Creates (or refreshes) the read-only demo account. Everything in it is SYNTHETIC.
require("dotenv").config({ quiet: true });

const bcrypt = require("bcryptjs");
const { getPool, closePool } = require("../config/db");
const { HASH_ROUNDS } = require("../services/authService");
const { addDays } = require("../rules/dates");

// Public on purpose: the demo account cannot change anything.
const DEMO = { email: "demo@menobot.example", password: "demo-menobot", name: "Demo (synthetic data)" };
const GAPS = [27, 31, 29, 34, 28, 30, 29];
const DAYS_SINCE_LAST_START = 18;
const SYMPTOMS = [[1, 4, 3, 4, 3], [2, 5, 4, 4, 4], [5, 2, 2, 2, 2], [12, 1, 1, 2, 1], [17, 3, 4, 3, 1]];
const FLOW_DAYS = [[3, 4], [4, 3]];

async function seed() {
  const today = new Date().toISOString().slice(0, 10);
  const starts = [addDays(today, -DAYS_SINCE_LAST_START)];
  for (const gap of [...GAPS].reverse()) starts.unshift(addDays(starts[0], -gap));

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM users WHERE email = $1 AND is_demo", [DEMO.email]);
    const { rows } = await client.query(
      "INSERT INTO users (email, password_hash, name, is_demo, usual_flow, setup_done_at) VALUES ($1, $2, $3, TRUE, 4, now()) RETURNING id",
      [DEMO.email, await bcrypt.hash(DEMO.password, HASH_ROUNDS), DEMO.name]
    );
    const userId = rows[0].id;

    for (const [index, start] of starts.entries()) {
      await client.query("INSERT INTO cycle_logs (user_id, start_date, end_date) VALUES ($1, $2, $3)", [
        userId, start, addDays(start, 3 + (index % 3)),
      ]);
    }
    for (const start of starts.slice(-3)) {
      for (const [day, cramps, mood, fatigue, flow] of SYMPTOMS) {
        await client.query(
          "INSERT INTO symptom_logs (user_id, log_date, cramps, mood, fatigue, flow) VALUES ($1, $2, $3, $4, $5, $6)",
          [userId, addDays(start, day - 1), cramps, mood, fatigue, flow]
        );
      }
    }
    // Flow for the other days of the last 3 periods. Days that already have an entry keep it.
    for (const start of starts.slice(-3)) {
      for (const [day, flow] of FLOW_DAYS) {
        await client.query(
          "INSERT INTO symptom_logs (user_id, log_date, flow) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
          [userId, addDays(start, day - 1), flow]
        );
      }
    }
    await client.query(
      `INSERT INTO chat_messages (user_id, role, content, source) VALUES
       ($1, 'user', 'I soaked a pad in an hour', 'user'), ($1, 'assistant', $2, 'safety')`,
      [userId, require("../rules/redFlags")("I soaked a pad in an hour").reply]
    );
    await client.query("COMMIT");
    console.log(`Demo account ready (synthetic data): ${DEMO.email} / ${DEMO.password}`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

seed()
  .catch((error) => {
    console.error("Seeding failed:", error.code || error.message);
    process.exitCode = 1;
  })
  .finally(closePool);
