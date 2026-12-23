const { FOODS, DIET_LABELS } = require("../content/foods");
const { PHASES, MEAL_TYPES, LIBRARY } = require("../content/meals");
const { getFoodLimits, isSafeDish, findMissingFoods, findUnknownWords } = require("./foodCheck");
const { daysBetween } = require("./dates");

const OPTIONS_PER_MEAL = 6;
// Not main ingredients. The note on the page tells people with allergies to check their oil.
const PANTRY = new Set(["water", "salt", "oil"]);

// The food that puts a dish in this group, or undefined.
const findSource = (dish, nutrient) => dish.ingredients.find((name) => FOODS[name].gives.includes(nutrient));

// One line, written by code from the food list, never by AI.
function explainDish(dish, phase) {
  const { nutrient, why } = PHASES[phase.key];
  const source = findSource(dish, nutrient);
  const start = `Day ${phase.cycleDay}, ${phase.label.toLowerCase()} phase`;
  if (!source) return `${start}: this fits your food limits, but it is not rich in ${nutrient}.`;
  const helper = nutrient === "iron" && ["lemon", "tomato", "guava", "amla"].find((name) => dish.ingredients.includes(name));
  return `${start}: ${why.charAt(0).toLowerCase() + why.slice(1)}, and this dish has ${nutrient} from ${source}.${helper ? ` The vitamin C in ${helper} helps your body take in iron.` : ""}`;
}

// phase -> food group -> dishes in that group that pass every food check.
// aiDishes are only extra candidates: they go through exactly the same checks as the library.
function suggestMeals({ phase, profile, today, aiDishes = [] }) {
  const { nutrient, why } = PHASES[phase.key];
  const limits = getFoodLimits(profile);
  const dayNumber = daysBetween("2000-01-01", today);
  const safe = [
    ...aiDishes.map((dish) => ({ ...dish, source: "ai" })),
    ...LIBRARY.map((dish) => ({ ...dish, source: "library" })),
  ].filter((dish) => isSafeDish(dish, limits));

  const usedFirst = new Set();
  const meals = MEAL_TYPES.map((type) => {
    const forMeal = safe.filter((dish) => dish.meals.includes(type));
    const inGroup = forMeal.filter((dish) => findSource(dish, nutrient));
    const candidates = inGroup.length ? inGroup : forMeal;

    // Start at a different library dish each day. AI dishes, already new each day, come first.
    const library = candidates.filter((dish) => dish.source === "library");
    const shift = library.length ? dayNumber % library.length : 0;
    let ordered = [...candidates.filter((dish) => dish.source === "ai"), ...library.slice(shift), ...library.slice(0, shift)];
    ordered = ordered.filter((dish, index) => ordered.findIndex((other) => other.name.toLowerCase() === dish.name.toLowerCase()) === index);

    // Lunch and dinner share dishes, so do not open with the same one.
    const first = ordered.findIndex((dish) => !usedFirst.has(dish.name));
    if (first > 0) ordered = [...ordered.slice(first), ...ordered.slice(0, first)];
    if (ordered[0]) usedFirst.add(ordered[0].name);

    return {
      type,
      options: ordered.slice(0, OPTIONS_PER_MEAL).map((dish) => ({
        name: dish.name,
        ingredients: dish.ingredients,
        portion: dish.portion,
        minutes: dish.minutes,
        source: dish.source,
        why: explainDish(dish, phase),
      })),
    };
  });

  // "Show another" should not offer tonight's dinner for lunch while there are other dishes.
  const [lunch, dinner] = ["lunch", "dinner"].map((type) => meals.find((meal) => meal.type === type));
  lunch.options.sort((a, b) => (a.name === dinner.options[0]?.name) - (b.name === dinner.options[0]?.name));

  return {
    nutrient,
    meals,
    unknownFoods: limits.unknown,
    reason: `${why}, so the ${phase.key} phase gets the ${nutrient} food group. Dishes were then checked against your ${DIET_LABELS[profile.diet]} diet${profile.avoidFoods.length ? `, foods you avoid (${profile.avoidFoods.join(", ")})` : ""}${profile.allergies.length ? ` and allergies (${profile.allergies.join(", ")})` : ""}.`,
    note: "General food ideas, not a medical diet. Only main ingredients are listed, so with an allergy also check oils, spice mixes and packet labels.",
  };
}

// AI ideas belong to one day, phase and set of food choices. If any of these change, new ideas are needed.
const getPlanKey = (phase, { diet, avoidFoods, allergies }, today) =>
  JSON.stringify([today, phase.key, diet, avoidFoods, allergies]);

const focusFoods = (allowed, nutrient) => allowed.filter((name) => FOODS[name].gives.includes(nutrient));

// Turns the AI's answer into dishes, and drops every dish that fails one check.
function readAiDishes(answer, phase, profile) {
  const limits = getFoodLimits(profile);
  const { nutrient } = PHASES[phase.key];
  const list = JSON.parse(answer.replace(/[\u2010-\u2015]/g, "-"))?.dishes; // the AI likes special hyphens
  if (!Array.isArray(list)) return [];

  const dishes = [];
  for (const item of list.slice(0, 20)) {
    if (!MEAL_TYPES.includes(item?.meal) || !Array.isArray(item.ingredients)) continue;
    const dish = {
      meals: [item.meal],
      name: String(item.name ?? "").trim(),
      ingredients: [...new Set(item.ingredients.map((name) => String(name).toLowerCase().trim()))].filter((name) => !PANTRY.has(name)),
      portion: String(item.portion ?? "").trim(),
      minutes: item.minutes,
    };
    const looksRight =
      /^[A-Za-z][A-Za-z ,()&'-]{2,69}$/.test(dish.name) &&
      /^[A-Za-z0-9 ,.()/&'-]{3,90}$/.test(dish.portion) &&
      Number.isInteger(dish.minutes) && dish.minutes >= 1 && dish.minutes <= 120 &&
      dish.ingredients.length >= 1 && dish.ingredients.length <= 10;
    if (!looksRight || findUnknownWords(`${dish.name} ${dish.portion}`).length) continue;
    // isSafeDish also refuses any ingredient that is not in foods.js.
    if (!isSafeDish(dish, limits) || !findSource(dish, nutrient)) continue;
    dishes.push({ ...dish, ingredients: [...dish.ingredients, ...findMissingFoods(dish)] });
  }
  return dishes;
}

module.exports = { suggestMeals, getPlanKey, focusFoods, readAiDishes };
