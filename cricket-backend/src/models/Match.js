const mongoose = require('mongoose');

// Schema for a single ball (part of the scorecard)
const ballSchema = new mongoose.Schema({
  over: { type: Number, required: true }, // Which over (e.g., 1, 2, 3...)
  ball: { type: Number, required: true }, // Which ball in the over (1-6)
  batsman: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
  bowler: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
  runs: { type: Number, default: 0 },
  wicket: { type: Boolean, default: false } // True if a wicket fell on this ball
});

const matchSchema = new mongoose.Schema({
  tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
  teamA: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  teamB: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  status: { type: String, enum: ['Upcoming', 'Live', 'Finished'], default: 'Upcoming' },
  scorecard: [ballSchema]
});

module.exports = mongoose.model('Match', matchSchema);
