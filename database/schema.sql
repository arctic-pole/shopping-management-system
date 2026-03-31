-- ============================================
-- Online Shopping Management System
-- Database Schema + Sample Data
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS shopping_db;
USE shopping_db;

-- ============================================
-- 1. Users Table
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. Products Table
-- ============================================
CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    category VARCHAR(100) NOT NULL,
    image_url VARCHAR(500) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 3. Cart Table
-- ============================================
CREATE TABLE IF NOT EXISTS cart (
    cart_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ============================================
-- 4. Orders Table
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ============================================
-- 5. Order Items Table
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ============================================
-- Sample Data: Admin User
-- Password: admin123 (bcrypt hashed)
-- ============================================
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@shop.com', '$2b$10$8K1p/a0dR1xqM8Kz8V5UeO6GZx0yG0V5bka1j5f3Z7F1g2h4e6i8k', 'admin');

-- ============================================
-- Sample Data: Regular Users
-- Password: user123 (bcrypt hashed)
-- ============================================
INSERT INTO users (name, email, password, role) VALUES
('John Doe', 'john@example.com', '$2b$10$8K1p/a0dR1xqM8Kz8V5UeO6GZx0yG0V5bka1j5f3Z7F1g2h4e6i8k', 'user'),
('Jane Smith', 'jane@example.com', '$2b$10$8K1p/a0dR1xqM8Kz8V5UeO6GZx0yG0V5bka1j5f3Z7F1g2h4e6i8k', 'user');

-- ============================================
-- Sample Data: Products (10 products, 4 categories)
-- ============================================
INSERT INTO products (name, description, price, stock, category, image_url) VALUES
-- Electronics
('Wireless Bluetooth Headphones', 'Premium noise-cancelling wireless headphones with 30hr battery life', 2999.00, 50, 'Electronics', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'),
('Smartphone 128GB', 'Latest smartphone with AMOLED display and 48MP camera', 15999.00, 30, 'Electronics', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400'),
('Laptop Stand', 'Ergonomic aluminum laptop stand with adjustable height', 1299.00, 100, 'Electronics', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'),

-- Clothing
('Cotton T-Shirt', 'Premium cotton crew-neck t-shirt available in multiple colors', 599.00, 200, 'Clothing', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'),
('Denim Jeans', 'Classic fit denim jeans with stretch comfort', 1499.00, 80, 'Clothing', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'),
('Running Shoes', 'Lightweight running shoes with cushioned sole', 2499.00, 60, 'Clothing', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'),

-- Books
('JavaScript: The Good Parts', 'Essential guide to JavaScript programming', 450.00, 150, 'Books', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400'),
('Clean Code', 'A handbook of agile software craftsmanship by Robert C. Martin', 550.00, 120, 'Books', 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400'),

-- Home & Kitchen
('Stainless Steel Water Bottle', 'Insulated 1L water bottle keeps drinks cold for 24hrs', 799.00, 300, 'Home & Kitchen', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'),
('Ceramic Coffee Mug Set', 'Set of 4 handcrafted ceramic mugs in pastel colors', 999.00, 90, 'Home & Kitchen', 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400');
