const express = require('express');
const db = require('../db');
const { DAYS_OF_WEEK, MEAL_TYPES, PROTEIN_TAGS, currentWeekStart } = require('../constants');

const router = express.Router();

const MEAL_TYPE_ORDER = MEAL_TYPES.reduce((acc, type, i) => ({ ...acc, [type]: i }), {});
const DAY_ORDER = DAYS_OF_WEEK.reduce((acc, day, i) => ({ ...acc, [day]: i }), {});

function validateEntry(body, { partial = false } = {}) {
  const errors = [];
  const required = ['week_start', 'day_of_week', 'meal_type', 'dish_name'];
  for (const field of required) {
    if (!partial && (body[field] === undefined || body[field] === null || body[field] === '')) {
      errors.push(`${field} is required`);
    }
  }
  if (body.day_of_week !== undefined && !DAYS_OF_WEEK.includes(body.day_of_week)) {
    errors.push(`day_of_week must be one of: ${DAYS_OF_WEEK.join(', ')}`);
  }
  if (body.meal_type !== undefined && !MEAL_TYPES.includes(body.meal_type)) {
    errors.push(`meal_type must be one of: ${MEAL_TYPES.join(', ')}`);
  }
  if (body.protein_tag !== undefined && body.protein_tag !== null && body.protein_tag !== '' && !PROTEIN_TAGS.includes(body.protein_tag)) {
    errors.push(`protein_tag must be one of: ${PROTEIN_TAGS.join(', ')}`);
  }
  return errors;
}

router.get('/', (req, res) => {
  const weekStart = req.query.week_start || currentWeekStart();
  const rows = db.prepare('SELECT * FROM meal_entries WHERE week_start = ?').all(weekStart);
  rows.sort((a, b) => {
    const dayDiff = DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week];
    if (dayDiff !== 0) return dayDiff;
    return MEAL_TYPE_ORDER[a.meal_type] - MEAL_TYPE_ORDER[b.meal_type];
  });
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM meal_entries WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

router.post('/', (req, res) => {
  const errors = validateEntry(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join('; ') });

  const { week_start, day_of_week, meal_type, dish_name, description = null, protein_tag = null, youtube_url = null } = req.body;
  const result = db.prepare(`
    INSERT INTO meal_entries (week_start, day_of_week, meal_type, dish_name, description, protein_tag, youtube_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(week_start, day_of_week, meal_type, dish_name, description, protein_tag, youtube_url);

  const row = db.prepare('SELECT * FROM meal_entries WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(row);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM meal_entries WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const errors = validateEntry(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ error: errors.join('; ') });

  const merged = {
    week_start: req.body.week_start ?? existing.week_start,
    day_of_week: req.body.day_of_week ?? existing.day_of_week,
    meal_type: req.body.meal_type ?? existing.meal_type,
    dish_name: req.body.dish_name ?? existing.dish_name,
    description: req.body.description ?? existing.description,
    protein_tag: req.body.protein_tag ?? existing.protein_tag,
    youtube_url: req.body.youtube_url ?? existing.youtube_url,
  };

  db.prepare(`
    UPDATE meal_entries
    SET week_start = ?, day_of_week = ?, meal_type = ?, dish_name = ?, description = ?, protein_tag = ?, youtube_url = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(merged.week_start, merged.day_of_week, merged.meal_type, merged.dish_name, merged.description, merged.protein_tag, merged.youtube_url, req.params.id);

  const row = db.prepare('SELECT * FROM meal_entries WHERE id = ?').get(req.params.id);
  res.json(row);
});

router.patch('/:id/toggle', (req, res) => {
  const existing = db.prepare('SELECT * FROM meal_entries WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.prepare(`
    UPDATE meal_entries SET is_done = ?, updated_at = datetime('now') WHERE id = ?
  `).run(existing.is_done ? 0 : 1, req.params.id);

  const row = db.prepare('SELECT * FROM meal_entries WHERE id = ?').get(req.params.id);
  res.json(row);
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM meal_entries WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

module.exports = router;
