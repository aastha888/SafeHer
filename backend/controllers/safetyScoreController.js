const { calculateScore } = require('../services/SafetyScoreService');
const SafetyScore = require('../models/SafetyScore');

// GET /api/safety-score?lat=...&lng=...
// Calculates a safety score for the given coordinates (query params),
// saves it to the database for history, and returns it.
async function getScore(req, res) {
  try {
    const { lat, lng } = req.query;

    // Basic validation - both coordinates must be present and numeric.
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ success: false, error: 'lat and lng query params are required' });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({ success: false, error: 'lat and lng must be valid numbers' });
    }

    // Run the calculation (logic lives in the service, not here).
    const result = calculateScore(latitude, longitude);

    // Save it so we have a history of this user's scores over time.
    const saved = await SafetyScore.create({
      userId: req.user.id, // set by the authenticate middleware
      latitude,
      longitude,
      score: result.score,
      riskLevel: result.riskLevel,
      factors: result.factors,
    });

    return res.json({
      success: true,
      score: saved.score,
      riskLevel: saved.riskLevel,
      factors: saved.factors,
      calculatedAt: saved.calculatedAt,
    });
  } catch (err) {
    console.error('Error calculating safety score:', err);
    return res.status(500).json({ success: false, error: 'Server error calculating safety score' });
  }
}

module.exports = { getScore };