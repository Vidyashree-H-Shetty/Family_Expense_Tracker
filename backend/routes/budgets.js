const express = require('express');
const router = express.Router();
const Budget = require('../models/budget');

// GET /budgets?familyId=xxx
router.get('/', async (req, res) => {
  try {
    const { familyId } = req.query;
    if (!familyId) return res.status(400).json({ error: 'Missing familyId' });
    const budgets = await Budget.find({ familyId });
    res.json({ budgets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch budgets' });
  }
});

// POST /budgets { familyId, category, allocation }
router.post('/', async (req, res) => {
  try {
    const { familyId, category, allocation } = req.body;
    if (!familyId || !category || !allocation) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    let budget = await Budget.findOne({ familyId, category });
    if (budget) {
      budget.allocation = allocation;
      await budget.save();
    } else {
      budget = new Budget({ familyId, category, allocation });
      await budget.save();
    }
    res.json({ budget });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to set budget' });
  }
});

// POST /budgets/sample - Create sample budgets for testing
router.post('/sample', async (req, res) => {
  try {
    const { familyId } = req.body;
    if (!familyId) return res.status(400).json({ error: 'Missing familyId' });

    const sampleBudgets = [
      { familyId, category: 'groceries', allocation: 5000, spent: 0 },
      { familyId, category: 'dining', allocation: 3000, spent: 0 },
      { familyId, category: 'bills', allocation: 2000, spent: 0 },
      { familyId, category: 'transport', allocation: 1500, spent: 0 },
    ];

    const savedBudgets = await Budget.insertMany(sampleBudgets);
    res.json({ message: 'Sample budgets created', budgets: savedBudgets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create sample budgets' });
  }
});

module.exports = router;
