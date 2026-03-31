// ============================================
// Order Routes
// ============================================
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { placeOrder, getOrders } = require('../controllers/orderController');

// All order routes require authentication
router.post('/', authenticate, placeOrder);
router.get('/', authenticate, getOrders);

module.exports = router;
