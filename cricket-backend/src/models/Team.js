const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }],
  // Embedded coach information
  coaches: {
    head: String,
    batting: String,
    bowling: String,
    fielding: String
  },
  // We'll calculate aggregated stats (Wins, Losses) for rankings later
  stats: {
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    nrr: { type: Number, default: 0 }
  }
});

module.exports = mongoose.model('Team', teamSchema);
