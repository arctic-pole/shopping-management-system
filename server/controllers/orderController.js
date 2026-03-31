// ============================================
// Order Controller
// Handles: Place Order (Bill Generation) + View Orders
// ============================================
const pool = require('../config/db');

// ============================================
// POST /api/order — Place Order with Bill Generation
// ============================================
const placeOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide userId.'
      });
    }

    // Start transaction
    await connection.beginTransaction();

    // 1. Fetch all cart items for this user
    const [cartItems] = await connection.query(
      `SELECT c.cart_id, c.quantity, 
              p.product_id, p.name, p.price, p.stock
       FROM cart c
       JOIN products p ON c.product_id = p.product_id
       WHERE c.user_id = ?`,
      [userId]
    );

    if (cartItems.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add items before placing an order.'
      });
    }

    // 2. Check stock availability for all items
    for (const item of cartItems) {
      if (item.quantity > item.stock) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${item.name}". Available: ${item.stock}`
        });
      }
    }

    // 3. Calculate bill
    let subtotal = 0;
    const orderItems = cartItems.map(item => {
      const itemTotal = parseFloat(item.price) * item.quantity;
      subtotal += itemTotal;
      return {
        product_id: item.product_id,
        name: item.name,
        quantity: item.quantity,
        price: parseFloat(item.price),
        itemTotal: itemTotal
      };
    });

    // Apply 5% tax
    const taxRate = 0.05;
    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + taxAmount;

    // 4. Create order record
    const [orderResult] = await connection.query(
      'INSERT INTO orders (user_id, total_amount, tax_amount) VALUES (?, ?, ?)',
      [userId, totalAmount.toFixed(2), taxAmount.toFixed(2)]
    );

    const orderId = orderResult.insertId;

    // 5. Insert order items
    for (const item of orderItems) {
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    // 6. Update product stock (reduce by ordered quantity)
    for (const item of cartItems) {
      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE product_id = ?',
        [item.quantity, item.product_id]
      );
    }

    // 7. Clear user's cart
    await connection.query('DELETE FROM cart WHERE user_id = ?', [userId]);

    // Commit transaction
    await connection.commit();

    // 8. Return bill breakdown
    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: {
        bill: {
          orderId,
          items: orderItems,
          subtotal: subtotal.toFixed(2),
          taxRate: '5%',
          taxAmount: taxAmount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          orderDate: new Date().toISOString()
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Place order error:', error);
    res.status(500).json({ success: false, message: 'Error placing order.' });
  } finally {
    connection.release();
  }
};

// ============================================
// GET /api/orders — Get orders
// Admin: all orders | User: own orders
// ============================================
const getOrders = async (req, res) => {
  try {
    const { userId, role } = req.user;
    let query, params;

    if (role === 'admin') {
      // Admin sees all orders with user info
      query = `
        SELECT o.order_id, o.total_amount, o.tax_amount, o.order_date,
               u.name AS user_name, u.email AS user_email
        FROM orders o
        JOIN users u ON o.user_id = u.user_id
        ORDER BY o.order_date DESC
      `;
      params = [];
    } else {
      // Regular user sees only their orders
      query = `
        SELECT o.order_id, o.total_amount, o.tax_amount, o.order_date
        FROM orders o
        WHERE o.user_id = ?
        ORDER BY o.order_date DESC
      `;
      params = [userId];
    }

    const [orders] = await pool.query(query, params);

    // Get order items for each order
    for (let order of orders) {
      const [items] = await pool.query(
        `SELECT oi.quantity, oi.price, p.name, p.category
         FROM order_items oi
         JOIN products p ON oi.product_id = p.product_id
         WHERE oi.order_id = ?`,
        [order.order_id]
      );
      order.items = items;
    }

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders.' });
  }
};

module.exports = { placeOrder, getOrders };
