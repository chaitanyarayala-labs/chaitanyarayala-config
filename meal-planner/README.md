# Weekly Meal Planner

A small self-hosted app for tracking what to cook, prep, or eat each week, tailored to a
no-pork/no-beef diet (vegetables, paneer, tofu, pulses/lentils, rice, fish, shrimp, chicken),
with recipe inspiration from [The Doctor's Kitchen](https://www.youtube.com/@thedoctorskitchen).

## Stack

- Backend: Node.js + Express
- Database: SQLite (via `better-sqlite3`), stored at `data/mealplanner.db`
- Frontend: plain HTML/CSS/JS, no build step

## Setup

```bash
cd meal-planner
npm install
npm run seed   # creates the DB and inserts a sample week
npm start      # serves the app at http://localhost:3000
```

Open http://localhost:3000 in a browser. Use the arrows to move between weeks, click a day's
cell to add a meal, and use the edit/delete buttons on a meal card to manage it. The checkbox
marks a meal as done (cooked/prepped/eaten).

## Recipe links

The seeded sample week (`server/seed.js`) uses placeholder YouTube URLs
(`https://youtu.be/PLACEHOLDER-...`) for each dish, since real per-recipe Doctor's Kitchen
video links couldn't be looked up automatically. Replace these with real links either by
editing `server/seed.js` and re-running `npm run seed`, or by using the "Edit" button in the
UI on each meal card.

## API

All endpoints are under `/api/meals`:

| Method | Path | Description |
|---|---|---|
| GET | `/api/meals?week_start=YYYY-MM-DD` | List meals for a week (defaults to the current week) |
| GET | `/api/meals/:id` | Get a single meal |
| POST | `/api/meals` | Create a meal |
| PUT | `/api/meals/:id` | Update a meal |
| PATCH | `/api/meals/:id/toggle` | Toggle a meal's done status |
| DELETE | `/api/meals/:id` | Delete a meal |
