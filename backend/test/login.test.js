const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestApp } = require("./helpers");
const { query } = require("../config/db");

let app;
test.before(async () => { app = await startTestApp(); });
test.after(() => app.stop());

test("the 6th wrong password in 15 minutes is blocked, even if the 7th is right", async () => {
  await app.createUser("hema");
  const client = app.createClient();
  const login = (password) => client.call("POST", "/auth/login", { email: "hema@test.example", password });
  await query("DELETE FROM login_attempts");

  for (let count = 1; count <= 5; count += 1) assert.equal((await login("wrong-password")).status, 401);
  assert.equal((await login("wrong-password")).status, 429);
  assert.equal((await login("test-password")).status, 429);

  await query("UPDATE login_attempts SET created_at = now() - interval '16 minutes'");
  assert.equal((await login("test-password")).status, 200);
});

test("guesses on one email from many addresses are also limited", async () => {
  await app.createUser("harsha");
  await query("DELETE FROM login_attempts");
  await query("INSERT INTO login_attempts (email, ip) SELECT 'harsha@test.example', '10.0.0.' || n FROM generate_series(1, 50) AS n");
  const result = await app.createClient().call("POST", "/auth/login", { email: "harsha@test.example", password: "wrong-password" });
  assert.equal(result.status, 429);
});

test("unknown email and wrong password give the same answer", async () => {
  await app.createUser("isha");
  await query("DELETE FROM login_attempts");
  const wrong = await app.createClient().call("POST", "/auth/login", { email: "isha@test.example", password: "wrong-password" });
  const unknown = await app.createClient().call("POST", "/auth/login", { email: "nobody@test.example", password: "wrong-password" });
  assert.deepEqual([wrong.status, wrong.body], [unknown.status, unknown.body]);
});

test("bad sign-up input and duplicate emails are refused", async () => {
  await query("DELETE FROM login_attempts");
  const register = (body) => app.createClient().call("POST", "/auth/register", { name: "J", email: "j@test.example", password: "test-password", ...body });
  assert.equal((await register({ password: "short12" })).status, 400);
  assert.equal((await register({ email: "not-an-email" })).status, 400);
  assert.equal((await register({ email: { $ne: null } })).status, 400);
  assert.equal((await register({})).status, 201);
});

test("an email that is already registered is recognised with capitals and spaces, on register and login", async () => {
  await app.createUser("kiran");
  await query("DELETE FROM login_attempts");
  for (const email of ["kiran@test.example", "  KIRAN@Test.Example ", "ki ran@test. example", "kiran\u00a0@test.example\u200b"]) {
    const again = await app.createClient().call("POST", "/auth/register", { name: "K", email, password: "test-password" });
    assert.deepEqual([again.status, again.body.code, again.body.message], [409, "EMAIL_TAKEN", "You already have an account."], email);
  }
  const login = await app.createClient().call("POST", "/auth/login", { email: " Kiran @TEST.example", password: "test-password" });
  assert.equal(login.status, 200);
  assert.equal((await query("SELECT 1 FROM users WHERE email = 'kiran@test.example'")).rowCount, 1);
});

test("registering again and again is limited too", async () => {
  await app.createUser("lina");
  await query("DELETE FROM login_attempts");
  const again = () => app.createClient().call("POST", "/auth/register", { name: "L", email: "LINA@test.example", password: "test-password" });
  for (let count = 1; count <= 5; count += 1) assert.equal((await again()).status, 409);
  assert.equal((await again()).body.code, "TOO_MANY_ATTEMPTS");
});

test("the login cookie lasts 7 days, so a refresh or a browser restart keeps the user logged in", async () => {
  await query("DELETE FROM login_attempts");
  const client = app.createClient();
  const { setCookie } = await client.call("POST", "/auth/register", { name: "M", email: "mona@test.example", password: "test-password" });
  assert.match(setCookie, /Max-Age=604800/);
  for (let count = 1; count <= 3; count += 1) assert.equal((await client.call("GET", "/auth/me")).body.user.email, "mona@test.example");
});

test("the demo account is read-only", async () => {
  const client = await app.createUser("demo");
  await query("UPDATE users SET is_demo = TRUE WHERE id = $1", [client.user.id]);
  assert.equal((await client.call("GET", "/recommendations")).status, 200);
  assert.equal((await client.call("POST", "/cycles", { startDate: "2026-01-01" })).body.code, "DEMO_READ_ONLY");
  assert.equal((await client.call("DELETE", "/profile", { password: "test-password" })).status, 403);
});
