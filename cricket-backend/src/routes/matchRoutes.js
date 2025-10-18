const express = require('express');
const router = express.Router();
const Match = require('../models/Match');

// Utility function to determine match status based on an index
const getStatus = (index) => {
  if (index === 0) return 'Live';
  if (index % 3 === 0) return 'Upcoming';
  return 'Finished';
};

// GET all matches (used by Home Page)
router.get('/', async (req, res) => {
  try {
    const matches = await Match.find()
      .populate('teamA teamB', 'name')
      // Populate scorecard details (batsman and bowler names)
      .populate({ path: 'scorecard.batsman', select: 'name' })
      .populate({ path: 'scorecard.bowler', select: 'name' });
      
    // Sort matches to put Live/Upcoming first for the home page dashboard logic
    matches.sort((a, b) => {
        if (a.status === 'Live') return -1;
        if (b.status === 'Live') return 1;
        if (a.status === 'Upcoming' && b.status !== 'Live') return -1;
        if (b.status === 'Upcoming' && a.status !== 'Live') return 1;
        return 0;
    });

    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single match by ID (used by Live Match page)
router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('teamA teamB', 'name')
      .populate({ path: 'scorecard.batsman', select: 'name' })
      .populate({ path: 'scorecard.bowler', select: 'name' });
      
    if (!match) return res.status(404).json({ message: 'Match not found' });
    res.json(match);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST to update match score (ball-by-ball) - FOR ADMIN USE
router.post('/:id/score', async (req, res) => {
  try {
    const { over, ball, batsmanId, bowlerId, runs, wicket } = req.body;

    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    // Validate inputs (ensure IDs exist, runs is number, etc.)
    if (!batsmanId || !bowlerId) {
        return res.status(400).json({ message: 'Batsman and Bowler IDs are required.' });
    }

    // Add new ball to scorecard
    const newBall = { 
        over, 
        ball, 
        batsman: batsmanId, 
        bowler: bowlerId, 
        runs: runs || 0, 
        wicket: wicket || false 
    };

    match.scorecard.push(newBall);
    match.status = 'Live'; // Always set to Live when receiving a score update
    await match.save();

    // 1. Re-fetch the match with populated data for the Socket.IO broadcast
    const updatedMatch = await Match.findById(match._id)
        .populate('teamA teamB', 'name')
        .populate({ path: 'scorecard.batsman', select: 'name' })
        .populate({ path: 'scorecard.bowler', select: 'name' });

    // 2. Emit via Socket.IO
    const io = req.app.get('io');
    if (io) {
      // Get the last, fully populated ball object
      const latestBall = updatedMatch.scorecard[updatedMatch.scorecard.length - 1];

      io.emit('match_update', {
        matchId: updatedMatch._id.toString(),
        latestBall: latestBall,
      });
    }

    res.json(updatedMatch);
  } catch (err) {
    console.error("Score update error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
