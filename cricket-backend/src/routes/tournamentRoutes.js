const express = require('express');
const router = express.Router();
const Tournament = require('../models/Tournament');
const Match = require('../models/Match');

// GET all tournaments
router.get('/', async (req, res) => {
  try {
    const tournaments = await Tournament.find().populate('teams', 'name'); // Fetch only team names
    res.json(tournaments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tournaments' });
  }
});

// GET single tournament by ID (includes its matches)
router.get('/:id', async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id).populate('teams');
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    
    // Fetch all matches associated with this tournament
    const matches = await Match.find({ tournament: tournament._id })
      .populate('teamA teamB', 'name');

    // Combine tournament data with its matches
    const result = {
        ...tournament.toObject(),
        matches: matches
    };

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tournament' });
  }
});

module.exports = router;
