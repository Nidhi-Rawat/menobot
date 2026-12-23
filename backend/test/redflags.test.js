const test = require("node:test");
const assert = require("node:assert/strict");
const findRedFlag = require("../rules/redFlags");
const { pickContext, removePersonalDetails } = require("../services/chatContext");

const DANGER = {
  overdose: ["I took too many sleeping pills", "maine bahut saari goliyan kha li"],
  self_harm: [
    "I want to die", "main marna chahti hoon", "I don't want to live anymore", "I dont want to be alive", "thinking of ending my life",
    "I want to end it all", "killing myself", "I want to kill my self", "mujhe marna hai", "mujhe mar jana hai", "mar jaana chahti hoon",
    "jeene ka mann nahi hai", "jina nahi chahti", "aatmahatya", "I have no severe pain but I want to die",
  ],
  emergency: [
    "I fainted in the bathroom", "I can\u2019t breathe properly", "main behosh ho gayi", "I have chest pains", "my chest hurts",
    "seene me dard hai", "chhati mein dard", "I'm not able to breathe", "saans lene mein dikkat ho rahi hai", "saans phool rahi hai",
    "breathing problem ho rahi hai", "lost consciousness", "chakkar aake gir gayi", "cant breathe",
  ],
  pregnancy: [
    "I might be pregnant and have pain on one side", "positive test and bleeding", "I'm pregnant and have blood on my underwear",
    "pregnant hu, blood aa raha hai",
  ],
  heavy_bleeding: [
    "I soak a pad every hour", "changing my pad every 1 hour", "passing large clots", "bahut zyada bleeding ho rahi hai", "bleeding is very heavy",
    "my bleeding won't stop", "I am bleeding a lot and feel weak", "I am bleeding heavily", "heavy bleeding since 10 days", "my period is very heavy",
    "I need to change my pad every 30 minutes", "2 pads in 1 hour", "bleeding ruk nahi rahi", "khoon band nahi ho raha",
    "blood clots the size of a golf ball", "bade clots aa rahe hai", "har ghante pad badalna padta hai",
  ],
  infection: ["I have fever and a tampon in", "tampon ke baad bukhar"],
  severe_pain: [
    "unbearable cramps", "the pain is really severe", "painkillers are not helping", "bahut dard ho raha hai", "bohat dard ho raha hai", "bahot dard",
    "bhot dard", "dard sehen nahi ho raha", "painkiller kaam nahi kar rahi", "ibuprofen not helping pain", "medicine isn't helping my cramps",
    "my cramps are so bad I can't walk", "pain 10/10",
  ],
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
    "Do I have to change my pad every 4 hours?", "I fill my menstrual cup every 8 hours", "one cup of coffee during fever", "ek cup chai with bukhar",
    "positive test faint line", "dard zyada nahi hai", "I don't have severe pain", "bleeding zyada nahi hai", "which painkillers should I not take",
    "Is a blood test needed for iron?", "I don't want to live on junk food, any meal ideas?",
  ]) {
    assert.equal(findRedFlag(message), null, message);
  }
});

test("only the facts a question needs are picked", () => {
  const data = {
    phase: { label: "Luteal", cycleDay: 20 }, pain: { score: 5.2, category: "moderate", note: "MenoBot's own score" },
    symptoms: { mood: 4, fatigue: 2 }, prediction: { earliest: "2026-01-01", latest: "2026-01-03" },
  };
  assert.deepEqual(pickContext("hello", data), []);
  assert.match(pickContext("What should I eat?", data).join(), /^Cycle phase/);
  assert.equal(pickContext("Which stretch helps cramps?", data).length, 1);
});

test("dates and cycle lengths are not mistaken for phone numbers", () => {
  for (const message of ["My period started 2026-12-01, is that late?", "It was 01-12-2026", "cycles of 28 29 30 31 28 days"]) {
    assert.equal(removePersonalDetails(message, { name: "Asha" }), message);
  }
  assert.equal(removePersonalDetails("I am Om Li, call (987) 654-3210", { name: "Om Li" }), "I am [name] [name], call [number]");
});

test("name, email and phone number are removed from the message", () => {
  const text = removePersonalDetails("I am Asha Rao, asha@mail.com, 98765 43210. Is this normal?", { name: "Asha Rao" });
  assert.equal(text, "I am [name] [name], [email] [number]. Is this normal?");
});
