const { Pool, types } = require("pg");

// Keep DATE columns as "YYYY-MM-DD" text. A JS Date would shift the day by time zone.
types.setTypeParser(types.builtins.DATE, (value) => value);

let pool;

function getPool() {
  if (!process.env.DATABASE_URL) {
    const error = new Error("DATABASE_URL is not set");
    error.code = "NO_DATABASE_URL";
    throw error;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.DB_POOL_MAX) || 5,
      connectionTimeoutMillis: 10000,
    });
    // An idle connection can drop (hosted databases sleep). Without this the process would crash.
    pool.on("error", (error) => console.error("Idle database connection lost:", error.code || error.message));
  }

  return pool;
}

const query = async (text, params) => getPool().query(text, params);

async function closePool() {
  const current = pool;
  pool = undefined;
  if (current) await current.end();
}

module.exports = { getPool, query, closePool };
