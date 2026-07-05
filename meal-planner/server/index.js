const path = require('path');
const express = require('express');
const mealsRouter = require('./routes/meals');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/meals', mealsRouter);
app.use(express.static(path.join(__dirname, '..', 'public')));

app.listen(PORT, () => {
  console.log(`Meal planner running at http://localhost:${PORT}`);
});
