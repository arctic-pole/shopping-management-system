// ============================================
// Product Routes
// ============================================
const express = require('express');
const router = express.Router();
const { authenticate, isAdmin } = require('../middleware/auth');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
} = require('../controllers/productController');

// Public routes
router.get('/', getAllProducts);
router.get('/categories/list', getCategories);
router.get('/:id', getProductById);

// Admin-only routes (requires authentication + admin role)
router.post('/', authenticate, isAdmin, createProduct);
router.put('/:id', authenticate, isAdmin, updateProduct);
router.delete('/:id', authenticate, isAdmin, deleteProduct);

module.exports = router;
