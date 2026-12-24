const test = require("node:test");
const assert = require("node:assert/strict");
const { getPhaseForDay, getCurrentPhase, buildCalendar, buildCyclePages } = require("../rules/phase");
const { predictNextPeriod } = require("../rules/cycle");

const periods = [{ startDate: "2026-01-01", endDate: "2026-01-05" }];

test("bug 3: one rule for every phase boundary in a 28-day cycle", () => {
  const phaseOn = (day) => getPhaseForDay(day, 28, 5);
  assert.equal(phaseOn(5), "menstrual");
  assert.equal(phaseOn(6), "follicular");
  assert.equal(phaseOn(12), "follicular");
  assert.equal(phaseOn(13), "ovulation");
  assert.equal(phaseOn(15), "ovulation");
  assert.equal(phaseOn(16), "luteal");
});

test("ovulation moves with cycle length", () => {
  assert.equal(getPhaseForDay(14, 35, 5), "follicular");
  assert.equal(getPhaseForDay(21, 35, 5), "ovulation");
});

test("bug 4: the same log gives a new phase as days pass", () => {
  assert.equal(getCurrentPhase(periods, 28, "2026-01-02").key, "menstrual");
  assert.equal(getCurrentPhase(periods, 28, "2026-01-14").key, "ovulation");
  assert.equal(getCurrentPhase(periods, 28, "2026-01-20").key, "luteal");
});

test("day 29 is the due day and day 30 is late, same as the prediction", () => {
  assert.equal(getCurrentPhase(periods, 28, "2026-01-29").isLate, false);
  assert.equal(predictNextPeriod(["2026-01-01"], "2026-01-29").daysLate, 0);
  assert.equal(getCurrentPhase(periods, 28, "2026-01-30").isLate, true);
  assert.equal(predictNextPeriod(["2026-01-01"], "2026-01-30").daysLate, 1);
});

test("calendar and current phase agree on every day", () => {
  for (let day = 1; day <= 31; day += 1) {
    const today = `2026-01-${String(day).padStart(2, "0")}`;
    const [cell] = buildCalendar(periods, predictNextPeriod(["2026-01-01"], today), today, today, today);
    assert.equal(cell.phase, getCurrentPhase(periods, 28, today).key);
  }
});

test("calendar projects the next cycle, but leaves the future blank when late", () => {
  const starts = ["2026-01-01"];
  const onTime = buildCalendar(periods, predictNextPeriod(starts, "2026-01-10"), "2026-01-10", "2026-01-29", "2026-01-29")[0];
  assert.deepEqual([onTime.phase, onTime.isPredictedStart], ["menstrual", true]);
  const late = buildCalendar(periods, predictNextPeriod(starts, "2026-02-02"), "2026-02-02", "2026-02-03", "2026-02-03")[0];
  assert.equal(late.phase, null);
});

test("a very short cycle gives no ovulation date instead of an impossible one", () => {
  const phase = getCurrentPhase(periods, 8, "2026-01-03");
  assert.deepEqual([phase.ovulationDate, phase.fertileStart, phase.fertileEnd], [null, null, null]);
  assert.match(phase.reason, /too short to estimate ovulation/);
});

test("calendar pages run from the last period to the last likely start, and agree with the current phase", () => {
  const prediction = predictNextPeriod(["2026-01-01"], "2026-01-20"); // 29 Jan, plus or minus 5 days
  const pages = buildCyclePages(periods, prediction, "2026-01-20");
  assert.deepEqual([pages[0].date, pages.at(-1).date, pages.length], ["2026-01-01", "2026-02-03", 34]);
  assert.equal(pages[19].phase, getCurrentPhase(periods, 28, "2026-01-20").key);
  assert.deepEqual(pages.filter((page) => page.mayStart).map((page) => page.date).slice(0, 1), ["2026-01-24"]);
});

test("when the period is late the pages end today, and none exist without a period", () => {
  const pages = buildCyclePages(periods, predictNextPeriod(["2026-01-01"], "2026-02-10"), "2026-02-10");
  assert.equal(pages.at(-1).date, "2026-02-10");
  assert.ok(!pages.some((page) => page.mayStart));
  assert.deepEqual(buildCyclePages([], null, "2026-02-10"), []);
});

test("days before the first logged period have no phase", () => {
  const [cell] = buildCalendar(periods, predictNextPeriod(["2026-01-01"], "2026-01-10"), "2026-01-10", "2025-12-31", "2025-12-31");
  assert.equal(cell.phase, null);
});
