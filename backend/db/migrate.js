const fs = require("node:fs");
const path = require("node:path");
const { getPool, closePool } = require("../config/db");

const MIGRATIONS_DIR = path.join(__dirname, "migrations");
const LOCK_ID = 727001;

// Runs each .sql file once, in name order, and remembers which ones have run.
// Everything is one transaction: either all new files are applied, or none.
async function migrate(log = console.log) {
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    // Two migrations cannot run together. The lock ends with the transaction.
    await client.query("SELECT pg_advisory_xact_lock($1)", [LOCK_ID]);
    await client.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, run_at TIMESTAMPTZ NOT NULL DEFAULT now())"
    );
    const { rows } = await client.query("SELECT name FROM schema_migrations");
    const done = new Set(rows.map((row) => row.name));
    const files = fs.readdirSync(MIGRATIONS_DIR).filter((name) => name.endsWith(".sql")).sort();
    const added = files.filter((name) => !done.has(name));

    for (const name of added) {
      await client.query(fs.readFileSync(path.join(MIGRATIONS_DIR, name), "utf8"));
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
    }
    await client.query("COMMIT");
    added.forEach((name) => log(`Migration done: ${name}`));
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = migrate;

if (require.main === module) {
  require("dotenv").config({ quiet: true });
  migrate()
    .then(() => console.log("Database is up to date"))
    .catch((error) => {
      console.error("Migration failed:", error.message || error.code);
      process.exitCode = 1;
    })
    .finally(closePool);
}
