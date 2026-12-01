// The app's library: gyms, dining halls, exercises, meals and groceries.
// Macros and prices are estimates for planning, not lab values. Check WSU's Nutrislice menu for exact dining numbers.

export const GYMS = {
  urec: {
    name: 'UREC',
    long: 'Student Recreation Center',
    equipment: ['barbell', 'pullup', 'dumbbell', 'cable', 'machine', 'cardio', 'bodyweight'],
  },
  chinook: {
    name: 'Chinook',
    long: 'Chinook Student Center fitness area',
    equipment: ['dumbbell', 'cable', 'machine', 'cardio', 'bodyweight'],
  },
  apartment: {
    name: 'Apartment gym',
    long: 'Dumbbells, a bench and cardio machines',
    equipment: ['dumbbell', 'cardio', 'bodyweight'],
  },
};

export const DINING_HALLS = {
  southside: 'Southside Café',
  northside: 'Northside Café',
  hillside: 'Hillside Café',
};

export const GOALS = {
  lose: { name: 'Lose fat', short: 'Cut' },
  build: { name: 'Build muscle', short: 'Build' },
  perform: { name: 'Get stronger and stay fit', short: 'Perform' },
};

export const DIETS = {
  vegetarian: { name: 'Vegetarian', excludes: ['meat', 'fish'] },
  vegan: { name: 'Vegan', excludes: ['meat', 'fish', 'dairy', 'egg'] },
  dairyfree: { name: 'Dairy-free', excludes: ['dairy'] },
  glutenfree: { name: 'Gluten-free', excludes: ['gluten'] },
  nutfree: { name: 'Nut-free', excludes: ['nuts'] },
};

export const PATTERN_NAMES = {
  squat: 'Squat', hinge: 'Hinge', lunge: 'Single leg', quad: 'Quads', ham: 'Hamstrings', calf: 'Calves',
  hpush: 'Chest press', incline: 'Upper chest', vpush: 'Overhead press', lateral: 'Side delts',
  hpull: 'Row', vpull: 'Vertical pull', reardelt: 'Rear delts', bi: 'Biceps', tri: 'Triceps',
  core: 'Core', cardio: 'Cardio',
};

// Order within a pattern is preference: the planner takes the first one the gym can do.
export const EXERCISES = [
  { id: 'bb-squat', name: 'Barbell back squat', pattern: 'squat', equip: 'barbell' },
  { id: 'leg-press', name: 'Leg press', pattern: 'squat', equip: 'machine' },
  { id: 'goblet-squat', name: 'Goblet squat', pattern: 'squat', equip: 'dumbbell' },
  { id: 'smith-squat', name: 'Hack squat machine', pattern: 'squat', equip: 'machine' },
  { id: 'tempo-squat', name: 'Tempo bodyweight squat', pattern: 'squat', equip: 'bodyweight' },

  { id: 'bb-rdl', name: 'Barbell Romanian deadlift', pattern: 'hinge', equip: 'barbell' },
  { id: 'db-rdl', name: 'Dumbbell Romanian deadlift', pattern: 'hinge', equip: 'dumbbell' },
  { id: 'hip-thrust', name: 'Barbell hip thrust', pattern: 'hinge', equip: 'barbell' },
  { id: 'cable-pullthrough', name: 'Cable pull-through', pattern: 'hinge', equip: 'cable' },
  { id: 'sl-hinge', name: 'Single-leg hip hinge', pattern: 'hinge', equip: 'bodyweight' },

  { id: 'bulgarian', name: 'Bulgarian split squat', pattern: 'lunge', equip: 'dumbbell' },
  { id: 'walking-lunge', name: 'Dumbbell walking lunge', pattern: 'lunge', equip: 'dumbbell' },
  { id: 'step-up', name: 'Dumbbell step-up', pattern: 'lunge', equip: 'dumbbell' },
  { id: 'reverse-lunge', name: 'Reverse lunge', pattern: 'lunge', equip: 'bodyweight' },

  { id: 'leg-ext', name: 'Leg extension', pattern: 'quad', equip: 'machine' },
  { id: 'heel-goblet', name: 'Heels-raised goblet squat', pattern: 'quad', equip: 'dumbbell' },
  { id: 'wall-sit', name: 'Wall sit', pattern: 'quad', equip: 'bodyweight' },

  { id: 'lying-curl', name: 'Lying leg curl', pattern: 'ham', equip: 'machine' },
  { id: 'seated-curl', name: 'Seated leg curl', pattern: 'ham', equip: 'machine' },
  { id: 'slider-curl', name: 'Sliding hamstring curl', pattern: 'ham', equip: 'bodyweight' },

  { id: 'calf-machine', name: 'Standing calf raise', pattern: 'calf', equip: 'machine' },
  { id: 'db-calf', name: 'Dumbbell calf raise', pattern: 'calf', equip: 'dumbbell' },
  { id: 'sl-calf', name: 'Single-leg calf raise', pattern: 'calf', equip: 'bodyweight' },

  { id: 'bb-bench', name: 'Barbell bench press', pattern: 'hpush', equip: 'barbell' },
  { id: 'db-bench', name: 'Dumbbell bench press', pattern: 'hpush', equip: 'dumbbell' },
  { id: 'chest-press', name: 'Machine chest press', pattern: 'hpush', equip: 'machine' },
  { id: 'push-up', name: 'Push-up', pattern: 'hpush', equip: 'bodyweight' },

  { id: 'incline-db', name: 'Incline dumbbell press', pattern: 'incline', equip: 'dumbbell' },
  { id: 'incline-bb', name: 'Incline barbell press', pattern: 'incline', equip: 'barbell' },
  { id: 'cable-fly', name: 'Low-to-high cable fly', pattern: 'incline', equip: 'cable' },
  { id: 'feet-up-pushup', name: 'Feet-elevated push-up', pattern: 'incline', equip: 'bodyweight' },

  { id: 'ohp', name: 'Standing overhead press', pattern: 'vpush', equip: 'barbell' },
  { id: 'db-shoulder', name: 'Seated dumbbell shoulder press', pattern: 'vpush', equip: 'dumbbell' },
  { id: 'machine-shoulder', name: 'Machine shoulder press', pattern: 'vpush', equip: 'machine' },
  { id: 'pike-pushup', name: 'Pike push-up', pattern: 'vpush', equip: 'bodyweight' },

  { id: 'db-lateral', name: 'Dumbbell lateral raise', pattern: 'lateral', equip: 'dumbbell' },
  { id: 'cable-lateral', name: 'Cable lateral raise', pattern: 'lateral', equip: 'cable' },
  { id: 'machine-lateral', name: 'Machine lateral raise', pattern: 'lateral', equip: 'machine' },

  { id: 'bb-row', name: 'Barbell row', pattern: 'hpull', equip: 'barbell' },
  { id: 'cable-row', name: 'Seated cable row', pattern: 'hpull', equip: 'cable' },
  { id: 'db-row', name: 'One-arm dumbbell row', pattern: 'hpull', equip: 'dumbbell' },
  { id: 'chest-row', name: 'Chest-supported machine row', pattern: 'hpull', equip: 'machine' },

  { id: 'pull-up', name: 'Pull-up (assisted if needed)', pattern: 'vpull', equip: 'pullup' },
  { id: 'lat-pulldown', name: 'Lat pulldown', pattern: 'vpull', equip: 'cable' },
  { id: 'db-pullover', name: 'Dumbbell pullover', pattern: 'vpull', equip: 'dumbbell' },

  { id: 'face-pull', name: 'Cable face pull', pattern: 'reardelt', equip: 'cable' },
  { id: 'reverse-fly', name: 'Reverse dumbbell fly', pattern: 'reardelt', equip: 'dumbbell' },
  { id: 'rear-pec-deck', name: 'Reverse pec deck', pattern: 'reardelt', equip: 'machine' },

  { id: 'db-curl', name: 'Dumbbell curl', pattern: 'bi', equip: 'dumbbell' },
  { id: 'cable-curl', name: 'Cable curl', pattern: 'bi', equip: 'cable' },
  { id: 'hammer-curl', name: 'Hammer curl', pattern: 'bi', equip: 'dumbbell' },
  { id: 'ez-curl', name: 'EZ-bar curl', pattern: 'bi', equip: 'barbell' },

  { id: 'pushdown', name: 'Cable triceps pushdown', pattern: 'tri', equip: 'cable' },
  { id: 'oh-extension', name: 'Overhead dumbbell extension', pattern: 'tri', equip: 'dumbbell' },
  { id: 'close-bench', name: 'Close-grip bench press', pattern: 'tri', equip: 'barbell' },
  { id: 'bench-dip', name: 'Bench dip', pattern: 'tri', equip: 'bodyweight' },

  { id: 'plank', name: 'Plank', pattern: 'core', equip: 'bodyweight' },
  { id: 'hanging-knee', name: 'Hanging knee raise', pattern: 'core', equip: 'pullup' },
  { id: 'cable-crunch', name: 'Cable crunch', pattern: 'core', equip: 'cable' },
  { id: 'dead-bug', name: 'Dead bug', pattern: 'core', equip: 'bodyweight' },
  { id: 'pallof', name: 'Pallof press', pattern: 'core', equip: 'cable' },

  { id: 'incline-walk', name: 'Incline treadmill walk', pattern: 'cardio', equip: 'cardio' },
  { id: 'bike-intervals', name: 'Bike intervals', pattern: 'cardio', equip: 'cardio' },
  { id: 'rower', name: 'Rowing machine, steady pace', pattern: 'cardio', equip: 'cardio' },
  { id: 'stairs', name: 'Stair climber', pattern: 'cardio', equip: 'cardio' },
  { id: 'campus-walk', name: 'Brisk walk across campus', pattern: 'cardio', equip: 'bodyweight' },
];

// Grocery items. `servings` is how many recipe servings one package gives. Prices are Pullman estimates.
export const GROCERIES = {
  oats: { name: 'Rolled oats, 42 oz', aisle: 'Pantry', store: 'Walmart', price: 4.48, servings: 30 },
  greekyog: { name: 'Plain Greek yogurt, 32 oz', aisle: 'Dairy', store: 'Walmart', price: 4.97, servings: 4 },
  banana: { name: 'Bananas, bunch of 6', aisle: 'Produce', store: 'Walmart', price: 1.62, servings: 6 },
  eggs: { name: 'Large eggs, 18 count', aisle: 'Dairy', store: 'Walmart', price: 4.2, servings: 6 },
  tortilla: { name: 'Flour tortillas, 10 count', aisle: 'Bakery', store: 'Walmart', price: 2.98, servings: 10 },
  cheese: { name: 'Shredded cheddar, 8 oz', aisle: 'Dairy', store: 'Walmart', price: 2.47, servings: 8 },
  salsa: { name: 'Salsa, 24 oz', aisle: 'Pantry', store: 'Walmart', price: 2.98, servings: 12 },
  bread: { name: 'Whole wheat bread', aisle: 'Bakery', store: 'Walmart', price: 2.38, servings: 10 },
  pb: { name: 'Peanut butter, 40 oz', aisle: 'Pantry', store: 'Walmart', price: 5.24, servings: 34 },
  milk: { name: 'Milk, 1 gallon', aisle: 'Dairy', store: 'Walmart', price: 3.48, servings: 16 },
  tofu: { name: 'Extra-firm tofu, 14 oz', aisle: 'Produce', store: 'Safeway', price: 2.49, servings: 3 },
  potatoes: { name: 'Russet potatoes, 5 lb', aisle: 'Produce', store: 'Walmart', price: 3.97, servings: 8 },
  spinach: { name: 'Baby spinach, 10 oz', aisle: 'Produce', store: 'Walmart', price: 2.98, servings: 4 },
  cottage: { name: 'Cottage cheese, 24 oz', aisle: 'Dairy', store: 'Walmart', price: 3.42, servings: 5 },
  granola: { name: 'Granola, 18 oz', aisle: 'Pantry', store: 'Walmart', price: 3.98, servings: 9 },
  berries: { name: 'Frozen mixed berries, 48 oz', aisle: 'Frozen', store: 'Walmart', price: 8.48, servings: 12 },
  chicken: { name: 'Chicken breast, about 3 lb', aisle: 'Meat', store: 'Walmart', price: 9.47, servings: 8 },
  rice: { name: 'Long-grain white rice, 5 lb', aisle: 'Pantry', store: 'Walmart', price: 4.12, servings: 40 },
  frozenveg: { name: 'Frozen mixed vegetables, 32 oz', aisle: 'Frozen', store: 'Walmart', price: 2.78, servings: 8 },
  turkeyslice: { name: 'Sliced deli turkey, 16 oz', aisle: 'Meat', store: 'Walmart', price: 4.98, servings: 5 },
  apple: { name: 'Apples, 3 lb bag', aisle: 'Produce', store: 'Walmart', price: 4.47, servings: 7 },
  beans: { name: 'Black beans, 15 oz can', aisle: 'Pantry', store: 'Walmart', price: 0.92, servings: 2 },
  tuna: { name: 'Canned tuna, 4 pack', aisle: 'Pantry', store: 'Walmart', price: 4.48, servings: 4 },
  pasta: { name: 'Pasta, 16 oz', aisle: 'Pantry', store: 'Walmart', price: 1.28, servings: 4 },
  chickpeas: { name: 'Chickpeas, 15 oz can', aisle: 'Pantry', store: 'Walmart', price: 0.92, servings: 2 },
  pita: { name: 'Pita bread, 6 count', aisle: 'Bakery', store: 'Rosauers', price: 3.29, servings: 3 },
  feta: { name: 'Crumbled feta, 6 oz', aisle: 'Dairy', store: 'Rosauers', price: 3.99, servings: 5 },
  saladkit: { name: 'Caesar salad kit', aisle: 'Produce', store: 'Safeway', price: 3.99, servings: 2 },
  groundturkey: { name: 'Ground turkey 93% lean, 1 lb', aisle: 'Meat', store: 'Walmart', price: 5.48, servings: 3 },
  marinara: { name: 'Marinara sauce, 24 oz', aisle: 'Pantry', store: 'Walmart', price: 2.24, servings: 4 },
  broccoli: { name: 'Frozen broccoli, 12 oz', aisle: 'Frozen', store: 'Walmart', price: 1.42, servings: 3 },
  groundbeef: { name: 'Ground beef 90% lean, 1 lb', aisle: 'Meat', store: 'Walmart', price: 6.47, servings: 3 },
  soysauce: { name: 'Soy sauce, 15 oz', aisle: 'Pantry', store: 'Walmart', price: 2.12, servings: 30 },
  salmon: { name: 'Frozen salmon fillets, 2 lb', aisle: 'Frozen', store: 'Walmart', price: 12.97, servings: 6 },
  lentils: { name: 'Dry lentils, 1 lb', aisle: 'Pantry', store: 'Walmart', price: 1.48, servings: 6 },
  coconut: { name: 'Coconut milk, 13.5 oz can', aisle: 'Pantry', store: 'Walmart', price: 1.98, servings: 3 },
  whey: { name: 'Whey protein, 2 lb', aisle: 'Pantry', store: 'Walmart', price: 24.97, servings: 30 },
  hummus: { name: 'Hummus, 10 oz', aisle: 'Deli', store: 'Walmart', price: 3.48, servings: 5 },
  carrots: { name: 'Baby carrots, 1 lb', aisle: 'Produce', store: 'Walmart', price: 1.24, servings: 4 },
  seeds: { name: 'Roasted sunflower seeds, 16 oz', aisle: 'Pantry', store: 'Walmart', price: 3.12, servings: 8 },
  raisins: { name: 'Raisins, 20 oz', aisle: 'Pantry', store: 'Walmart', price: 3.44, servings: 10 },
  stringcheese: { name: 'String cheese, 12 count', aisle: 'Dairy', store: 'Walmart', price: 4.98, servings: 12 },
  edamame: { name: 'Frozen shelled edamame, 12 oz', aisle: 'Frozen', store: 'Safeway', price: 2.99, servings: 3 },
  ricecakes: { name: 'Rice cakes, 14 count', aisle: 'Pantry', store: 'Walmart', price: 2.48, servings: 7 },
};

// carb: how carb-heavy the meal is, so heavy training days get more carbs and rest days fewer.
// has: what it contains, for diet filters.
const m = (id, where, slot, name, kcal, p, c, f, carb, has, extra = {}) =>
  ({ id, where, slot, name, kcal, p, c, f, carb, has, ...extra });

export const MEALS = [
  // Cooking at home (off campus)
  m('ob-oats', 'home', 'breakfast', 'Overnight oats with Greek yogurt and banana', 480, 30, 68, 9, 'high', ['dairy'], { ing: { oats: 1, greekyog: 0.5, banana: 1 } }),
  m('ob-burrito', 'home', 'breakfast', 'Egg and cheese breakfast burritos', 520, 32, 44, 23, 'mid', ['egg', 'dairy', 'gluten'], { ing: { eggs: 1, tortilla: 1, cheese: 1, salsa: 1 } }),
  m('ob-pbtoast', 'home', 'breakfast', 'Peanut butter banana toast and a glass of milk', 540, 24, 70, 19, 'high', ['gluten', 'nuts', 'dairy'], { ing: { bread: 1, pb: 1, banana: 1, milk: 1 } }),
  m('ob-tofu', 'home', 'breakfast', 'Tofu scramble with crispy potatoes and spinach', 430, 26, 40, 18, 'mid', [], { ing: { tofu: 1, potatoes: 1, spinach: 0.5 } }),
  m('ob-cottage', 'home', 'breakfast', 'Cottage cheese bowl with berries and granola', 420, 32, 48, 10, 'mid', ['dairy', 'gluten'], { ing: { cottage: 1, berries: 1, granola: 1 } }),
  m('ob-eggs', 'home', 'breakfast', 'Egg scramble with potatoes and spinach', 460, 28, 36, 22, 'mid', ['egg'], { ing: { eggs: 1, potatoes: 1, spinach: 0.5 } }),

  m('ol-chickenbowl', 'home', 'lunch', 'Meal-prep chicken rice bowls', 620, 48, 72, 14, 'high', ['meat'], { ing: { chicken: 1, rice: 1, frozenveg: 1, salsa: 1 } }),
  m('ol-wrap', 'home', 'lunch', 'Turkey and cheese wraps with an apple', 540, 36, 52, 20, 'mid', ['meat', 'dairy', 'gluten'], { ing: { turkeyslice: 1, tortilla: 2, cheese: 1, spinach: 0.25, apple: 1 } }),
  m('ol-beanbowl', 'home', 'lunch', 'Black bean and rice burrito bowl', 580, 24, 92, 12, 'high', [], { ing: { beans: 1, rice: 1, salsa: 1, frozenveg: 1 } }),
  m('ol-tunapasta', 'home', 'lunch', 'Tuna pasta salad', 560, 38, 64, 15, 'high', ['fish', 'gluten'], { ing: { tuna: 1, pasta: 1, frozenveg: 0.5 } }),
  m('ol-chickpea', 'home', 'lunch', 'Greek chickpea salad with pita', 520, 20, 64, 20, 'mid', ['dairy', 'gluten'], { ing: { chickpeas: 1, spinach: 0.5, feta: 1, pita: 1 } }),
  m('ol-caesar', 'home', 'lunch', 'Chicken Caesar salad', 480, 42, 18, 26, 'low', ['meat', 'dairy', 'gluten', 'egg'], { ing: { chicken: 1, saladkit: 1 } }),

  m('od-turkeypasta', 'home', 'dinner', 'Ground turkey pasta with marinara', 680, 46, 80, 16, 'high', ['meat', 'gluten'], { ing: { groundturkey: 1, pasta: 1, marinara: 1 } }),
  m('od-sheetpan', 'home', 'dinner', 'Sheet-pan chicken, potatoes and broccoli', 610, 50, 56, 18, 'mid', ['meat'], { ing: { chicken: 1, potatoes: 1, broccoli: 1 } }),
  m('od-stirfry', 'home', 'dinner', 'Beef and vegetable stir-fry with rice', 650, 40, 70, 20, 'high', ['meat', 'gluten'], { ing: { groundbeef: 1, frozenveg: 1, rice: 1, soysauce: 1 } }),
  m('od-salmon', 'home', 'dinner', 'Salmon with rice and broccoli', 600, 42, 58, 20, 'mid', ['fish'], { ing: { salmon: 1, rice: 1, broccoli: 1 } }),
  m('od-curry', 'home', 'dinner', 'Lentil and potato coconut curry', 560, 24, 86, 12, 'high', [], { ing: { lentils: 1, potatoes: 1, coconut: 1, spinach: 0.5 } }),
  m('od-friedrice', 'home', 'dinner', 'Tofu fried rice', 590, 28, 78, 18, 'high', ['gluten'], { ing: { tofu: 1, rice: 1, frozenveg: 1, soysauce: 1 } }),
  m('od-tacobowl', 'home', 'dinner', 'Turkey taco bowls over spinach', 520, 44, 26, 24, 'low', ['meat', 'dairy'], { ing: { groundturkey: 1, salsa: 1, spinach: 1, cheese: 1 } }),

  m('os-yogurt', 'home', 'snack', 'Greek yogurt with berries', 220, 20, 26, 3, 'mid', ['dairy'], { ing: { greekyog: 0.5, berries: 0.5 } }),
  m('os-applepb', 'home', 'snack', 'Apple and peanut butter', 280, 8, 30, 16, 'mid', ['nuts'], { ing: { apple: 1, pb: 1 } }),
  m('os-shake', 'home', 'snack', 'Protein shake with milk', 260, 32, 20, 5, 'mid', ['dairy'], { ing: { whey: 1, milk: 1 } }),
  m('os-hummus', 'home', 'snack', 'Hummus and baby carrots', 200, 6, 22, 10, 'low', [], { ing: { hummus: 1, carrots: 1 } }),
  m('os-trailmix', 'home', 'snack', 'Sunflower seed and raisin mix', 300, 9, 30, 17, 'mid', [], { ing: { seeds: 1, raisins: 1 } }),
  m('os-cheese', 'home', 'snack', 'String cheese and a banana', 190, 8, 28, 6, 'mid', ['dairy'], { ing: { stringcheese: 1, banana: 1 } }),
  m('os-edamame', 'home', 'snack', 'Steamed edamame', 190, 17, 13, 8, 'low', [], { ing: { edamame: 1 } }),
  m('os-ricecake', 'home', 'snack', 'Rice cakes with peanut butter and banana', 330, 9, 46, 13, 'high', ['nuts'], { ing: { ricecakes: 1, pb: 1, banana: 0.5 } }),

  // Dining halls (on campus). Typical items by station; daily menus vary.
  m('db-eggs', 'dining', 'breakfast', 'Scrambled eggs, turkey sausage and toast', 520, 34, 38, 24, 'mid', ['egg', 'meat', 'gluten'], { station: 'Breakfast line' }),
  m('db-oatmeal', 'dining', 'breakfast', 'Oatmeal with peanut butter, banana and milk', 560, 22, 80, 17, 'high', ['dairy', 'nuts'], { station: 'Hot cereal' }),
  m('db-parfait', 'dining', 'breakfast', 'Greek yogurt parfait with granola and fruit', 420, 24, 60, 9, 'high', ['dairy', 'gluten'], { station: 'Yogurt bar' }),
  m('db-omelet', 'dining', 'breakfast', 'Veggie egg-white omelet with hash browns', 430, 30, 40, 14, 'mid', ['egg'], { station: 'Omelet station' }),
  m('db-tofu', 'dining', 'breakfast', 'Tofu scramble with roasted potatoes', 450, 24, 46, 18, 'mid', [], { station: 'Breakfast line' }),

  m('dl-grill', 'dining', 'lunch', 'Grilled chicken breast, rice and steamed vegetables', 610, 50, 70, 12, 'high', ['meat'], { station: 'Grill' }),
  m('dl-sub', 'dining', 'lunch', 'Turkey sub on wheat with a side salad', 580, 36, 62, 18, 'mid', ['meat', 'gluten', 'dairy'], { station: 'Deli' }),
  m('dl-burrito', 'dining', 'lunch', 'Chicken burrito bowl with black beans and rice', 680, 44, 84, 18, 'high', ['meat', 'dairy'], { station: 'Mexican station' }),
  m('dl-beanburger', 'dining', 'lunch', 'Black bean burger with sweet potato fries', 640, 24, 88, 20, 'high', ['gluten'], { station: 'Grill' }),
  m('dl-saladbar', 'dining', 'lunch', 'Salad bar plate with chicken, eggs and chickpeas', 480, 42, 30, 20, 'low', ['meat', 'egg'], { station: 'Salad bar' }),
  m('dl-beanrice', 'dining', 'lunch', 'Black bean and rice bowl with roasted vegetables and guacamole', 590, 20, 90, 16, 'high', [], { station: 'Mexican station' }),
  m('dl-stirfry', 'dining', 'lunch', 'Tofu vegetable stir-fry with rice', 560, 24, 80, 14, 'high', ['gluten'], { station: 'Wok' }),

  m('dd-pasta', 'dining', 'dinner', 'Pasta with meat sauce and a side salad', 720, 38, 96, 20, 'high', ['meat', 'gluten'], { station: 'Pasta' }),
  m('dd-roast', 'dining', 'dinner', 'Roast chicken, mashed potatoes and green beans', 640, 48, 54, 22, 'mid', ['meat', 'dairy'], { station: 'Entrée line' }),
  m('dd-fish', 'dining', 'dinner', 'Fish of the day with rice pilaf and vegetables', 600, 40, 60, 20, 'mid', ['fish'], { station: 'Entrée line' }),
  m('dd-burger', 'dining', 'dinner', 'Turkey burger with a side salad', 620, 38, 48, 28, 'mid', ['meat', 'gluten'], { station: 'Grill' }),
  m('dd-chili', 'dining', 'dinner', 'Lentil chili with cornbread', 580, 26, 86, 14, 'high', ['gluten', 'dairy', 'egg'], { station: 'Soup' }),
  m('dd-quinoa', 'dining', 'dinner', 'Grilled chicken salad with quinoa', 520, 44, 38, 20, 'low', ['meat'], { station: 'Salad bar' }),
  m('dd-curry', 'dining', 'dinner', 'Vegetable curry with rice', 590, 18, 92, 16, 'high', [], { station: 'Global station' }),

  m('ds-chocmilk', 'dining', 'snack', 'Chocolate milk and a banana', 300, 10, 56, 5, 'high', ['dairy'], { station: 'Grab and go' }),
  m('ds-cheese', 'dining', 'snack', 'String cheese and an apple', 180, 7, 25, 6, 'mid', ['dairy'], { station: 'Grab and go' }),
  m('ds-yogurt', 'dining', 'snack', 'Greek yogurt cup', 150, 15, 18, 2, 'mid', ['dairy'], { station: 'Grab and go' }),
  m('ds-pbj', 'dining', 'snack', 'Peanut butter and jelly on wheat', 380, 13, 48, 16, 'high', ['nuts', 'gluten'], { station: 'Deli' }),
  m('ds-hummus', 'dining', 'snack', 'Hummus cup with pretzels', 260, 8, 36, 10, 'mid', ['gluten'], { station: 'Grab and go' }),
  m('ds-eggs', 'dining', 'snack', 'Two hard-boiled eggs and fruit', 230, 13, 20, 10, 'low', ['egg'], { station: 'Grab and go' }),
  m('ds-fruit', 'dining', 'snack', 'Fruit cup and a handful of roasted chickpeas', 210, 9, 34, 4, 'mid', [], { station: 'Grab and go' }),
];

export const SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'];
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const exerciseById = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
export const mealById = Object.fromEntries(MEALS.map((x) => [x.id, x]));
