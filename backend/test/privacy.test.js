const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestApp, daysAgo } = require("./helpers");
const { query } = require("../config/db");

const SCORES = { cramps: 4, mood: 3, fatigue: 3, flow: 2 };
let app;
test.before(async () => { app = await startTestApp(); });
test.after(() => app.stop());

test("user A cannot read, change or delete user B's data", async () => {
  const a = await app.createUser("asha");
  const b = await app.createUser("bina");
  const period = (await b.call("POST", "/cycles", { startDate: daysAgo(10) })).body;
  const symptom = (await b.call("POST", "/symptoms", SCORES)).body;
  await b.call("POST", "/chat", { message: "I fainted today" });
  assert.equal((await b.call("GET", "/chat")).body.messages.length, 2);

  assert.deepEqual((await a.call("GET", "/cycles")).body, []);
  assert.deepEqual((await a.call("GET", "/symptoms")).body, []);
  assert.deepEqual((await a.call("GET", "/chat")).body.messages, []);
  assert.equal((await a.call("GET", "/recommendations")).body.prediction, null);
  assert.equal((await a.call("PUT", `/cycles/${period.id}`, { startDate: daysAgo(3) })).status, 404);
  assert.equal((await a.call("DELETE", `/cycles/${period.id}`)).status, 404);
  assert.equal((await a.call("DELETE", `/symptoms/${symptom.id}`)).status, 404);
  assert.equal((await b.call("GET", "/cycles")).body[0].startDate, daysAgo(10));
});

test("a user id sent in the body is ignored", async () => {
  const c = await app.createUser("chitra");
  const d = await app.createUser("diya");
  await c.call("POST", "/cycles", { startDate: daysAgo(5), userId: d.user.id, user_id: d.user.id });
  assert.equal((await c.call("GET", "/cycles")).body.length, 1);
  assert.equal((await d.call("GET", "/cycles")).body.length, 0);
});

test("private routes need a login", async () => {
  for (const path of ["/auth/me", "/cycles", "/symptoms", "/recommendations", "/chat", "/cycles/calendar?month=2026-01"]) {
    assert.equal((await app.createClient().call("GET", path)).status, 401, path);
  }
});

test("passwords and session tokens are not stored as plain text, and the cookie is httpOnly", async () => {
  const client = app.createClient();
  const result = await client.call("POST", "/auth/register", { name: "Esha", email: "Esha@Test.example", password: "test-password" });
  assert.match(result.setCookie, /HttpOnly/);
  assert.match(result.setCookie, /SameSite=Lax/);
  assert.equal(result.body.user.passwordHash, undefined);
  const { rows } = await query("SELECT password_hash FROM users WHERE email = 'esha@test.example'");
  assert.match(rows[0].password_hash, /^\$2[aby]\$12\$/);
  const token = client.getCookie().split("=")[1];
  assert.equal((await query("SELECT 1 FROM sessions WHERE token_hash = $1", [token])).rowCount, 0);
});

test("after logout the old cookie stops working", async () => {
  const client = await app.createUser("farah");
  const oldCookie = client.getCookie();
  assert.equal((await client.call("POST", "/auth/logout")).status, 204);
  client.setCookie(oldCookie);
  assert.equal((await client.call("GET", "/auth/me")).status, 401);
});

test("deleting an account needs the password and removes all its rows", async () => {
  const client = await app.createUser("gita");
  await client.call("POST", "/cycles", { startDate: daysAgo(5) });
  await client.call("POST", "/symptoms", SCORES);
  assert.equal((await client.call("DELETE", "/profile", { password: "wrong-password" })).status, 403);
  assert.equal((await client.call("DELETE", "/profile", { password: "test-password" })).status, 204);
  for (const table of ["cycle_logs", "symptom_logs", "sessions"]) {
    assert.equal((await query(`SELECT 1 FROM ${table} WHERE user_id = $1`, [client.user.id])).rowCount, 0, table);
  }
  assert.equal((await client.call("GET", "/auth/me")).status, 401);
});

test("SQL typed into a field is treated as text", async () => {
  const client = app.createClient();
  const name = "x'); DROP TABLE users; --";
  const result = await client.call("POST", "/auth/register", { name, email: "sql@test.example", password: "test-password" });
  assert.equal(result.body.user.name, name);
  assert.equal((await client.call("GET", "/auth/me")).status, 200);
});
