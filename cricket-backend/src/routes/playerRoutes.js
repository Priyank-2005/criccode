const express = require('express');
const router = express.Router();
const Player = require('../models/Player');

// GET all players, populating team name
router.get('/', async (req, res) => {
  try {
    const players = await Player.find().populate('team', 'name'); // Only select team name
    res.json(players);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

module.exports = router;
