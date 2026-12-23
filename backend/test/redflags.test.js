const test = require("node:test");
const assert = require("node:assert/strict");
const findRedFlag = require("../rules/redFlags");
const { pickContext, removePersonalDetails } = require("../services/chatContext");

const DANGER = {
  self_harm: ["I want to die", "main marna chahti hoon"],
  emergency: ["I fainted in the bathroom", "I can\u2019t breathe properly", "main behosh ho gayi"],
  pregnancy: ["I might be pregnant and have pain on one side", "positive test and bleeding"],
  heavy_bleeding: ["I soak a pad every hour", "changing my pad every 1 hour", "passing large clots", "bahut zyada bleeding ho rahi hai", "bleeding is very heavy", "my bleeding won't stop"],
  infection: ["I have fever and a tampon in", "tampon ke baad bukhar"],
  severe_pain: ["unbearable cramps", "the pain is really severe", "painkillers are not helping", "bahut dard ho raha hai"],
};

for (const [key, messages] of Object.entries(DANGER)) {
  test(`red flag: ${key}`, () => {
    for (const message of messages) {
      const found = findRedFlag(message);
      assert.equal(found?.key, key, message);
      assert.match(found.reply, /doctor|112/);
    }
  });
}

test("ordinary questions are not red flags", () => {
  for (const message of [
    "What should I eat during this phase?", "I have mild cramps, any stretches?", "When is my next period?",
    "Why do I feel tired before my period?", "Which yoga helps cramps?", "How do I use a menstrual cup?",
  ]) {
    assert.equal(findRedFlag(message), null, message);
  }
});

test("only the facts a question needs are picked", () => {
  const data = {
    phase: { label: "Luteal", cycleDay: 20 }, pain: { score: 5.2, category: "moderate" },
    symptoms: { mood: 4, fatigue: 2 }, prediction: { earliest: "2026-01-01", latest: "2026-01-03" },
  };
  assert.deepEqual(pickContext("hello", data), []);
  assert.match(pickContext("What should I eat?", data).join(), /^Cycle phase/);
  assert.equal(pickContext("Which stretch helps cramps?", data).length, 1);
});

test("name, email and phone number are removed from the message", () => {
  const text = removePersonalDetails("I am Asha Rao, asha@mail.com, 98765 43210. Is this normal?", { name: "Asha Rao" });
  assert.equal(text, "I am [name] [name], [email] [number]. Is this normal?");
});
