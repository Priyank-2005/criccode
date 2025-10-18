const express = require('express');
const router = express.Router();
const Team = require('../models/Team');

// GET all teams, populating player details
router.get('/', async (req, res) => {
  try {
    // Populate players so the frontend gets nested player objects
    const teams = await Team.find().populate('players'); 
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
