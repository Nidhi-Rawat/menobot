require("dotenv").config({ quiet: true });

const app = require("./app");
const { query } = require("./config/db");

const PORT = process.env.PORT || 5000;

// Used on a laptop. Vercel imports app.js itself and never runs this file.
async function start() {
  try {
    await query("SELECT 1 FROM users LIMIT 1");
  } catch (error) {
    console.error(
      error.code === "42P01"
        ? "The database has no tables yet. Run: npm run migrate"
        : `Cannot reach PostgreSQL (${error.code || error.message}). Check DATABASE_URL in backend/.env.`
    );
    process.exit(1);
  }

  app.listen(PORT, () => console.log(`Server is running on port ${PORT}, database connected`));
}

start();
