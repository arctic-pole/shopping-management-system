// ============================================
// Authentication Routes
// ============================================
const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// POST /api/register — Register a new user
router.post('/register', register);

// POST /api/login — Login user
router.post('/login', login);

module.exports = router;
