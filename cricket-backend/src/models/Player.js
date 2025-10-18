const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  role: { type: String, enum: ['Batsman', 'Bowler', 'Allrounder', 'Wicketkeeper'], required: true },
  battingStyle: { type: String, enum: ['Right-hand', 'Left-hand'], required: true },
  bowlingStyle: { type: String, enum: ['Right-arm fast', 'Left-arm fast', 'Off-spin', 'Leg-spin'], required: true }
});

module.exports = mongoose.model('Player', playerSchema);
