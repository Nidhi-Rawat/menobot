const startLocalDatabase = require("../scripts/localDatabase");

// Starts a fresh, empty database and the real app on a free port.
async function startTestApp() {
  delete process.env.GROQ_API_KEY;
  const database = await startLocalDatabase();
  process.env.DATABASE_URL = database.url;
  await require("../db/migrate")(() => {});
  const server = require("../app").listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;

  // A client keeps its own cookie, like a separate browser.
  function createClient() {
    let cookie = "";
    const call = async (method, path, body) => {
      const response = await fetch(base + path, {
        method,
        headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) },
        body: body && JSON.stringify(body),
      });
      const setCookie = response.headers.get("set-cookie");
      if (setCookie) cookie = setCookie.split(";")[0];
      const text = await response.text();
      return { status: response.status, body: text ? JSON.parse(text) : null, setCookie };
    };
    return { call, getCookie: () => cookie, setCookie: (value) => { cookie = value; } };
  }

  async function createUser(name) {
    const client = createClient();
    const result = await client.call("POST", "/auth/register", { name, email: `${name}@test.example`, password: "test-password" });
    return { ...client, user: result.body.user };
  }

  async function stop() {
    server.closeAllConnections();
    server.close();
    await require("../config/db").closePool();
    await database.stop();
  }

  return { createClient, createUser, stop, database };
}

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);

module.exports = { startTestApp, daysAgo };
