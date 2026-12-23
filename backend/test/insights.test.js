const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestApp, daysAgo } = require("./helpers");
const buildStats = require("../rules/stats");
const checkExplanation = require("../rules/explanationCheck");

const periods = [
  { startDate: "2026-01-01", endDate: "2026-01-05" },
  { startDate: "2026-01-29", endDate: "2026-02-01" },
  { startDate: "2026-03-02", endDate: "2026-03-07" },
];
const flow = (logDate, value) => ({ logDate, flow: value, cramps: null });
const pain = (logDate, cramps) => ({ logDate, cramps, mood: 1, fatigue: 1, flow: 1 });
const build = (changes) => buildStats({ periods, days: [], painDays: [], today: "2026-03-20", ...changes });

test("averages, variation and past error are worked out by hand and match", () => {
  const stats = build(); // gaps 28 and 32, lengths 5, 4 and 6
  assert.deepEqual([stats.cycle.average, stats.cycle.shortest, stats.cycle.longest, stats.cycle.difference], [30, 28, 32, 4]);
  assert.deepEqual([stats.period.average, stats.period.count], [5, 3]);
  assert.deepEqual([stats.accuracy.count, stats.accuracy.averageErrorDays], [1, 4]);
});

test("flow is averaged by period day, and the heaviest day is found", () => {
  const days = [flow("2026-01-01", 3), flow("2026-01-02", 5), flow("2026-01-29", 4), flow("2026-01-30", 4)];
  const stats = build({ days });
  assert.deepEqual(stats.flowByDay, [{ day: 1, average: 3.5, count: 2 }, { day: 2, average: 4.5, count: 2 }]);
  assert.deepEqual(stats.heaviestDays, [2]);
});

test("pain is averaged by cycle day, and entries before the first period are left out", () => {
  const stats = build({ painDays: [pain("2025-12-20", 5), pain("2026-01-02", 5), pain("2026-01-30", 3)] });
  assert.deepEqual(stats.painByDay, [{ day: 2, average: 4.4, count: 2 }]);
});

test("with too little data it says exactly what to log next", () => {
  const steps = (changes) => build(changes).nextSteps.map((step) => step.text).join(" | ");
  assert.match(steps({ periods: [] }), /Add the first and last day of your most recent period/);
  assert.match(steps({ periods: periods.slice(0, 1) }), /first day of the period before this one/);
  assert.match(steps({ periods: periods.slice(0, 2) }), /Add 1 more past period/);
  assert.match(steps({ periods: [{ ...periods[0], endDate: null }, periods[1]] }), /last day of the period that started on 2026-01-01/);
  assert.match(steps({ days: [flow("2026-03-02", 3)] }), /flow for 5 more days/);
  assert.match(steps({ painDays: [pain("2026-03-02", 3)] }), /on 2 more days/);
});

test("a period without a last day: asks for it, and does not ask for flow on days after the bleeding", () => {
  const days = ["01", "02", "03"].map((date) => flow(`2026-03-${date}`, 3));
  const text = build({ periods: [periods[0], { startDate: "2026-03-01", endDate: null }], days, today: "2026-03-25" }).nextSteps.map((step) => step.text).join(" | ");
  assert.match(text, /last day of the period that started on 2026-03-01, or tap None/);
  assert.doesNotMatch(text, /more days? of your last period/);
});

test("days logged as None never become the heaviest day", () => {
  const stats = build({ days: [flow("2026-03-03", 1)] });
  assert.deepEqual(stats.heaviestDays, []);
  assert.doesNotMatch(stats.facts.join(" "), /Heaviest/);
});

test("an AI explanation with a new number, an illness or too much text is refused", () => {
  const facts = ["Average cycle length: 30 days, from 2 cycles.", "Highest average pain score: 4.4 out of 10, on cycle day 2."];
  assert.equal(checkExplanation("Your cycles are about 30 days long. Pain is highest on day 2, at 4.4 out of 10.", facts), true);
  assert.equal(checkExplanation("Your cycles are about 31 days long.", facts), false);
  assert.equal(checkExplanation("Your next cycle is twice as long.", facts), false);
  assert.equal(checkExplanation("Your 30 day cycle could mean PCOS.", facts), false);
  assert.equal(checkExplanation("One. ".repeat(6), facts), false);
});

const realFetch = globalThis.fetch;
let app;
test.before(async () => { app = await startTestApp(); });
test.after(() => app.stop());
test.afterEach(() => { globalThis.fetch = realFetch; delete process.env.GROQ_API_KEY; });

test("the insights work with periods only, and the AI needs consent and sees only numbers", async () => {
  const user = await app.createUser("leela");
  for (const [start, end] of [[66, 62], [38, 34], [8, 4]]) await user.call("POST", "/cycles", { startDate: daysAgo(start), endDate: daysAgo(end) });
  const { stats } = (await user.call("GET", "/recommendations")).body;
  assert.deepEqual([stats.cycle.average, stats.period.average, stats.accuracy.count], [29, 5, 1]);

  process.env.GROQ_API_KEY = "test-key";
  const sent = [];
  let answer = "Your cycles are 29 days long on average.";
  globalThis.fetch = async (url, options) => {
    if (!String(url).includes("groq.com")) return realFetch(url, options);
    sent.push(options.body);
    return Response.json({ choices: [{ message: { content: answer } }] });
  };
  assert.equal((await user.call("POST", "/insights/explain")).body.code, "CONSENT_NEEDED");
  assert.equal(sent.length, 0);

  await user.call("PUT", "/ai-consent", { allowed: true });
  assert.equal((await user.call("POST", "/insights/explain")).body.text, answer);
  assert.doesNotMatch(sent[0], /leela|test\.example|\d{4}-\d{2}-\d{2}/i);

  answer = "Your cycles are 45 days long.";
  assert.equal((await user.call("POST", "/insights/explain")).body.code, "AI_NOT_USABLE");
});
