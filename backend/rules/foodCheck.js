const { FOODS, SHARED_WORDS, DISH_WORDS, GROUP_WORDS, GROUP_FOODS, NEUTRAL_WORDS, DIETS } = require("../content/foods");

// "Moong-Dal  (Dhuli)" -> "moong dal dhuli", and plurals become singular.
const simplify = (text) =>
  String(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/(?<=\p{L}{2})s(?=\s|$)/gu, "");

// word -> foods. Longest words first, so "sweet potato" is not read as "potato", nor "moong phali" (peanut) as "moong".
const LOOKUP = new Map();
const addWord = (word, foods) => LOOKUP.set(simplify(word), [...new Set([...(LOOKUP.get(simplify(word)) || []), ...foods])]);
for (const [name, food] of Object.entries(FOODS)) [name, ...food.words].forEach((word) => addWord(word, [name]));
for (const [word, foods] of Object.entries(DISH_WORDS)) addWord(word, foods);
const WORDS = [...LOOKUP.keys()].sort((a, b) => b.length - a.length);
const SHARED = new Set(SHARED_WORDS.map(simplify));
const NEUTRAL = new Set(NEUTRAL_WORDS.map(simplify));

// Finds known food words in a text, and returns what is left. Whole words only: "nut" is not in "coconut".
function readFoods(text) {
  // Millet rotis have no wheat and millet khichdi no rice, so those words must not count.
  let rest = ` ${simplify(text).replace(/\b(bajra|jowar|ragi|nachni) (flour|roti|khichdi)\b/g, "$1")} `;
  const found = [];
  for (const word of WORDS) {
    while (rest.includes(` ${word} `)) {
      found.push({ foods: LOOKUP.get(word), isShared: SHARED.has(word) });
      rest = rest.replace(` ${word} `, " | ");
    }
  }
  return { found, rest: rest.split(/[\s|]+/).filter(Boolean) };
}

const sharesAllergen = (a, b) => FOODS[a].has.some((item) => FOODS[b].has.includes(item));
const ALL = Object.keys(FOODS);

// What one choice such as "milk", "gluten free" or "pyaz" blocks.
function foodsForChoice(choice, isAllergy) {
  const padded = ` ${simplify(choice)} `;
  const blocked = new Set(readFoods(choice).found.flatMap((item) => item.foods));

  for (const [group, words] of Object.entries(GROUP_WORDS)) {
    if (words.some((word) => padded.includes(` ${simplify(word)} `))) {
      ALL.filter((name) => FOODS[name].has.includes(group)).forEach((name) => blocked.add(name));
    }
  }
  for (const [word, foods] of Object.entries(GROUP_FOODS)) if (padded.includes(` ${word} `)) foods.forEach((name) => blocked.add(name));

  // An allergy to one food also blocks foods with the same allergen: paneer -> all milk, chana -> besan.
  if (isAllergy) for (const name of [...blocked]) ALL.filter((other) => sharesAllergen(name, other)).forEach((other) => blocked.add(other));
  return blocked;
}

// Diet + avoided foods + allergies -> the foods this person can and cannot be shown.
function getFoodLimits({ diet, avoidFoods = [], allergies = [] }) {
  const choices = [...avoidFoods.map((text) => [text, false]), ...allergies.map((text) => [text, true])]
    .map(([text, isAllergy]) => ({ text, foods: foodsForChoice(text, isAllergy) }));
  const blocked = new Set(choices.flatMap((choice) => [...choice.foods]));
  for (const name of ALL) if (!DIETS[diet].includes(FOODS[name].from)) blocked.add(name);

  return {
    blocked,
    allowed: ALL.filter((name) => !blocked.has(name)),
    // Words we do not know can only be compared with the dish text, so the user is told about them.
    unknown: choices.filter((choice) => choice.foods.size === 0).map((choice) => choice.text),
  };
}

// True only when every ingredient is known and allowed, and the name and portion mention nothing blocked.
function isSafeDish(dish, limits) {
  if (!dish.ingredients.length || !dish.ingredients.every((name) => Object.hasOwn(FOODS, name) && !limits.blocked.has(name))) return false;

  const text = `${dish.name} ${dish.portion}`;
  const padded = ` ${simplify(text)} `;
  if (limits.unknown.some((word) => padded.includes(` ${simplify(word)} `))) return false;

  return readFoods(text).found.every(
    ({ foods, isShared }) =>
      !foods.some((name) => limits.blocked.has(name)) || (isShared && foods.some((name) => dish.ingredients.includes(name)))
  );
}

// Foods named in the dish but missing from its ingredient list, such as wheat flour for "2 rotis".
const findMissingFoods = ({ name, portion, ingredients }) => [
  ...new Set(
    readFoods(`${name} ${portion}`).found.filter((item) => !item.isShared).flatMap((item) => item.foods).filter((food) => !ingredients.includes(food))
  ),
];

// Words that are neither a food we know nor harmless. For example "momoz" could hide wheat.
const findUnknownWords = (text) => readFoods(text).rest.filter((word) => !/^\d+$/.test(word) && !NEUTRAL.has(word));

module.exports = { getFoodLimits, isSafeDish, findMissingFoods, findUnknownWords };
