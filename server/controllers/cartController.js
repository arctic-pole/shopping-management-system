// ============================================
// Cart Controller
// Handles: Add, View, Update, Remove cart items
// ============================================
const pool = require('../config/db');

// ============================================
// GET /api/cart/:userId — Get cart items for a user
// ============================================
const getCart = async (req, res) => {
  try {
    const userId = req.params.userId;

    const [items] = await pool.query(
      `SELECT c.cart_id, c.quantity, 
              p.product_id, p.name, p.price, p.stock, p.category, p.image_url
       FROM cart c
       JOIN products p ON c.product_id = p.product_id
       WHERE c.user_id = ?
       ORDER BY c.added_at DESC`,
      [userId]
    );

    // Calculate cart summary
    let subtotal = 0;
    items.forEach(item => {
      subtotal += parseFloat(item.price) * item.quantity;
    });
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    res.json({
      success: true,
      data: {
        items,
        summary: {
          itemCount: items.length,
          subtotal: subtotal.toFixed(2),
          tax: tax.toFixed(2),
          total: total.toFixed(2)
        }
      }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ success: false, message: 'Error fetching cart.' });
  }
};

// ============================================
// POST /api/cart — Add item to cart
// ============================================
const addToCart = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide userId and productId.'
      });
    }

    // Check if product exists and has stock
    const [products] = await pool.query(
      'SELECT * FROM products WHERE product_id = ?',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    if (products[0].stock < (quantity || 1)) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock available.'
      });
    }

    // Check if item already in cart — update quantity if so
    const [existing] = await pool.query(
      'SELECT * FROM cart WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );

    if (existing.length > 0) {
      const newQty = existing[0].quantity + (quantity || 1);
      await pool.query(
        'UPDATE cart SET quantity = ? WHERE cart_id = ?',
        [newQty, existing[0].cart_id]
      );

      return res.json({
        success: true,
        message: 'Cart updated! Quantity increased.',
        data: { cartId: existing[0].cart_id, quantity: newQty }
      });
    }

    // Insert new cart item
    const [result] = await pool.query(
      'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [userId, productId, quantity || 1]
    );

    res.status(201).json({
      success: true,
      message: 'Product added to cart!',
      data: { cartId: result.insertId }
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ success: false, message: 'Error adding to cart.' });
  }
};

// ============================================
// PUT /api/cart/:cartId — Update cart item quantity
// ============================================
const updateCartItem = async (req, res) => {
  try {
    const cartId = req.params.cartId;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1.'
      });
    }

    // Verify cart item exists
    const [cartItem] = await pool.query(
      'SELECT c.*, p.stock FROM cart c JOIN products p ON c.product_id = p.product_id WHERE c.cart_id = ?',
      [cartId]
    );

    if (cartItem.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.'
      });
    }

    if (quantity > cartItem[0].stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${cartItem[0].stock} items available in stock.`
      });
    }

    await pool.query('UPDATE cart SET quantity = ? WHERE cart_id = ?', [quantity, cartId]);

    res.json({
      success: true,
      message: 'Cart updated!',
      data: { cartId, quantity }
    });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ success: false, message: 'Error updating cart.' });
  }
};

// ============================================
// DELETE /api/cart/:cartId — Remove item from cart
// ============================================
const removeFromCart = async (req, res) => {
  try {
    const cartId = req.params.cartId;

    const [existing] = await pool.query('SELECT * FROM cart WHERE cart_id = ?', [cartId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.'
      });
    }

    await pool.query('DELETE FROM cart WHERE cart_id = ?', [cartId]);

    res.json({
      success: true,
      message: 'Item removed from cart.'
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ success: false, message: 'Error removing from cart.' });
  }
};
// ============================================
// DELETE /api/cart/clear/:userId — Clear entire cart
// ============================================
const clearCart = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Optional: could check if cart is already empty, but a bulk delete is fine
    const [result] = await pool.query('DELETE FROM cart WHERE user_id = ?', [userId]);

    res.json({
      success: true,
      message: 'Cart cleared successfully.',
      itemsRemoved: result.affectedRows
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ success: false, message: 'Error clearing cart.' });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
