const { PHASES, MEALS } = require("../content/meals");

const MEALS_SHOWN = 4;

// phase + region + diet -> meals. Non-veg users see non-veg dishes first, then veg ones.
function suggestMeals(phaseKey, region, diet) {
  const { nutrient, why } = PHASES[phaseKey];
  const all = MEALS[phaseKey][region];
  const veg = all.filter(([type]) => type === "veg");
  const chosen = diet === "veg" ? veg : [...all.filter(([type]) => type === "nonveg"), ...veg];

  return {
    nutrient,
    region,
    diet,
    items: chosen.slice(0, MEALS_SHOWN).map(([type, name, benefit]) => ({ name, benefit, diet: type, tag: nutrient })),
    reason: `${why} Chosen for the ${phaseKey} phase, ${diet === "veg" ? "vegetarian" : "non-vegetarian"} food, region ${region}.`,
    note: "General food ideas, not a medical diet. Skip anything you are allergic to.",
  };
}

module.exports = suggestMeals;
