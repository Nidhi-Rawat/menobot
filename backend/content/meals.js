// The nutrient for each phase comes from the project report. Each row: [diet, name, why].
const REGIONS = ["india", "us", "europe"];
const DIETS = ["veg", "nonveg"];

const PHASES = {
  menstrual: { nutrient: "iron", why: "You lose some iron with menstrual blood, so this phase focuses on iron-rich food." },
  follicular: { nutrient: "protein", why: "This phase focuses on protein-rich food." },
  ovulation: { nutrient: "antioxidants", why: "This phase focuses on colourful fruit and vegetables with antioxidants." },
  luteal: { nutrient: "calcium and magnesium", why: "This phase focuses on food with calcium and magnesium." },
};

const MEALS = {
  menstrual: {
    india: [
      ["veg", "Palak dal with lemon and roti", "Spinach and lentils have iron; lemon's vitamin C helps you absorb it."],
      ["veg", "Rajma with rice and tomato salad", "Kidney beans have iron, and tomato adds vitamin C."],
      ["veg", "Chana and beetroot chaat", "Chickpeas add iron and protein."],
      ["nonveg", "Mutton curry with roti", "Red meat has iron that the body absorbs easily."],
      ["nonveg", "Egg and spinach bhurji", "Eggs and spinach both add some iron."],
    ],
    us: [
      ["veg", "Black bean chili with peppers", "Beans have iron, and peppers add vitamin C."],
      ["veg", "Lentil soup with spinach", "Lentils and spinach both have iron."],
      ["veg", "Fortified oatmeal with strawberries", "Fortified oats add iron; berries add vitamin C."],
      ["nonveg", "Lean beef and broccoli bowl", "Beef has easily absorbed iron; broccoli adds vitamin C."],
      ["nonveg", "Turkey and bean burrito bowl", "Turkey and beans both add iron."],
    ],
    europe: [
      ["veg", "Lentil and roasted pepper salad", "Lentils have iron, and peppers add vitamin C."],
      ["veg", "Chickpea and spinach stew", "Chickpeas and spinach both have iron."],
      ["veg", "White bean soup with kale", "Beans and kale both add iron."],
      ["nonveg", "Beef and vegetable stew", "Beef has easily absorbed iron."],
      ["nonveg", "Mussels in tomato sauce with bread", "Mussels are rich in iron, and tomato adds vitamin C."],
    ],
  },
  follicular: {
    india: [
      ["veg", "Paneer bhurji with roti", "Paneer is a good source of protein."],
      ["veg", "Moong dal chilla with curd", "Lentils and curd both add protein."],
      ["veg", "Soya chunk curry with rice", "Soya is high in protein."],
      ["nonveg", "Grilled chicken tikka with salad", "Chicken is a lean source of protein."],
      ["nonveg", "Fish curry with rice", "Fish is high in protein."],
    ],
    us: [
      ["veg", "Tofu and vegetable stir-fry", "Tofu is a good source of protein."],
      ["veg", "Greek yogurt with nuts and fruit", "Greek yogurt is high in protein."],
      ["veg", "Quinoa and black bean bowl", "Quinoa and beans both add protein."],
      ["nonveg", "Grilled chicken wrap", "Chicken is a lean source of protein."],
      ["nonveg", "Scrambled eggs on whole wheat toast", "Eggs are a good source of protein."],
    ],
    europe: [
      ["veg", "Cottage cheese and tomato on rye", "Cottage cheese is high in protein."],
      ["veg", "Chickpea and feta salad", "Chickpeas and feta both add protein."],
      ["veg", "Green pea and mint soup with yogurt", "Peas and yogurt both add protein."],
      ["nonveg", "Baked salmon with potatoes", "Salmon is high in protein."],
      ["nonveg", "Chicken and vegetable tray bake", "Chicken is a lean source of protein."],
    ],
  },
  ovulation: {
    india: [
      ["veg", "Mixed vegetable sabzi with roti", "Colourful vegetables contain a mix of antioxidants."],
      ["veg", "Guava, papaya and pomegranate bowl", "These fruits contain vitamin C, an antioxidant."],
      ["veg", "Carrot and tomato soup", "Carrots and tomatoes contain carotenoids, a type of antioxidant."],
      ["nonveg", "Chicken stir-fry with capsicum", "Capsicum adds vitamin C, an antioxidant."],
      ["nonveg", "Fish with tomato and coriander", "Tomato contains lycopene, an antioxidant."],
    ],
    us: [
      ["veg", "Berry and spinach smoothie", "Berries contain antioxidants called polyphenols."],
      ["veg", "Rainbow salad with walnuts", "Different colours bring different antioxidants."],
      ["veg", "Roasted sweet potato and kale bowl", "Sweet potato contains beta-carotene, an antioxidant."],
      ["nonveg", "Salmon with roasted peppers", "Peppers add vitamin C, an antioxidant."],
      ["nonveg", "Chicken salad with blueberries", "Blueberries contain antioxidants called polyphenols."],
    ],
    europe: [
      ["veg", "Ratatouille with whole grain bread", "Tomato, pepper and aubergine contain antioxidants."],
      ["veg", "Red cabbage and apple salad", "Red cabbage contains antioxidants called anthocyanins."],
      ["veg", "Muesli with mixed berries", "Berries contain antioxidants called polyphenols."],
      ["nonveg", "Grilled fish with tomato salad", "Tomato contains lycopene, an antioxidant."],
      ["nonveg", "Chicken with roasted vegetables", "Colourful vegetables contain a mix of antioxidants."],
    ],
  },
  luteal: {
    india: [
      ["veg", "Ragi dosa with sesame chutney", "Ragi and sesame both have calcium and magnesium."],
      ["veg", "Curd rice with pumpkin seeds", "Curd has calcium, and pumpkin seeds have magnesium."],
      ["veg", "Palak paneer with roti", "Paneer has calcium, and spinach has magnesium."],
      ["nonveg", "Small fish fry with dal and rice", "Small fish eaten with bones have calcium; dal has magnesium."],
      ["nonveg", "Chicken with palak and curd", "Curd has calcium, and spinach has magnesium."],
    ],
    us: [
      ["veg", "Yogurt with almonds and banana", "Yogurt has calcium, and almonds have magnesium."],
      ["veg", "Black bean and cheese quesadilla", "Cheese has calcium, and black beans have magnesium."],
      ["veg", "Tofu and leafy greens bowl", "Calcium-set tofu has calcium, and greens have magnesium."],
      ["nonveg", "Canned salmon salad with greens", "Canned salmon with bones has calcium; greens have magnesium."],
      ["nonveg", "Turkey and Swiss sandwich on whole wheat", "Swiss cheese has calcium, and whole wheat has magnesium."],
    ],
    europe: [
      ["veg", "Wholegrain pasta with spinach and ricotta", "Ricotta has calcium, and spinach has magnesium."],
      ["veg", "Porridge with milk and pumpkin seeds", "Milk has calcium, and oats and seeds have magnesium."],
      ["veg", "Bean and cheese bake", "Cheese has calcium, and beans have magnesium."],
      ["nonveg", "Sardines on wholegrain toast", "Sardines with bones have calcium; whole grains have magnesium."],
      ["nonveg", "Chicken and yogurt flatbread with greens", "Yogurt has calcium, and greens have magnesium."],
    ],
  },
};

module.exports = { REGIONS, DIETS, PHASES, MEALS };
