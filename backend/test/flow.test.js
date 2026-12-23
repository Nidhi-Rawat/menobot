const test = require("node:test");
const assert = require("node:assert/strict");
const { startTestApp, daysAgo } = require("./helpers");
const { fillEndDates, planPeriodForFlow, getFlowDays, getPeriodAdvice } = require("../rules/flow");

const day = (logDate, flow) => ({ logDate, flow, cramps: null });
const open = { id: "a", startDate: "2026-03-01", endDate: null };
const closed = { id: "a", startDate: "2026-03-01", endDate: "2026-03-05" };

test("the period ends on the last bleeding day once 'no bleeding' is logged after it", () => {
  const days = [day("2026-03-01", 4), day("2026-03-02", 5), day("2026-03-04", 2), day("2026-03-05", 1)];
  assert.equal(fillEndDates([open], days, "2026-03-10")[0].endDate, "2026-03-04");
});

test("days without a log never end a period", () => {
  const [period] = fillEndDates([open], [day("2026-03-01", 4), day("2026-03-02", 5)], "2026-03-10");
  assert.equal(period.endDate, null);
  assert.equal(period.bleedingDays, 2);
});

test("one dry day in the middle does not end the period", () => {
  const days = [day("2026-03-02", 4), day("2026-03-03", 1), day("2026-03-04", 3), day("2026-03-05", 1)];
  assert.equal(fillEndDates([open], days, "2026-03-10")[0].endDate, "2026-03-04");
});

test("spotting in mid-cycle does not reopen a period that has ended", () => {
  const days = [day("2026-03-01", 4), day("2026-03-04", 3), day("2026-03-05", 1), day("2026-03-13", 2)];
  const filled = fillEndDates([open], days, "2026-03-13");
  assert.equal(filled[0].endDate, "2026-03-04");
  assert.deepEqual(getPeriodAdvice(filled, days, "2026-03-13"), []);
  assert.equal(planPeriodForFlow(filled, "2026-03-13", 3).askNewPeriod, true);
});

test("changing a mistaken day to None moves the edge of the period back", () => {
  assert.equal(planPeriodForFlow([closed], "2026-03-05", 1).period.endDate, "2026-03-04");
  assert.equal(planPeriodForFlow([closed], "2026-03-01", 1).period.startDate, "2026-03-02");
  assert.equal(planPeriodForFlow([closed], "2026-03-03", 1).period, null);
});

test("a last day typed by the user always wins over the flow", () => {
  assert.equal(fillEndDates([closed], [day("2026-03-08", 3)], "2026-03-10")[0].endDate, "2026-03-05");
});

test("bleeding right after or before a period moves its dates; further away it asks", () => {
  assert.equal(planPeriodForFlow([closed], "2026-03-03", 4).period, null);
  assert.equal(planPeriodForFlow([closed], "2026-03-07", 3).period.endDate, "2026-03-07");
  assert.equal(planPeriodForFlow([closed], "2026-03-08", 3).askNewPeriod, true);
  assert.equal(planPeriodForFlow([closed], "2026-02-28", 3).period.startDate, "2026-02-28");
  assert.equal(planPeriodForFlow([closed], "2026-03-28", 2).askNewPeriod, false, "spotting alone is not a period");
  assert.equal(planPeriodForFlow([closed], "2026-03-28", 1).askNewPeriod, false);
  assert.equal(planPeriodForFlow([open], "2026-03-14", 3).askNewPeriod, false);
  assert.equal(planPeriodForFlow([open], "2026-03-15", 3).askNewPeriod, true);
});

test("period length and heaviest day come from the daily flow", () => {
  const [period] = getFlowDays([closed], [day("2026-03-01", 3), day("2026-03-02", 5), day("2026-03-03", 4)], "2026-03-10");
  assert.deepEqual([period.length, period.heaviestDays], [5, [2]]);
  assert.deepEqual(getFlowDays([closed], [], "2026-03-10")[0].heaviestDays, []);
});

test("a doctor is suggested from 8 days (not 7) and for heavy (not medium) flow", () => {
  const keys = (period, days, profile) => getPeriodAdvice([period], days, "2026-03-20", profile).map((item) => item.key);
  assert.deepEqual(keys({ ...closed, endDate: "2026-03-07" }, []), []);
  assert.deepEqual(keys({ ...closed, endDate: "2026-03-08" }, []), ["long"]);
  assert.deepEqual(keys(closed, [day("2026-03-02", 4)]), []);
  assert.deepEqual(keys(closed, [day("2026-03-02", 5)]), ["heavy"]);
  assert.deepEqual(keys(closed, [], { usualFlow: 5 }), ["heavy"]);
  assert.deepEqual(keys(closed, [day("2026-03-02", 3)], { usualFlow: 5 }), [], "real logs win over the setup answer");
});

test("a period that is still going on also gets the long period advice", () => {
  const days = Array.from({ length: 8 }, (_, index) => day(`2026-03-0${index + 1}`, 3));
  assert.match(getPeriodAdvice(fillEndDates([open], days, "2026-03-08"), days, "2026-03-08")[0].text, /at least 8 days/);
});

let app;
test.before(async () => { app = await startTestApp(); });
test.after(() => app.stop());

test("daily flow is saved without pain scores, and does not overwrite them", async () => {
  const user = await app.createUser("farida");
  await user.call("POST", "/cycles", { startDate: daysAgo(4), endDate: null });
  for (const [ago, flow] of [[4, 3], [3, 5], [2, 4], [1, 1]]) {
    assert.equal((await user.call("POST", "/flow", { logDate: daysAgo(ago), flow })).status, 201);
  }
  assert.deepEqual((await user.call("GET", "/symptoms")).body, [], "flow alone is not a pain entry");
  const { periods } = (await user.call("GET", "/flow")).body;
  assert.deepEqual([periods[0].length, periods[0].heaviestDays], [3, [2]]);

  await user.call("POST", "/symptoms", { logDate: daysAgo(3), cramps: 4, mood: 2, fatigue: 2, flow: 5 });
  await user.call("POST", "/flow", { logDate: daysAgo(3), flow: 4 });
  const [entry] = (await user.call("GET", "/symptoms")).body;
  assert.deepEqual([entry.cramps, entry.flow], [4, 4]);
});

test("flow saved on the pain page follows the same rules", async () => {
  const user = await app.createUser("isha");
  await user.call("POST", "/cycles", { startDate: daysAgo(30), endDate: daysAgo(26) });
  const save = (ago, flow) => user.call("POST", "/symptoms", { logDate: daysAgo(ago), cramps: 3, mood: 2, fatigue: 2, flow });
  assert.match((await save(25, 4)).body.message, /now ends on/);
  assert.equal((await save(1, 4)).body.askNewPeriod, true);
  await user.call("POST", "/flow", { logDate: daysAgo(12), flow: 2 });
  assert.equal((await user.call("GET", "/flow")).body.flowByDate[daysAgo(12)], 2, "days outside a period are listed too");
});

test("flow can extend a period, asks before a new one, and is private", async () => {
  const user = await app.createUser("gauri");
  const other = await app.createUser("harini");
  await user.call("POST", "/cycles", { startDate: daysAgo(30), endDate: daysAgo(26) });
  assert.match((await user.call("POST", "/flow", { logDate: daysAgo(25), flow: 3 })).body.message, /now ends on/);
  assert.equal((await user.call("GET", "/cycles")).body[0].endDate, daysAgo(25));
  assert.equal((await user.call("POST", "/flow", { logDate: daysAgo(0), flow: 4 })).body.askNewPeriod, true);
  assert.equal((await user.call("GET", "/cycles")).body.length, 1);
  assert.deepEqual((await other.call("GET", "/flow")).body.flowByDate, {});
  for (const bad of [{ logDate: daysAgo(-3), flow: 3 }, { logDate: daysAgo(1), flow: 6 }, { logDate: daysAgo(1), flow: "3" }]) {
    assert.equal((await user.call("POST", "/flow", bad)).status, 400);
  }
});
