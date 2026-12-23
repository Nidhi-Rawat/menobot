const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { startTestApp, daysAgo } = require("./helpers");
const { FOODS, DIETS } = require("../content/foods");
const { PHASES, LIBRARY } = require("../content/meals");
const { getFoodLimits, isSafeDish, findMissingFoods, findUnknownWords } = require("../rules/foodCheck");
const { suggestMeals, readAiDishes, getPlanKey } = require("../rules/meals");

const profile = (changes) => ({ diet: "nonveg", avoidFoods: [], allergies: [], ...changes });
const phase = (key) => ({ key, label: key, cycleDay: 3 });
const isSafe = (dish, limits) => isSafeDish({ portion: "1 bowl", ...dish }, getFoodLimits(profile(limits)));
const namesOf = (result) => result.meals.flatMap((meal) => meal.options.map((dish) => dish.name));

test("every library dish uses known foods and has a portion and a time", () => {
  for (const dish of LIBRARY) {
    assert.ok(dish.ingredients.every((name) => FOODS[name]), dish.name);
    assert.ok(dish.portion && dish.minutes > 0, dish.name);
    assert.ok(isSafeDish(dish, getFoodLimits(profile())), dish.name);
    assert.deepEqual([findMissingFoods(dish), findUnknownWords(dish.name)], [[], []], dish.name);
  }
});

test("each phase gets its food group, for every diet and all 4 meals", () => {
  const groups = { menstrual: "iron", follicular: "protein", ovulation: "antioxidants", luteal: "calcium and magnesium" };
  for (const [key, nutrient] of Object.entries(groups)) {
    for (const diet of Object.keys(DIETS)) {
      const result = suggestMeals({ phase: phase(key), profile: profile({ diet }), today: "2026-03-01" });
      assert.equal(result.nutrient, nutrient);
      assert.deepEqual(result.meals.map((meal) => meal.type), ["breakfast", "lunch", "dinner", "snack"]);
      for (const { options } of result.meals) {
        assert.ok(options.length >= 2, `${diet} ${key} needs another dish to show`);
        for (const dish of options) {
          assert.ok(dish.ingredients.every((name) => DIETS[diet].includes(FOODS[name].from)), `${dish.name} for ${diet}`);
          assert.ok(dish.ingredients.some((name) => FOODS[name].gives.includes(nutrient)), `${dish.name} for ${key}`);
          assert.ok(dish.why.includes(nutrient) && dish.portion && dish.minutes);
        }
      }
      assert.notEqual(result.meals[1].options[0].name, result.meals[2].options[0].name, "lunch and dinner differ");
      assert.notEqual(result.meals[1].options[1].name, result.meals[2].options[0].name, "another lunch is not the dinner");
    }
  }
});

test("no dish ever contains an allergen, for every allergy on every day of a month", () => {
  for (const allergen of new Set(Object.values(FOODS).flatMap((food) => food.has))) {
    for (const key of Object.keys(PHASES)) {
      for (let day = 1; day <= 28; day += 1) {
        const today = `2026-02-${String(day).padStart(2, "0")}`;
        const result = suggestMeals({ phase: phase(key), profile: profile({ allergies: [allergen] }), today });
        for (const { options } of result.meals) {
          for (const dish of options) assert.ok(!dish.ingredients.some((name) => FOODS[name].has.includes(allergen)), `${dish.name}: ${allergen}`);
        }
      }
    }
  }
});

test("foods can be typed in English, Hindi or plural, and matched as whole words", () => {
  const dish = { name: "Aloo sabzi", ingredients: ["potato", "onion"] };
  for (const word of ["Onions", "pyaz", " ONION "]) assert.equal(isSafe(dish, { avoidFoods: [word] }), false, word);
  assert.equal(isSafe({ name: "Coconut chutney", ingredients: ["coconut"] }, { allergies: ["tree nuts"] }), true);
  assert.equal(isSafe({ name: "Paneer sabzi", ingredients: ["paneer"] }, { allergies: ["dairy"] }), false);
});

test("a dish whose name hides a blocked food is refused, even if the list looks clean", () => {
  assert.equal(isSafe({ name: "Paneer paratha", ingredients: ["potato"] }, { diet: "vegan" }), false);
  assert.equal(isSafe({ name: "Chicken salad", ingredients: ["cucumber"] }, { diet: "veg" }), false);
  assert.equal(isSafe({ name: "Kadhi", ingredients: ["besan"] }, { allergies: ["milk"] }), false);
  assert.equal(isSafe({ name: "Mixed nuts and peanuts", ingredients: ["peanuts"] }, { allergies: ["tree nuts"] }), false);
  assert.equal(isSafe({ name: "Rice bowl", portion: "1 bowl with curd", ingredients: ["rice"] }, { allergies: ["milk"] }), false);
  assert.equal(isSafe({ name: "Dal rice", ingredients: ["toor dal", "rice"] }, { avoidFoods: ["moong"] }), true);
});

test("an allergy is understood in everyday words, and covers every form of that food", () => {
  const cases = {
    paneer: ["doodh", "milk allergy", "milk products", "no dairy", "lactose intolerant", "cow's milk", "curd"],
    "whole wheat flour": ["gluten allergy", "gluten free", "gehu", "wheat", "roti", "suji"],
    peanuts: ["moong phali", "moongfali", "groundnuts", "nuts"],
    "small fish with bones": ["fish allergy", "machli", "sea food"],
    prawns: ["seafood", "sea food"],
    besan: ["chana", "chickpeas"],
    chickpeas: ["besan"],
    poha: ["rice"],
    "sesame seeds": ["seeds", "til"],
    cashews: ["almonds", "dry fruits"],
    tofu: ["soyabean", "soya"],
  };
  for (const [food, words] of Object.entries(cases)) {
    for (const word of words) assert.ok(getFoodLimits(profile({ allergies: [word] })).blocked.has(food), `${word} must block ${food}`);
  }
  assert.ok(!getFoodLimits(profile({ avoidFoods: ["paneer"] })).blocked.has("curd"), "avoiding paneer is not a milk allergy");
  assert.ok(!getFoodLimits(profile({ avoidFoods: ["potato"] })).blocked.has("sweet potato"));
});

test("AI cannot hide an allergen behind a famous dish name or an unknown word", () => {
  const read = (name, ingredients, allergies, key = "menstrual", portion = "1 katori") =>
    readAiDishes(JSON.stringify({ dishes: [{ meal: "lunch", name, ingredients, portion, minutes: 30 }] }), phase(key), profile({ allergies }));
  for (const name of ["Chole bhature", "Methi khakhra", "Dal kachori", "Litti chokha", "Vegetable momos", "Moong semiya", "Chana mystery"]) {
    assert.deepEqual(read(name, ["chickpeas", "onion"], ["gluten"]), [], name);
  }
  for (const name of ["Rice phirni", "Mishti doi", "Shrikhand", "Besan barfi", "Chicken tandoori"]) {
    assert.deepEqual(read(name, ["chickpeas", "chicken"], ["milk"], "follicular"), [], name);
  }
  assert.deepEqual(read("Chana hummus", ["chickpeas"], ["sesame"]), []);
  assert.deepEqual(read("Ragi idli with coconut chutney", ["ragi", "rice", "coconut"], ["urad dal"], "luteal"), []);
  assert.deepEqual(read("Baked samosa with peas", ["whole wheat flour", "chickpeas"], ["potato"]), []);
  assert.equal(read("Chana curry with bajra roti", ["chickpeas", "bajra"], ["gluten"]).length, 1, "a millet roti has no wheat");
});

test("foods named in an AI dish are added to its ingredient list", () => {
  const answer = JSON.stringify({ dishes: [{ meal: "lunch", name: "Chana curry", ingredients: ["chickpeas"], portion: "1 katori and 2 rotis", minutes: 30 }] });
  assert.deepEqual(readAiDishes(answer, phase("menstrual"), profile())[0].ingredients, ["chickpeas", "whole wheat flour"]);
});

test("a food we do not know is checked by name and reported to the user", () => {
  const result = suggestMeals({ phase: phase("luteal"), profile: profile({ allergies: ["kiwi"] }), today: "2026-03-01" });
  assert.deepEqual(result.unknownFoods, ["kiwi"]);
  assert.equal(isSafe({ name: "Kiwi bowl", ingredients: ["banana"] }, { allergies: ["kiwi"] }), false);
});

test("if no safe dish fits the food group, a safe one from outside it is shown and says so", () => {
  const allSoFar = LIBRARY.filter((dish) => dish.meals.includes("snack")).flatMap((dish) => dish.ingredients)
    .filter((name) => FOODS[name].gives.includes("protein"));
  const result = suggestMeals({ phase: phase("follicular"), profile: profile({ avoidFoods: allSoFar }), today: "2026-03-01" });
  const snack = result.meals.find((meal) => meal.type === "snack").options[0];
  assert.match(snack.why, /not rich in protein/);
});

test("every AI dish passes the same checks, and unknown ingredients are refused", () => {
  const good = { meal: "lunch", name: "Chana palak", ingredients: ["chickpeas", "spinach"], portion: "1 katori", minutes: 30 };
  const answer = JSON.stringify({
    dishes: [
      good,
      { ...good, name: "Palak paneer", ingredients: ["spinach", "paneer"] },
      { ...good, name: "Chana with mystery masala", ingredients: ["chickpeas", "mystery masala"] },
      { ...good, name: "Butter chana", ingredients: ["chickpeas"] },
      { ...good, name: "Plain rice", ingredients: ["rice"] },
      { ...good, name: "Slow chana", minutes: 900 },
      { ...good, name: "<b>Chana</b>" },
      { ...good, meal: "brunch" },
      null,
    ],
  });
  assert.deepEqual(readAiDishes(answer, phase("menstrual"), profile({ diet: "vegan" })).map((dish) => dish.name), ["Chana palak"]);
  assert.deepEqual(readAiDishes("{}", phase("menstrual"), profile()), []);
});

test("every food choice offered on the page is known to the checks", async () => {
  const file = path.join(__dirname, "../../frontend/menobot/src/utils/options.js");
  const { ALLERGY_OPTIONS, AVOID_OPTIONS, DIET_OPTIONS } = await import(pathToFileURL(file));
  for (const { value } of [...ALLERGY_OPTIONS, ...AVOID_OPTIONS]) {
    assert.deepEqual(getFoodLimits(profile({ allergies: [value] })).unknown, [], value);
  }
  assert.deepEqual(DIET_OPTIONS.map((option) => option.value).sort(), Object.keys(DIETS).sort());
});

const realFetch = globalThis.fetch;
let app;
let sentToGroq = [];
test.before(async () => { app = await startTestApp(); });
test.after(() => app.stop());
test.afterEach(() => { globalThis.fetch = realFetch; delete process.env.GROQ_API_KEY; });

function fakeGroq(answer) {
  process.env.GROQ_API_KEY = "test-key";
  sentToGroq = [];
  globalThis.fetch = async (url, options) => {
    if (!String(url).includes("groq.com")) return realFetch(url, options);
    sentToGroq.push(options.body);
    return answer();
  };
}
const aiSays = (content) => () => Response.json({ choices: [{ message: { content } }] });

async function createReadyUser(name) {
  const user = await app.createUser(name);
  await user.call("POST", "/setup", {
    periods: [{ startDate: daysAgo(1), endDate: null }], typicalPeriodLength: 5, usualFlow: 3, diet: "veg", avoidFoods: ["mushroom"], allergies: ["peanut"],
  });
  return user;
}

test("without consent the library is used and nothing is sent", async () => {
  const user = await createReadyUser("ira");
  fakeGroq(aiSays("{}"));
  const { meals } = (await user.call("GET", "/meals")).body;
  assert.ok(meals.meals.every((meal) => meal.options.length > 1 && meal.options.every((dish) => dish.source === "library")));
  assert.equal(sentToGroq.length, 0);
});

test("with consent AI dishes come first, are asked once a day, and carry no personal data", async () => {
  const user = await createReadyUser("jhanvi");
  await user.call("PUT", "/ai-consent", { allowed: true });
  fakeGroq(aiSays(JSON.stringify({ dishes: [
    { meal: "lunch", name: "Chana palak with rice", ingredients: ["chickpeas", "spinach", "rice"], portion: "1 katori each", minutes: 35 },
    { meal: "lunch", name: "Mutton biryani", ingredients: ["mutton", "rice"], portion: "1 plate", minutes: 60 },
  ] })));
  const { meals } = (await user.call("GET", "/meals")).body;
  assert.deepEqual([meals.meals[1].options[0].name, meals.meals[1].options[0].source], ["Chana palak with rice", "ai"]);
  assert.ok(!namesOf(meals).includes("Mutton biryani"));
  assert.ok(meals.meals[0].options.length > 1, "meals without AI dishes use the library");
  assert.doesNotMatch(sentToGroq[0], /jhanvi|test\.example|peanut|mushroom|allerg(y|ies)[^"]*:/i);
  await user.call("GET", "/meals");
  assert.equal(sentToGroq.length, 1);

  // New food choices take effect at once, also for dishes that were already saved.
  await user.call("PUT", "/profile", { name: "J", typicalCycleLength: null, typicalPeriodLength: 5, usualFlow: 3, diet: "veg", avoidFoods: ["spinach"], allergies: [] });
  assert.ok(!namesOf((await user.call("GET", "/recommendations")).body.meals).includes("Chana palak with rice"));

  await user.call("PUT", "/ai-consent", { allowed: false });
  assert.ok(namesOf((await user.call("GET", "/meals")).body.meals).length > 4);
});

test("if Groq fails in any way, the library is shown", async () => {
  const user = await createReadyUser("komal");
  await user.call("PUT", "/ai-consent", { allowed: true });
  const { query } = require("../config/db");
  for (const answer of [aiSays("not json"), () => new Response("x", { status: 500 }), () => { throw new DOMException("late", "TimeoutError"); }]) {
    await query("DELETE FROM meal_ideas");
    fakeGroq(answer);
    const { status, body } = await user.call("GET", "/meals");
    assert.equal(status, 200);
    assert.ok(body.meals.meals.every((meal) => meal.options[0].source === "library"));
    assert.equal(sentToGroq.length, 1);
  }
  await user.call("GET", "/meals");
  assert.equal(sentToGroq.length, 1, "a failed request is not repeated on every page load");
});

test("AI ideas are tied to the day, phase and food choices", () => {
  const key = (changes, today = "2026-03-01") => getPlanKey(phase("luteal"), profile(changes), today);
  assert.notEqual(key({}), key({ allergies: ["milk"] }));
  assert.notEqual(key({}), key({}, "2026-03-02"));
});
