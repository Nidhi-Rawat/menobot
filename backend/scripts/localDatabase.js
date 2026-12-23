// A small PostgreSQL for development and tests, so the app runs without a hosted database.
// Data is kept in backend/.localdb. Deployment uses a hosted database (see .env.example).
const path = require("node:path");

async function startLocalDatabase({ dataDir, port = 0 } = {}) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { PGLiteSocketServer } = await import("@electric-sql/pglite-socket");
  const db = await PGlite.create(dataDir);
  const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 10 });
  await server.start();
  return {
    url: `postgres://postgres:postgres@${server.getServerConn()}/postgres`,
    stop: async () => {
      await server.stop();
      await db.close();
    },
  };
}

module.exports = startLocalDatabase;

if (require.main === module) {
  startLocalDatabase({ dataDir: path.join(__dirname, "..", ".localdb"), port: 5433 }).then((database) => {
    console.log(`Local PostgreSQL is running. Use DATABASE_URL=${database.url}`);
    const stop = () => database.stop().finally(() => process.exit(0));
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
  });
}
