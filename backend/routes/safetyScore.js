const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getScore } = require('../controllers/safetyScoreController');

// All safety-score routes require a logged-in user, same as your other routes.
router.get('/', authenticate, getScore);

module.exports = router;