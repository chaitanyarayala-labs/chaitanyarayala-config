const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, '..', 'data', 'mealplanner.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS meal_entries (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start    TEXT NOT NULL,
    day_of_week   TEXT NOT NULL,
    meal_type     TEXT NOT NULL,
    dish_name     TEXT NOT NULL,
    description   TEXT,
    protein_tag   TEXT,
    youtube_url   TEXT,
    is_done       INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_meal_entries_week ON meal_entries(week_start);
`);

module.exports = db;
