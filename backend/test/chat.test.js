const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestApp } = require("./helpers");

const realFetch = globalThis.fetch;
let app;
let user;
let sentToGroq;

// Replaces only calls to Groq. Calls to our own app stay real.
function fakeGroq(answer) {
  sentToGroq = [];
  globalThis.fetch = async (url, options) => {
    if (!String(url).includes("groq.com")) return realFetch(url, options);
    sentToGroq.push(options.body);
    return answer();
  };
}
const reply = (status, content) => () => Response.json({ choices: [{ message: { content } }], error: { message: "secret detail" } }, { status });

test.before(async () => {
  app = await startTestApp();
  user = await app.createUser("priya");
});
test.after(() => app.stop());
test.afterEach(() => { globalThis.fetch = realFetch; });

const ask = (message) => user.call("POST", "/chat", { message });

test("without consent nothing is sent to the AI, but red flags still get an answer", async () => {
  process.env.GROQ_API_KEY = "test-key";
  fakeGroq(reply(200, "hi"));
  assert.equal((await ask("What should I eat?")).body.code, "CONSENT_NEEDED");
  assert.equal((await ask("I fainted today")).body.source, "safety");
  assert.equal(sentToGroq.length, 0);
});

test("with consent the answer is saved, and no name, email or prompt leaks", async () => {
  await user.call("PUT", "/chat/consent", { allowed: true });
  fakeGroq(reply(200, "Try dal and spinach."));
  const result = await ask("I am Priya, what should I eat?");
  assert.deepEqual(result.body, { reply: "Try dal and spinach.", source: "ai" });
  assert.doesNotMatch(sentToGroq[0], /priya/i);
  assert.equal((await user.call("GET", "/chat")).body.messages.at(-1).content, "Try dal and spinach.");
});

test("a red flag never reaches the AI, even with consent", async () => {
  fakeGroq(reply(200, "hi"));
  assert.equal((await ask("I soak a pad every hour")).body.source, "safety");
  assert.equal((await ask("I fainted\u0000")).body.source, "safety");
  assert.equal(sentToGroq.length, 0);
  await ask("What should I eat?");
  assert.doesNotMatch(sentToGroq[0], /soak|fainted/, "warning messages must not be sent later as history");
});

test("each AI failure has its own clear message and saves nothing", async () => {
  const before = (await user.call("GET", "/chat")).body.messages.length;
  const timeout = () => { throw new DOMException("late", "TimeoutError"); };
  const cases = [[reply(401), "AI_BAD_KEY"], [reply(429), "AI_RATE_LIMIT"], [timeout, "AI_TIMEOUT"], [reply(500), "AI_ERROR"], [reply(200, ""), "AI_ERROR"]];
  for (const [answer, code] of cases) {
    fakeGroq(answer);
    const { body } = await ask("What should I eat?");
    assert.equal(body.code, code);
    assert.doesNotMatch(body.message, /secret detail/);
  }
  delete process.env.GROQ_API_KEY;
  assert.equal((await ask("What should I eat?")).body.code, "AI_NO_KEY");
  assert.equal((await user.call("GET", "/recommendations")).status, 200);
  assert.equal((await user.call("GET", "/chat")).body.messages.length, before);
});

test("the hourly limit counts parallel requests and survives deleting the chat", async () => {
  process.env.GROQ_API_KEY = "test-key";
  const heavyUser = await app.createUser("rekha");
  await heavyUser.call("PUT", "/chat/consent", { allowed: true });
  fakeGroq(reply(200, "ok"));
  const send = () => heavyUser.call("POST", "/chat", { message: "What should I eat?" });
  await Promise.all(Array.from({ length: 35 }, send));
  assert.ok(sentToGroq.length <= 30, `${sentToGroq.length} requests reached the AI`);
  await heavyUser.call("DELETE", "/chat");
  assert.equal((await send()).body.code, "CHAT_LIMIT");
});

test("the user can delete the chat history", async () => {
  assert.equal((await user.call("DELETE", "/chat")).status, 204);
  assert.equal((await user.call("GET", "/chat")).body.messages.length, 0);
});
