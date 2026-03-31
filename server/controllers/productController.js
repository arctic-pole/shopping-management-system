// ============================================
// Product Controller
// Handles: CRUD operations + Search
// ============================================
const pool = require('../config/db');

// ============================================
// GET /api/products — Get all products (with search & category filter)
// ============================================
const getAllProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = 'SELECT * FROM products';
    let params = [];
    let conditions = [];

    // Search by name or category
    if (search) {
      conditions.push('(name LIKE ? OR category LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Filter by category
    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    const [products] = await pool.query(query, params);

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Error fetching products.' });
  }
};

// ============================================
// GET /api/products/:id — Get single product
// ============================================
const getProductById = async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT * FROM products WHERE product_id = ?',
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    res.json({ success: true, data: products[0] });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Error fetching product.' });
  }
};

// ============================================
// POST /api/products — Create product (Admin only)
// ============================================
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category, image_url } = req.body;

    // Validate required fields
    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, price, and category.'
      });
    }

    const [result] = await pool.query(
      'INSERT INTO products (name, description, price, stock, category, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description || '', price, stock || 0, category, image_url || null]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully!',
      data: { productId: result.insertId, name, price, stock, category }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Error creating product.' });
  }
};

// ============================================
// PUT /api/products/:id — Update product (Admin only)
// ============================================
const updateProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category, image_url } = req.body;
    const productId = req.params.id;

    // Check if product exists
    const [existing] = await pool.query(
      'SELECT product_id FROM products WHERE product_id = ?',
      [productId]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    await pool.query(
      'UPDATE products SET name = ?, description = ?, price = ?, stock = ?, category = ?, image_url = ? WHERE product_id = ?',
      [name, description, price, stock, category, image_url, productId]
    );

    res.json({
      success: true,
      message: 'Product updated successfully!',
      data: { productId, name, price, stock, category }
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: 'Error updating product.' });
  }
};

// ============================================
// DELETE /api/products/:id — Delete product (Admin only)
// ============================================
const deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    const [existing] = await pool.query(
      'SELECT product_id FROM products WHERE product_id = ?',
      [productId]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    await pool.query('DELETE FROM products WHERE product_id = ?', [productId]);

    res.json({
      success: true,
      message: 'Product deleted successfully!'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Error deleting product.' });
  }
};

// ============================================
// GET /api/products/categories/list — Get all categories
// ============================================
const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT DISTINCT category FROM products ORDER BY category'
    );

    res.json({
      success: true,
      data: categories.map(c => c.category)
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, message: 'Error fetching categories.' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
};
