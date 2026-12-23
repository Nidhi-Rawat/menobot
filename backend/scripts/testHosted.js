// Runs all tests on the hosted PostgreSQL from backend/.env: npm run test:hosted
// Each test file gets its own temporary database, so the app's real data is never touched.
require("dotenv").config({ quiet: true });
const { spawnSync } = require("node:child_process");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set in backend/.env");
  process.exit(1);
}

const env = { ...process.env, TEST_SERVER_URL: process.env.DATABASE_URL };
const { status } = spawnSync(process.execPath, ["--test", "test/*.test.js"], { env, stdio: "inherit" });
process.exitCode = status ?? 1;
