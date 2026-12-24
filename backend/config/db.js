const { Pool, types } = require("pg");

// Keep DATE columns as "YYYY-MM-DD" text. A JS Date would shift the day by time zone.
types.setTypeParser(types.builtins.DATE, (value) => value);

// The local database (PGlite) shares one session between all its connections, so two queries at the
// same moment can get each other's answer. One connection runs them one by one. A hosted PostgreSQL
// keeps connections apart, so it can use more.
function getPoolSize(url) {
  const isLocal = ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
  return isLocal ? 1 : Number(process.env.DB_POOL_MAX) || 5;
}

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
      max: getPoolSize(process.env.DATABASE_URL),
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

module.exports = { getPool, getPoolSize, query, closePool };
