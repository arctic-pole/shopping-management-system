// ============================================
// Cart Page
// ============================================
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import './Cart.css';

export default function Cart({ onCartUpdate }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartData, setCartData] = useState({ items: [], summary: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/cart/${user.userId}`);
      setCartData(res.data.data);
    } catch (err) {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  // Update quantity
  const handleUpdateQuantity = async (cartId, newQty) => {
    if (newQty < 1) return;
    try {
      await API.put(`/cart/${cartId}`, { quantity: newQty });
      fetchCart();
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update quantity');
    }
  };

  // Remove item
  const handleRemove = async (cartId) => {
    try {
      await API.delete(`/cart/${cartId}`);
      toast.success('Item removed from cart');
      fetchCart();
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  // Clear cart
  const handleClearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) return;
    try {
      await API.delete(`/cart/clear/${user.userId}`);
      toast.success('Cart cleared successfully');
      fetchCart();
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error('Failed to clear cart');
    }
  };

  // Proceed to checkout
  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="spinner-wrapper"><div className="spinner"></div></div>
      </div>
    );
  }

  const { items, summary } = cartData;

  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }} className="fade-in">
          <h1 className="page-title" style={{ marginBottom: 0 }}>🛒 Shopping Cart</h1>
          {items && items.length > 0 && (
            <button className="btn btn-danger" onClick={handleClearCart}>
              <FiTrash2 size={16} style={{ marginRight: '8px' }} />
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="empty-state fade-in">
            <div className="empty-state-icon">🛒</div>
            <h3 className="empty-state-title">Your cart is empty</h3>
            <p className="empty-state-text">Add some amazing products to get started!</p>
            <Link to="/" className="btn btn-primary">
              <FiShoppingBag size={16} />
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="cart-layout fade-in">
            {/* Cart Items List */}
            <div className="cart-items-section">
              {items.map((item) => (
                <div className="cart-item glass-card" key={item.cart_id} id={`cart-item-${item.cart_id}`}>
                  <img
                    src={item.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200'}
                    alt={item.name}
                    className="cart-item-image"
                  />
                  <div className="cart-item-info">
                    <span className="badge badge-primary">{item.category}</span>
                    <h3 className="cart-item-name">{item.name}</h3>
                    <p className="cart-item-price">₹{parseFloat(item.price).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="cart-item-actions">
                    <div className="qty-control">
                      <button
                        className="btn btn-icon btn-secondary"
                        onClick={() => handleUpdateQuantity(item.cart_id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <FiMinus size={14} />
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        className="btn btn-icon btn-secondary"
                        onClick={() => handleUpdateQuantity(item.cart_id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>
                    <p className="cart-item-subtotal">
                      ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
                    </p>
                    <button
                      className="btn btn-icon btn-danger"
                      onClick={() => handleRemove(item.cart_id)}
                      title="Remove item"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="cart-summary glass-card" id="cart-summary">
              <h3 className="summary-title">Order Summary</h3>
              <div className="summary-rows">
                <div className="summary-row">
                  <span>Items ({summary.itemCount})</span>
                  <span>₹{parseFloat(summary.subtotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="summary-row">
                  <span>Tax (5%)</span>
                  <span>₹{parseFloat(summary.tax).toLocaleString('en-IN')}</span>
                </div>
                <div className="summary-row summary-total">
                  <span>Total</span>
                  <span>₹{parseFloat(summary.total).toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button
                className="btn btn-success btn-lg"
                style={{ width: '100%' }}
                onClick={handleCheckout}
                id="btn-checkout"
              >
                Proceed to Checkout
                <FiArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
