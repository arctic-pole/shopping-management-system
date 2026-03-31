---
title: Online Shopping Management System - Project Report
author: User
date: \today
geometry: margin=1in
---

# 1. Project Description

The **Online Shopping Management System** is a full-stack web application designed to facilitate seamless e-commerce operations. Built on a modern tech stack utilizing **React.js (Vite)** for the frontend and **Node.js/Express** combined with a **MySQL** database for the backend, the system allows users to browse products, manage their shopping carts, process checkout with automated tax-inclusive bill generation, and view past orders. It features role-based access control, offering a comprehensive admin dashboard for complete management of the product catalog. The project aims to provide an intuitive shopping experience while ensuring robust data management and security through JWT authentication.

# 2. Schema Design (Table Structure & ER Diagram)

The relational database is constructed using MySQL. Below is an Entity-Relationship (ER) diagram representing the schema structure and relationships, followed by table details.

![ER Diagram](er_diagram.png)

## Users Table
Stores authentication and profile information.
- `user_id` (INT, Primary Key, Auto Increment)
- `name` (VARCHAR)
- `email` (VARCHAR, Unique)
- `password` (VARCHAR, Hashed)
- `role` (ENUM: 'user', 'admin')

## Products Table
Maintains the catalog of items available for purchase.
- `product_id` (INT, Primary Key, Auto Increment)
- `name` (VARCHAR)
- `description` (TEXT)
- `price` (DECIMAL 10,2)
- `stock` (INT)
- `category` (VARCHAR)
- `image_url` (VARCHAR)

## Cart Table
Manages active shopping sessions for users.
- `cart_id` (INT, Primary Key, Auto Increment)
- `user_id` (INT, Foreign Key referencing Users)
- `product_id` (INT, Foreign Key referencing Products)
- `quantity` (INT)

## Orders Table
Records finalized transactions.
- `order_id` (INT, Primary Key, Auto Increment)
- `user_id` (INT, Foreign Key referencing Users)
- `total_amount` (DECIMAL 10,2)
- `tax_amount` (DECIMAL 10,2)
- `order_date` (TIMESTAMP)

## Order Items Table
Details the individual products within an order.
- `id` (INT, Primary Key, Auto Increment)
- `order_id` (INT, Foreign Key referencing Orders)
- `product_id` (INT, Foreign Key referencing Products)
- `quantity` (INT)
- `price` (DECIMAL 10,2)

# 3. Front-End Design

The Front-End of the Online Shopping Management System features a **Unique Modern UI Design**:
- **Aesthetic Approach**: A deep, immersive dark-themed interface accented by a vibrant purple/indigo color palette (`#6c63ff`), heavily relying on modern "Glassmorphism" design techniques (translucent cards with background blurring).
- **Responsive Layout**: Designed mobile-first using CSS Grid and Flexbox for fluid layouts across all devices.
- **Micro-interactions**: Incorporation of smooth CSS transitions (`transform: translateY(-5px)`), hover states, and keyframe animations (`fade-in`, `popIn`) to elevate user engagement.
- **Component Architecture**: Built dynamically using React functional components. The design maintains strict separation of concerns with isolated modules such as `ProductCard`, `Navbar`, and dynamic views like the interactive `Cart` and `Checkout` pages.

# 4. Source Code

Below are selected excerpts from the core architecture.

### Backend Setup (server.js)
```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### Cart Controller Logic
```javascript
// DELETE /api/cart/clear/:userId — Clear entire cart
const clearCart = async (req, res) => {
  try {
    const userId = req.params.userId;
    const [result] = await pool.query('DELETE FROM cart WHERE user_id = ?', [userId]);

    res.json({
      success: true,
      message: 'Cart cleared successfully.',
      itemsRemoved: result.affectedRows
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error clearing cart.' });
  }
};
```

### Dynamic Product Listing (React Frontend)
```javascript
{loading ? (
  <div className="spinner-wrapper"><div className="spinner"></div></div>
) : products.length === 0 ? (
  <div className="empty-state">
    <div className="empty-state-icon">🔍</div>
    <h3 className="empty-state-title">No products found</h3>
  </div>
) : (
  <div className="product-grid">
    {products.map((product, index) => (
      <div key={product.product_id}>
        <ProductCard product={product} onAddToCart={handleAddToCart} />
      </div>
    ))}
  </div>
)}
```

# 5. Output Screenshots

*(Rendered directly from the active viewport)*

**Home/Dashboard Screen**
![Home Screen](home.png)

**Login Screen**
![Login Screen](login.png)

**Registration Screen**
![Registration Screen](register.png)

**Cart Options (Clear Cart & Management)**
![Shopping Cart](cart.png)

**Bill Generation (Checkout Success)**
![Order Bill](bill.png)
