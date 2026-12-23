export const DIET_OPTIONS = [
  { value: 'veg', label: 'Vegetarian', description: 'Milk and curd, but no eggs, fish or meat' },
  { value: 'egg', label: 'Vegetarian with egg', description: 'Eggs, milk and curd, but no fish or meat' },
  { value: 'nonveg', label: 'Non-vegetarian', description: 'Everything, including fish and meat' },
  { value: 'vegan', label: 'Vegan', description: 'Only food from plants' },
]

// The same 1-5 scale everywhere. The words for "heavy" are the signs on the NHS heavy periods page.
export const FLOW_OPTIONS = [
  { value: 1, label: 'None', description: 'No bleeding' },
  { value: 2, label: 'Spotting', description: 'Only a few drops. A thin liner is enough' },
  { value: 3, label: 'Light', description: 'A little bleeding. A pad is not full after 4 hours or more' },
  { value: 4, label: 'Medium', description: 'Steady bleeding. You change a pad about every 3 to 4 hours' },
  { value: 5, label: 'Heavy', description: 'You change a pad every 1 to 2 hours, bleed through to clothes, or pass clots bigger than 2.5 cm' },
]

export const getFlowLabel = (value) => FLOW_OPTIONS[Math.round(value) - 1]?.label ?? 'Not logged'

export const ALLERGY_OPTIONS = [
  { value: 'milk', label: 'Milk' },
  { value: 'gluten', label: 'Wheat / gluten' },
  { value: 'peanut', label: 'Peanut' },
  { value: 'tree nuts', label: 'Other nuts' },
  { value: 'soy', label: 'Soya' },
  { value: 'sesame', label: 'Sesame (til)' },
  { value: 'mustard', label: 'Mustard' },
  { value: 'egg', label: 'Egg' },
  { value: 'fish', label: 'Fish' },
  { value: 'shellfish', label: 'Prawns / shellfish' },
]

export const AVOID_OPTIONS = [
  { value: 'onion', label: 'Onion' },
  { value: 'garlic', label: 'Garlic' },
  { value: 'potato', label: 'Potato' },
  { value: 'brinjal', label: 'Brinjal' },
  { value: 'mushroom', label: 'Mushroom' },
  { value: 'okra', label: 'Bhindi' },
  { value: 'bottle gourd', label: 'Lauki' },
  { value: 'soya chunks', label: 'Soya chunks' },
  { value: 'mutton', label: 'Mutton' },
  { value: 'fish', label: 'Fish' },
]
