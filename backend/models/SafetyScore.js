const mongoose = require('mongoose');

// Stores one safety-score calculation, tied to the user and location/time
// it was calculated for. This lets us show history later (e.g. "score
// history chart" from the roadmap) and avoids recalculating from scratch
// every single time if we want to look something up again.
const safetyScoreSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true, // fast lookup of "all scores for this user"
  },
  latitude: {
    type: Number,
    required: true,
  },
  longitude: {
    type: Number,
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  riskLevel: {
    type: String,
    enum: ['safe', 'caution', 'unsafe'],
    required: true,
  },
  factors: {
    type: [
      {
        type: { type: String, required: true },
        impact: { type: Number, required: true },
        description: { type: String, required: true },
      },
    ],
    default: [],
  },
  calculatedAt: {
    type: Date,
    default: Date.now,
    index: true, // fast lookup of "most recent scores"
  },
});

module.exports = mongoose.model('SafetyScore', safetyScoreSchema);