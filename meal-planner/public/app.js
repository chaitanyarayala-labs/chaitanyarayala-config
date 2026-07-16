const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'];
const PROTEIN_TAGS = ['vegetable', 'paneer', 'tofu', 'lentils', 'rice', 'fish', 'shrimp', 'chicken'];

const grid = document.getElementById('grid');
const weekPicker = document.getElementById('week-picker');
const prevWeekBtn = document.getElementById('prev-week');
const nextWeekBtn = document.getElementById('next-week');
const addMealBtn = document.getElementById('add-meal-btn');

const dialog = document.getElementById('meal-dialog');
const mealForm = document.getElementById('meal-form');
const dialogTitle = document.getElementById('dialog-title');
const cancelBtn = document.getElementById('cancel-btn');

const fieldId = document.getElementById('meal-id');
const fieldDay = document.getElementById('field-day');
const fieldMealType = document.getElementById('field-meal-type');
const fieldDishName = document.getElementById('field-dish-name');
const fieldDescription = document.getElementById('field-description');
const fieldProtein = document.getElementById('field-protein');
const fieldYoutube = document.getElementById('field-youtube');

let currentWeekStart = mondayOf(new Date());

function mondayOf(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toIsoDate(d);
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function shiftWeek(isoDate, days) {
  const d = new Date(isoDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

function populateSelect(selectEl, values, { capitalize = false } = {}) {
  selectEl.innerHTML = '';
  for (const value of values) {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = capitalize ? value.charAt(0).toUpperCase() + value.slice(1) : value;
    selectEl.appendChild(opt);
  }
}

populateSelect(fieldDay, DAYS_OF_WEEK);
populateSelect(fieldMealType, MEAL_TYPES, { capitalize: true });
populateSelect(fieldProtein, ['', ...PROTEIN_TAGS], { capitalize: true });

async function fetchMeals(weekStart) {
  const res = await fetch(`/api/meals?week_start=${weekStart}`);
  if (!res.ok) throw new Error('Failed to load meals');
  return res.json();
}

function renderGrid(meals) {
  grid.innerHTML = '';
  const byDay = {};
  for (const day of DAYS_OF_WEEK) byDay[day] = [];
  for (const meal of meals) {
    if (byDay[meal.day_of_week]) byDay[meal.day_of_week].push(meal);
  }

  for (const day of DAYS_OF_WEEK) {
    const column = document.createElement('div');
    column.className = 'day-column';

    const heading = document.createElement('div');
    heading.className = 'day-heading';
    heading.textContent = day;
    column.appendChild(heading);

    for (const mealType of MEAL_TYPES) {
      const entry = byDay[day].find((m) => m.meal_type === mealType);
      column.appendChild(entry ? renderMealCard(entry) : renderEmptyCell(day, mealType));
    }

    grid.appendChild(column);
  }
}

function renderEmptyCell(day, mealType) {
  const cell = document.createElement('button');
  cell.className = 'empty-cell';
  cell.textContent = `+ ${mealType}`;
  cell.addEventListener('click', () => openDialog({ day_of_week: day, meal_type: mealType }));
  return cell;
}

function renderMealCard(meal) {
  const card = document.createElement('div');
  card.className = 'meal-card' + (meal.is_done ? ' done' : '');

  const typeLabel = document.createElement('div');
  typeLabel.className = 'meal-type-label';
  typeLabel.textContent = meal.meal_type;
  card.appendChild(typeLabel);

  const name = document.createElement('div');
  name.className = 'dish-name';
  name.textContent = meal.dish_name;
  card.appendChild(name);

  if (meal.protein_tag) {
    const pill = document.createElement('span');
    pill.className = 'protein-pill';
    pill.textContent = meal.protein_tag;
    card.appendChild(pill);
  }

  if (meal.description) {
    const desc = document.createElement('div');
    desc.className = 'description';
    desc.textContent = meal.description;
    card.appendChild(desc);
  }

  if (meal.youtube_url) {
    const link = document.createElement('a');
    link.className = 'recipe-link';
    link.href = meal.youtube_url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = '▶ Watch recipe';
    card.appendChild(link);
  }

  const footer = document.createElement('div');
  footer.className = 'card-footer';

  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = !!meal.is_done;
  checkbox.addEventListener('change', () => toggleMeal(meal.id));
  label.appendChild(checkbox);
  label.appendChild(document.createTextNode('Done'));
  footer.appendChild(label);

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const editBtn = document.createElement('button');
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => openDialog(meal));
  actions.appendChild(editBtn);

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => deleteMeal(meal.id));
  actions.appendChild(deleteBtn);

  footer.appendChild(actions);
  card.appendChild(footer);

  return card;
}

async function toggleMeal(id) {
  await fetch(`/api/meals/${id}/toggle`, { method: 'PATCH' });
  await loadWeek();
}

async function deleteMeal(id) {
  if (!confirm('Delete this meal?')) return;
  await fetch(`/api/meals/${id}`, { method: 'DELETE' });
  await loadWeek();
}

function openDialog(meal) {
  const isEdit = !!meal.id;
  dialogTitle.textContent = isEdit ? 'Edit meal' : 'Add meal';
  fieldId.value = meal.id || '';
  fieldDay.value = meal.day_of_week || DAYS_OF_WEEK[0];
  fieldMealType.value = meal.meal_type || MEAL_TYPES[0];
  fieldDishName.value = meal.dish_name || '';
  fieldDescription.value = meal.description || '';
  fieldProtein.value = meal.protein_tag || '';
  fieldYoutube.value = meal.youtube_url || '';
  dialog.showModal();
}

cancelBtn.addEventListener('click', () => dialog.close());
addMealBtn.addEventListener('click', () => openDialog({ day_of_week: DAYS_OF_WEEK[0], meal_type: MEAL_TYPES[0] }));

mealForm.addEventListener('submit', async (e) => {
  const payload = {
    week_start: currentWeekStart,
    day_of_week: fieldDay.value,
    meal_type: fieldMealType.value,
    dish_name: fieldDishName.value,
    description: fieldDescription.value,
    protein_tag: fieldProtein.value || null,
    youtube_url: fieldYoutube.value || null,
  };

  const id = fieldId.value;
  const url = id ? `/api/meals/${id}` : '/api/meals';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    e.preventDefault();
    alert(body.error || 'Failed to save meal');
    return;
  }

  await loadWeek();
});

prevWeekBtn.addEventListener('click', () => {
  currentWeekStart = shiftWeek(currentWeekStart, -7);
  weekPicker.value = currentWeekStart;
  loadWeek();
});

nextWeekBtn.addEventListener('click', () => {
  currentWeekStart = shiftWeek(currentWeekStart, 7);
  weekPicker.value = currentWeekStart;
  loadWeek();
});

weekPicker.addEventListener('change', () => {
  currentWeekStart = mondayOf(new Date(weekPicker.value + 'T00:00:00'));
  weekPicker.value = currentWeekStart;
  loadWeek();
});

async function loadWeek() {
  const meals = await fetchMeals(currentWeekStart);
  renderGrid(meals);
}

weekPicker.value = currentWeekStart;
loadWeek();
