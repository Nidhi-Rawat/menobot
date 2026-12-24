// Every health number used by the rules lives here, with where it came from.
// All of these are listed in docs/DECISIONS.md as "to confirm with guide".
module.exports = {
  cycle: {
    defaultLength: 28, // NHS: periods come around every 28 days on average
    defaultPeriodLength: 5, // NHS: a period lasts 2 to 7 days
    maxUsualPeriodLength: 7, // NHS: see a GP if periods last longer than 7 days
    minUsualGap: 21, // NHS: irregular if the gap is less than 21 days
    maxUsualGap: 35, // NHS: irregular if the gap is more than 35 days
    recentGaps: 6, // project choice: average the last 6 gaps
  },
  flow: {
    // One scale everywhere. The pain score uses the same numbers.
    levels: { 1: "none", 2: "spotting", 3: "light", 4: "medium", 5: "heavy" },
    heavy: 5, // described to the user with the signs on the NHS heavy periods page
    heavyDaysForAdvice: 1, // project choice: one day with an NHS heavy sign is enough to suggest a doctor
    joinDays: 2, // project choice: bleeding within 2 days of a logged period belongs to that period
    maxOpenDays: 14, // project choice: a period with no last day stops counting as "still going on" after this
    startsPeriodFrom: 3, // project choice: spotting alone does not start a new period
  },
  phase: {
    ovulationDaysBeforeNextPeriod: 14, // common estimate; NHS: around day 14 of a 28-day cycle
    ovulationPhaseMargin: 1, // project choice: show 1 day either side
    fertileDaysBeforeOvulation: 5, // Johns Hopkins: the 5 days before ovulation, the day itself and the day after
    fertileDaysAfterOvulation: 1,
  },
  predictionRange: {
    gapsNeeded: 3, // project choice: fewer gaps than this cannot show how much the cycle varies
    marginWithoutHistory: 5, // project choice
    minMargin: 1, // project choice
  },
  pain: {
    weights: { flow: 0.4, cramps: 0.2, mood: 0.2, fatigue: 0.2 }, // chosen by Nidhi, no medical source
    moderateFrom: 4, // NIH Pain Consortium scale: 4-6 moderate
    severeFrom: 7, // NIH Pain Consortium scale: 7-10 severe
    crampsNeverMildFrom: 5, // project choice: flow counts most in the score, so severe cramps alone would look mild
    crampsDoctorAdviceFrom: 4, // project choice for the limit; the advice itself follows the NHS period pain page
  },
  pcos: {
    missedGapDays: 90, // project reading of NHS "missed your period 3 times in a row"
    severalIndicators: 2, // project choice: how many of the 5 signs give the stronger message
  },
};
