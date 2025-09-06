const express = require('express');
const router = express.Router();
const { generateSuggestions } = require('../services/suggestionService');

// GET /suggestions?familyId=xxx
router.get('/', async (req, res) => {
  try {
    const { familyId } = req.query;
    if (!familyId) return res.status(400).json({ error: 'Missing familyId' });
    const suggestions = await generateSuggestions(familyId);
    res.json({ suggestions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate suggestions' });
  }
});

module.exports = router;
