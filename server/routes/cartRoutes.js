// ============================================
// Cart Routes
// ============================================
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} = require('../controllers/cartController');

// All cart routes require authentication
router.delete('/clear/:userId', authenticate, clearCart);
router.get('/:userId', authenticate, getCart);
router.post('/', authenticate, addToCart);
router.put('/:cartId', authenticate, updateCartItem);
router.delete('/:cartId', authenticate, removeFromCart);

module.exports = router;
