const db = require('./db');
const { currentWeekStart } = require('./constants');

// Sample week inspired by The Doctor's Kitchen (Dr Rupy Aujla) - nutrition-forward,
// whole-food recipes. No pork or beef; only vegetables, paneer, tofu, pulses/lentils,
// rice, fish, shrimp, and chicken.
//
// TODO: replace each youtube_url below with a real Doctor's Kitchen video link for that dish.
// See https://www.youtube.com/@thedoctorskitchen for recipe videos to match against.
const WEEK = [
  ['Monday', 'breakfast', 'Turmeric-spiced scrambled tofu with spinach & tomato', 'Silken tofu scrambled with turmeric, cumin, spinach and tomato - a savory plant-based start to the day.', 'tofu', 'https://youtu.be/PLACEHOLDER-mon-breakfast'],
  ['Monday', 'lunch', 'Puy lentil & roasted vegetable salad with tahini dressing', 'Earthy puy lentils with roasted carrots, peppers and courgette, finished with a lemon-tahini dressing.', 'lentils', 'https://youtu.be/PLACEHOLDER-mon-lunch'],
  ['Monday', 'dinner', 'Baked salmon with garlic greens & brown rice', 'Oven-baked salmon fillet over garlicky sautéed greens with a side of brown rice.', 'fish', 'https://youtu.be/PLACEHOLDER-mon-dinner'],

  ['Tuesday', 'breakfast', 'Overnight oats with chia, berries & walnuts', 'Oats soaked overnight with chia seeds and milk, topped with mixed berries and crushed walnuts.', 'vegetable', 'https://youtu.be/PLACEHOLDER-tue-breakfast'],
  ['Tuesday', 'lunch', 'Chickpea & spinach curry with brown rice', 'A warming chickpea and spinach curry with ginger, garlic and gentle spices, served over brown rice.', 'lentils', 'https://youtu.be/PLACEHOLDER-tue-lunch'],
  ['Tuesday', 'dinner', 'Paneer tikka with grilled peppers & cumin rice', 'Marinated paneer skewers grilled with peppers and onions, served with cumin-spiced rice.', 'paneer', 'https://youtu.be/PLACEHOLDER-tue-dinner'],

  ['Wednesday', 'breakfast', 'Paneer & vegetable scramble with wholegrain toast', 'Crumbled paneer scrambled with peppers, onion and spinach, served on wholegrain toast.', 'paneer', 'https://youtu.be/PLACEHOLDER-wed-breakfast'],
  ['Wednesday', 'lunch', 'Thai-style shrimp & vegetable noodle soup', 'A light, aromatic broth with shrimp, rice noodles, pak choi and chilli.', 'shrimp', 'https://youtu.be/PLACEHOLDER-wed-lunch'],
  ['Wednesday', 'dinner', 'Chicken & lentil dahl with steamed greens', 'Shredded chicken folded through a spiced red lentil dahl, served with steamed seasonal greens.', 'chicken', 'https://youtu.be/PLACEHOLDER-wed-dinner'],

  ['Thursday', 'breakfast', 'Plant-based yogurt bowl with nuts, seeds & berries', 'Coconut or soy yogurt topped with mixed nuts, seeds and fresh berries for a fibre and protein boost.', 'vegetable', 'https://youtu.be/PLACEHOLDER-thu-breakfast'],
  ['Thursday', 'lunch', 'Grilled fish tacos with slaw (corn tortilla)', 'Grilled white fish in corn tortillas with a crunchy cabbage slaw and lime yogurt sauce.', 'fish', 'https://youtu.be/PLACEHOLDER-thu-lunch'],
  ['Thursday', 'dinner', 'Vegetable & tofu stir-fry with black rice', 'A colourful stir-fry of seasonal vegetables and firm tofu in a light ginger-soy sauce, over black rice.', 'tofu', 'https://youtu.be/PLACEHOLDER-thu-dinner'],

  ['Friday', 'breakfast', 'Turmeric tofu breakfast hash with mushrooms', 'Cubed tofu pan-fried with turmeric, mushrooms and sweet potato for a savory breakfast hash.', 'tofu', 'https://youtu.be/PLACEHOLDER-fri-breakfast'],
  ['Friday', 'lunch', 'Butter-bean & roasted vegetable soup with wholegrain bread', 'A hearty blended soup of butter beans and roasted root vegetables, served with wholegrain bread.', 'lentils', 'https://youtu.be/PLACEHOLDER-fri-lunch'],
  ['Friday', 'dinner', 'Baked shrimp & vegetable paella', 'A one-pan paella-style rice dish with shrimp, peas, peppers and saffron.', 'shrimp', 'https://youtu.be/PLACEHOLDER-fri-dinner'],

  ['Saturday', 'breakfast', 'Spiced lentil & vegetable breakfast bowl', 'A savory breakfast bowl of spiced lentils, sautéed greens and a soft-boiled egg or tofu.', 'lentils', 'https://youtu.be/PLACEHOLDER-sat-breakfast'],
  ['Saturday', 'lunch', 'Paneer & chickpea salad wrap', 'Grilled paneer and chickpeas tossed with salad greens and a yogurt-mint dressing in a wholegrain wrap.', 'paneer', 'https://youtu.be/PLACEHOLDER-sat-lunch'],
  ['Saturday', 'dinner', 'Herb-crusted baked fish with roasted root vegetables', 'White fish fillet baked with a herb crust, served with a medley of roasted root vegetables.', 'fish', 'https://youtu.be/PLACEHOLDER-sat-dinner'],

  ['Sunday', 'breakfast', 'Chickpea flour vegetable omelette (besan chilla)', 'A savory chickpea flour pancake studded with onion, tomato and coriander - naturally plant-based and protein-rich.', 'lentils', 'https://youtu.be/PLACEHOLDER-sun-breakfast'],
  ['Sunday', 'lunch', 'Leftover-friendly dal & rice bowl', 'A comforting bowl of spiced lentil dal over rice, designed to use up the week\'s leftover vegetables.', 'lentils', 'https://youtu.be/PLACEHOLDER-sun-lunch'],
  ['Sunday', 'dinner', 'Roast chicken thighs with cauliflower rice & greens', 'Oven-roasted chicken thighs served with herby cauliflower rice and steamed greens.', 'chicken', 'https://youtu.be/PLACEHOLDER-sun-dinner'],
];

function seed() {
  const weekStart = currentWeekStart();

  const deleteStmt = db.prepare('DELETE FROM meal_entries WHERE week_start = ?');
  const insertStmt = db.prepare(`
    INSERT INTO meal_entries (week_start, day_of_week, meal_type, dish_name, description, protein_tag, youtube_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const run = db.transaction(() => {
    deleteStmt.run(weekStart);
    for (const [day_of_week, meal_type, dish_name, description, protein_tag, youtube_url] of WEEK) {
      insertStmt.run(weekStart, day_of_week, meal_type, dish_name, description, protein_tag, youtube_url);
    }
  });

  run();
  console.log(`Seeded ${WEEK.length} meal entries for week starting ${weekStart}`);
}

seed();
