// Every ingredient a dish may use. Code, not AI, uses this list to check diet, avoided foods and allergies.
// from:  plant, dairy, honey, egg, fish or meat -> which diets may eat it
// has:   common allergens in it
// gives: nutrients it is a good source of -> which food group it fits
// words: other names for it
const food = (from, gives = [], has = [], words = []) => ({ from, gives, has, words });

const FOODS = {
  // Lentils, beans and soya
  "moong dal": food("plant", ["iron", "protein"], [], ["moong", "mung", "green gram", "dal", "lentil", "lentils"]),
  "masoor dal": food("plant", ["iron", "protein"], [], ["masoor", "red lentil", "dal", "lentil", "lentils"]),
  "toor dal": food("plant", ["iron", "protein"], [], ["toor", "arhar", "tuvar", "dal", "lentil", "lentils"]),
  "urad dal": food("plant", ["iron", "protein"], [], ["urad", "black gram", "dal", "lentil", "lentils"]),
  chickpeas: food("plant", ["iron", "protein"], ["chickpea"], ["chickpea", "chana", "chole", "kabuli chana", "kala chana"]),
  "kidney beans": food("plant", ["iron", "protein"], [], ["kidney bean", "rajma", "beans"]),
  "moong sprouts": food("plant", ["iron", "protein", "antioxidants"], [], ["sprouts", "sprout", "moong"]),
  besan: food("plant", ["iron", "protein"], ["chickpea"], ["gram flour", "chickpea flour"]),
  "soya chunks": food("plant", ["iron", "protein"], ["soy"], ["soya", "soy", "soybean", "nutrela", "meal maker"]),
  tofu: food("plant", ["iron", "protein", "calcium and magnesium"], ["soy"], ["soya", "soy", "soybean"]),
  "green peas": food("plant", ["protein"], [], ["pea", "peas", "matar"]),

  // Grains
  "whole wheat flour": food("plant", ["calcium and magnesium"], ["gluten"], ["wheat", "atta", "maida", "flour", "gehu", "gehun"]),
  "broken wheat": food("plant", ["calcium and magnesium"], ["gluten"], ["wheat"]),
  semolina: food("plant", [], ["gluten"], ["wheat", "suji", "sooji", "rava"]),
  oats: food("plant", ["calcium and magnesium"], ["gluten"], ["oat", "oatmeal"]),
  ragi: food("plant", ["calcium and magnesium", "iron"], [], ["finger millet", "nachni", "millet"]),
  bajra: food("plant", ["iron", "calcium and magnesium"], [], ["pearl millet", "millet"]),
  jowar: food("plant", ["calcium and magnesium"], [], ["sorghum", "millet"]),
  rice: food("plant", [], ["rice"], ["chawal"]),
  poha: food("plant", ["iron"], ["rice"], ["flattened rice"]),
  "puffed rice": food("plant", [], ["rice"], ["murmura"]),

  // Vegetables and herbs
  spinach: food("plant", ["iron", "calcium and magnesium", "antioxidants"], [], ["palak", "saag"]),
  "methi leaves": food("plant", ["iron", "calcium and magnesium"], [], ["methi", "fenugreek"]),
  "amaranth leaves": food("plant", ["iron", "calcium and magnesium"], [], ["amaranth", "chaulai"]),
  "drumstick leaves": food("plant", ["iron", "calcium and magnesium"], [], ["drumstick", "moringa", "sahjan"]),
  beetroot: food("plant", ["antioxidants"], [], ["beet", "chukandar"]),
  carrot: food("plant", ["antioxidants"], [], ["gajar", "carrots"]),
  tomato: food("plant", ["antioxidants"], [], ["tamatar", "tomatoes"]),
  capsicum: food("plant", ["antioxidants"], [], ["bell pepper", "shimla mirch"]),
  pumpkin: food("plant", ["antioxidants"], [], ["kaddu"]),
  "sweet potato": food("plant", ["antioxidants"], [], ["shakarkand", "shakarkandi"]),
  "red cabbage": food("plant", ["antioxidants"], [], ["cabbage", "patta gobhi"]),
  cauliflower: food("plant", [], [], ["gobi", "gobhi"]),
  okra: food("plant", ["calcium and magnesium"], [], ["bhindi", "ladyfinger", "lady finger"]),
  brinjal: food("plant", [], [], ["baingan", "eggplant", "aubergine"]),
  "bottle gourd": food("plant", [], [], ["lauki", "doodhi", "ghiya"]),
  mushroom: food("plant", [], [], ["mushrooms"]),
  "french beans": food("plant", [], [], ["green beans", "beans"]),
  cucumber: food("plant", [], [], ["kheera", "kakdi"]),
  potato: food("plant", [], [], ["aloo", "potatoes"]),
  onion: food("plant", [], [], ["pyaz", "pyaaz", "kanda", "onions"]),
  garlic: food("plant", [], [], ["lahsun", "lehsun"]),
  ginger: food("plant", [], [], ["adrak"]),
  "green chilli": food("plant", [], [], ["chilli", "chili", "mirchi"]),
  coriander: food("plant", [], [], ["dhania", "cilantro"]),
  mint: food("plant", [], [], ["pudina"]),
  turmeric: food("plant", [], [], ["haldi"]),
  "cumin seeds": food("plant", [], [], ["cumin", "jeera"]),
  cardamom: food("plant", [], [], ["elaichi"]),
  "curry leaves": food("plant", [], [], ["curry leaf", "kadi patta"]),

  // Fruit
  lemon: food("plant", ["antioxidants"], [], ["nimbu", "lime"]),
  amla: food("plant", ["antioxidants"], [], ["indian gooseberry"]),
  guava: food("plant", ["antioxidants"], [], ["amrud"]),
  papaya: food("plant", ["antioxidants"], [], ["papita"]),
  pomegranate: food("plant", ["antioxidants"], [], ["anar"]),
  orange: food("plant", ["antioxidants"], [], ["santra"]),
  apple: food("plant", [], [], ["seb"]),
  banana: food("plant", [], [], ["kela"]),
  dates: food("plant", [], [], ["khajur", "date"]),
  coconut: food("plant", [], [], ["nariyal"]),
  tamarind: food("plant", [], [], ["imli"]),
  jaggery: food("plant", [], [], ["gur", "gud"]),

  // Nuts and seeds
  peanuts: food("plant", ["protein", "calcium and magnesium"], ["peanut"], ["peanut", "groundnut", "moong phali", "moong fali", "moongfali", "mung phali", "mumfali", "moongphali", "mungfali"]),
  almonds: food("plant", ["calcium and magnesium"], ["tree nuts"], ["almond", "badam"]),
  cashews: food("plant", ["calcium and magnesium"], ["tree nuts"], ["cashew", "kaju"]),
  walnuts: food("plant", ["antioxidants"], ["tree nuts"], ["walnut", "akhrot"]),
  "sesame seeds": food("plant", ["iron", "calcium and magnesium"], ["sesame"], ["sesame", "til", "gingelly"]),
  "pumpkin seeds": food("plant", ["iron", "calcium and magnesium"], [], []),
  makhana: food("plant", ["calcium and magnesium"], [], ["fox nuts", "foxnuts", "lotus seeds"]),
  "mustard seeds": food("plant", [], ["mustard"], ["mustard", "sarson", "rai"]),

  // Dairy and honey
  milk: food("dairy", ["protein", "calcium and magnesium"], ["milk"], ["doodh", "dairy", "khoya", "mawa"]),
  curd: food("dairy", ["protein", "calcium and magnesium"], ["milk"], ["dahi", "yogurt", "yoghurt", "dairy"]),
  paneer: food("dairy", ["protein", "calcium and magnesium"], ["milk"], ["cottage cheese", "dairy"]),
  cheese: food("dairy", ["protein", "calcium and magnesium"], ["milk"], ["dairy"]),
  ghee: food("dairy", [], ["milk"], ["butter", "makhan", "cream", "malai", "dairy"]),
  honey: food("honey", [], [], ["shahad"]),

  // Eggs, fish and meat
  egg: food("egg", ["protein", "iron"], ["egg"], ["eggs", "anda"]),
  fish: food("fish", ["protein"], ["fish"], ["rohu", "pomfret", "surmai", "machli", "machhli", "macher", "machher", "meen", "salmon", "tuna", "sardines", "mackerel", "bangda", "anchovy", "seafood"]),
  "small fish with bones": food("fish", ["protein", "calcium and magnesium"], ["fish"], ["mola", "small fish", "sardine", "seafood"]),
  prawns: food("fish", ["protein"], ["shellfish"], ["prawn", "shrimp", "jhinga", "crab", "lobster", "kolambi", "chingri", "shellfish", "seafood"]),
  chicken: food("meat", ["protein"], [], ["murgh", "murg", "meat"]),
  mutton: food("meat", ["protein", "iron"], [], ["lamb", "goat", "gosht", "keema", "kheema", "liver", "meat", "red meat"]),
  "beef or pork": food("meat", ["protein", "iron"], [], ["beef", "pork", "ham", "bacon", "sausage", "salami", "pepperoni", "meat", "red meat"]),
};

// Words that name several foods. In a dish they mean the one that is listed as an ingredient.
const SHARED_WORDS = ["dal", "lentil", "lentils", "beans", "moong", "millet", "meat", "red meat", "soya", "soy", "soybean", "wheat"];

// Dish words and the foods they always contain. If one of those foods is not allowed, neither is the dish.
const WHEAT = ["whole wheat flour"];
const DISH_WORDS = {
  ...Object.fromEntries(
    ["roti", "chapati", "chapathi", "phulka", "rotli", "paratha", "parantha", "parotta", "naan", "kulcha", "puri", "poori", "bhatura", "bhature",
      "bread", "toast", "sandwich", "pav", "bun", "pasta", "noodles", "maggi", "seviyan", "semiya", "vermicelli", "roll", "wrap", "frankie", "pizza",
      "burger", "khakhra", "kachori", "baati", "bati", "litti", "dhokli", "mathri", "papdi", "momo", "biscuit", "pancake"].map((word) => [word, WHEAT])
  ),
  thepla: [...WHEAT, "methi leaves"],
  samosa: [...WHEAT, "potato"],
  dalia: ["broken wheat"], daliya: ["broken wheat"], lapsi: ["broken wheat"], upma: ["semolina"],
  idli: ["rice", "urad dal"], dosa: ["rice", "urad dal"], uttapam: ["rice", "urad dal"], vada: ["urad dal"],
  pulao: ["rice"], biryani: ["rice"], khichdi: ["rice"], pongal: ["rice"], bhel: ["puffed rice"], jhalmuri: ["puffed rice"], chivda: ["poha"],
  pakora: ["besan"], pakoda: ["besan"], dhokla: ["besan"], kadhi: ["besan", "curd"], sambar: ["toor dal"], sambhar: ["toor dal"],
  kheer: ["milk"], phirni: ["milk"], payasam: ["milk"], rabri: ["milk"], kulfi: ["milk"], rasmalai: ["milk"], rasgulla: ["milk"], barfi: ["milk"],
  chai: ["milk"], tea: ["milk"], coffee: ["milk"], shake: ["milk"], smoothie: ["milk"],
  raita: ["curd"], lassi: ["curd"], chaas: ["curd"], buttermilk: ["curd"], shrikhand: ["curd"], doi: ["curd"], tikka: ["curd"], tandoori: ["curd"],
  makhani: ["ghee"], korma: ["ghee"], halwa: ["ghee"], halva: ["ghee"],
  omelette: ["egg"], omelet: ["egg"], mayonnaise: ["egg"], mayo: ["egg"], hummus: ["sesame seeds"], tilgul: ["sesame seeds"],
};

// What a user may call a whole group. "gluten free", "no dairy" and "milk allergy" all contain one of these words.
const GROUP_WORDS = {
  milk: ["milk", "doodh", "dudh", "dairy", "lactose", "whey", "casein"],
  gluten: ["gluten", "wheat", "gehu", "gehun", "celiac", "coeliac"],
  peanut: ["peanut", "groundnut", "nut"],
  "tree nuts": ["nut", "dry fruit", "mewa"],
  soy: ["soy", "soya", "soybean", "soyabean", "soya bean"],
  sesame: ["sesame", "til", "seed"],
  mustard: ["mustard", "seed"],
  egg: ["egg", "anda", "ande"],
  fish: ["fish", "machli", "machhli", "seafood", "sea food"],
  shellfish: ["shellfish", "seafood", "sea food"],
};
const GROUP_FOODS = { seed: ["pumpkin seeds"] };

// Words in a dish name or portion that say nothing about an ingredient. An AI dish with any other unknown word is refused.
const NEUTRAL_WORDS = `
  a an and with of in on or the each about per for small medium large big thick thin fresh hot mini plain mixed mix simple homemade style
  katori katoris bowl bowls plate glass cup cups piece pieces spoon spoons tablespoon tbsp teaspoon tsp handful serving slice slices half g gm gms gram grams kg ml
  curry sabzi sabji subzi bhaji masala tadka tempered tempering fry fried stir roasted roast baked boiled steamed grilled sauteed cooked crushed ground
  chaat chat salad soup stew gravy rasam chutney bhurji scramble tikki cutlet patty cutlets chilla cheela chila cheelas chillas bhakri bhakris
  laddoo laddu ladoo laddoos porridge kanji usal sundal poriyal thoran koshimbir kachumber bharta mash saute dry spiced spicy sweet sour tangy
  leaf leaves seed seeds juice sticks cubes powder paste whole green red black white yellow kala masaledar vegetable vegetables veg veggie fruit
  punjabi south north indian gujarati bengali rajasthani maharashtrian andhra kerala goan home light quick energy ball balls bites snack side
  salt pepper hing ajwain garam served topped sprouted stuffed dhaba jhol
`.trim().split(/\s+/);

const DIETS = {
  vegan: ["plant"],
  veg: ["plant", "dairy", "honey"],
  egg: ["plant", "dairy", "honey", "egg"],
  nonveg: ["plant", "dairy", "honey", "egg", "fish", "meat"],
};

const DIET_LABELS = { vegan: "vegan", veg: "vegetarian", egg: "vegetarian with egg", nonveg: "non-vegetarian" };

module.exports = { FOODS, SHARED_WORDS, DISH_WORDS, GROUP_WORDS, GROUP_FOODS, NEUTRAL_WORDS, DIETS, DIET_LABELS };
