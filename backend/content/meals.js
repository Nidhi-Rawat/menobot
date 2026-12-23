// The nutrient for each phase comes from the project report.
const PHASES = {
  menstrual: { nutrient: "iron", why: "You lose some iron with menstrual blood" },
  follicular: { nutrient: "protein", why: "This phase focuses on protein" },
  ovulation: { nutrient: "antioxidants", why: "This phase focuses on colourful food with antioxidants" },
  luteal: { nutrient: "calcium and magnesium", why: "This phase focuses on calcium and magnesium" },
};

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];

// [when it is eaten, name, main ingredients from foods.js, rough portion, cooking time in minutes]
const main = ["lunch", "dinner"];
const LIBRARY = [
  // Breakfast
  [["breakfast"], "Moong dal chilla with mint chutney", ["moong dal", "onion", "coriander", "mint", "lemon"], "2 medium chillas and 2 spoons of chutney", 20],
  [["breakfast"], "Besan chilla with tomato", ["besan", "tomato", "onion", "coriander"], "2 medium chillas", 15],
  [["breakfast"], "Poha with peas and lemon", ["poha", "green peas", "onion", "curry leaves", "lemon"], "1 bowl (about 200 g)", 15],
  [["breakfast"], "Kanda poha with peanuts", ["poha", "peanuts", "onion", "curry leaves", "lemon"], "1 bowl (about 200 g)", 15],
  [["breakfast"], "Idli with sambar", ["rice", "urad dal", "toor dal", "carrot", "tomato"], "3 idlis and 1 katori sambar", 25],
  [["breakfast"], "Ragi dosa with coconut chutney", ["ragi", "rice", "urad dal", "coconut", "curry leaves"], "2 dosas and 2 spoons of chutney", 20],
  [["breakfast"], "Vegetable dalia", ["broken wheat", "carrot", "green peas", "tomato"], "1 bowl (about 250 g)", 25],
  [["breakfast"], "Vegetable upma", ["semolina", "carrot", "green peas", "curry leaves"], "1 bowl (about 200 g)", 20],
  [["breakfast"], "Methi thepla with curd", ["whole wheat flour", "methi leaves", "curd"], "2 theplas and 1 small katori curd", 25],
  [["breakfast"], "Palak paratha with curd", ["whole wheat flour", "spinach", "curd"], "2 small parathas and 1 small katori curd", 25],
  [["breakfast"], "Paneer bhurji with roti", ["paneer", "tomato", "onion", "whole wheat flour"], "1 katori bhurji and 2 rotis", 20],
  [["breakfast"], "Egg bhurji with roti", ["egg", "tomato", "onion", "whole wheat flour"], "2 eggs and 2 rotis", 15],
  [["breakfast"], "Masala omelette with tomato", ["egg", "tomato", "onion", "coriander"], "2 eggs", 10],
  [["breakfast"], "Papaya and pomegranate bowl with pumpkin seeds", ["papaya", "pomegranate", "pumpkin seeds"], "1 bowl (about 200 g)", 5],

  // Lunch and dinner
  [main, "Rajma chawal with tomato salad", ["kidney beans", "rice", "tomato", "onion"], "1 katori rajma and 1 katori rice", 45],
  [main, "Dal palak with rice", ["toor dal", "spinach", "tomato", "rice", "lemon"], "1 katori dal and 1 katori rice", 30],
  [main, "Chana masala with jowar bhakri", ["chickpeas", "tomato", "onion", "jowar"], "1 katori chana and 2 bhakris", 40],
  [main, "Moong dal khichdi with carrot and peas", ["moong dal", "rice", "carrot", "green peas"], "1 large bowl (about 300 g)", 30],
  [main, "Bajra khichdi with vegetables", ["bajra", "moong dal", "carrot", "green peas"], "1 large bowl (about 300 g)", 40],
  [main, "Soya chunk curry with roti", ["soya chunks", "tomato", "onion", "whole wheat flour"], "1 katori curry and 2 rotis", 30],
  [main, "Tofu bhurji with roti", ["tofu", "capsicum", "tomato", "whole wheat flour"], "1 katori bhurji and 2 rotis", 20],
  [main, "Lauki chana dal with rice", ["bottle gourd", "chickpeas", "tomato", "rice"], "1 katori dal and 1 katori rice", 35],
  [main, "Bhindi sabzi with dal and rice", ["okra", "toor dal", "rice", "tomato"], "1 katori sabzi, 1 katori dal, 1 katori rice", 35],
  [main, "Kaddu sabzi with bajra bhakri", ["pumpkin", "tomato", "bajra"], "1 katori sabzi and 2 bhakris", 30],
  [main, "Gajar matar sabzi with jowar bhakri", ["carrot", "green peas", "jowar"], "1 katori sabzi and 2 bhakris", 30],
  [main, "Drumstick leaf dal with rice", ["drumstick leaves", "toor dal", "rice"], "1 katori dal and 1 katori rice", 30],
  [main, "Palak paneer with roti", ["spinach", "paneer", "onion", "whole wheat flour"], "1 katori sabzi and 2 rotis", 30],
  [main, "Kadhi with rice", ["curd", "besan", "rice", "curry leaves"], "1 katori kadhi and 1 katori rice", 30],
  [main, "Capsicum paneer sabzi with roti", ["capsicum", "paneer", "tomato", "whole wheat flour"], "1 katori sabzi and 2 rotis", 25],
  [main, "Egg curry with rice", ["egg", "tomato", "onion", "rice"], "2 eggs with gravy and 1 katori rice", 30],
  [main, "Egg and spinach curry with roti", ["egg", "spinach", "tomato", "whole wheat flour"], "2 eggs with gravy and 2 rotis", 30],
  [main, "Chicken curry with rice", ["chicken", "tomato", "onion", "rice"], "1 katori curry (about 120 g chicken) and 1 katori rice", 40],
  [main, "Chicken and capsicum sabzi with roti", ["chicken", "capsicum", "onion", "whole wheat flour"], "1 katori sabzi and 2 rotis", 30],
  [main, "Fish curry with rice", ["fish", "tomato", "coconut", "rice"], "1 medium piece and 1 katori rice", 30],
  [main, "Small fish fry with dal and rice", ["small fish with bones", "toor dal", "rice", "lemon"], "3 to 4 small fish, 1 katori dal, 1 katori rice", 35],
  [main, "Mutton curry with roti", ["mutton", "tomato", "onion", "whole wheat flour"], "1 katori curry (about 100 g mutton) and 2 rotis", 60],

  // Snacks
  [["snack"], "Chana chaat", ["chickpeas", "tomato", "onion", "lemon", "coriander"], "1 katori", 10],
  [["snack"], "Moong sprout salad with lemon", ["moong sprouts", "tomato", "cucumber", "lemon"], "1 bowl (about 150 g)", 10],
  [["snack"], "Beetroot and sesame tikki", ["beetroot", "potato", "sesame seeds"], "2 small tikkis", 25],
  [["snack"], "Roasted makhana", ["makhana"], "1 bowl (about 25 g)", 8],
  [["snack"], "Roasted peanuts with jaggery", ["peanuts", "jaggery"], "1 small handful of peanuts and 1 small piece of jaggery", 5],
  [["snack"], "Guava with lemon and black salt", ["guava", "lemon"], "1 medium guava", 5],
  [["snack"], "Shakarkandi chaat", ["sweet potato", "lemon", "coriander"], "1 medium sweet potato", 25],
  [["snack"], "Til and jaggery laddoo", ["sesame seeds", "jaggery"], "1 to 2 small laddoos", 20],
  [["snack"], "Ragi porridge with banana", ["ragi", "banana", "jaggery"], "1 small bowl", 12],
  [["snack"], "Pumpkin seeds and dates", ["pumpkin seeds", "dates"], "2 spoons of seeds and 2 dates", 2],
  [["snack"], "Masala chaas", ["curd", "mint", "coriander"], "1 glass (200 ml)", 5],
  [["snack"], "Fruit bowl with curd", ["curd", "pomegranate", "papaya"], "1 bowl (about 200 g)", 5],
  [["snack"], "Boiled egg chaat", ["egg", "tomato", "onion", "lemon"], "2 eggs", 12],
].map(([meals, name, ingredients, portion, minutes]) => ({ meals, name, ingredients, portion, minutes }));

module.exports = { PHASES, MEAL_TYPES, LIBRARY };
