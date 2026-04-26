const express = require('express');
const router = express.Router();
const { getPredictions } = require('../controllers/mlController');
const { auth } = require('../middleware/auth');

// Note: Ensure user has paid subscription (could add requirePremium middleware)
router.get('/predict', auth, getPredictions);

module.exports = router;
