const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'];

const PROTEIN_TAGS = ['vegetable', 'paneer', 'tofu', 'lentils', 'rice', 'fish', 'shrimp', 'chicken'];

function currentWeekStart() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  return monday.toISOString().slice(0, 10);
}

module.exports = { DAYS_OF_WEEK, MEAL_TYPES, PROTEIN_TAGS, currentWeekStart };
