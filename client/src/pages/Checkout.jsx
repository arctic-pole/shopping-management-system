// ============================================
// Checkout Page — Bill Generation
// ============================================
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiShoppingBag, FiDownload } from 'react-icons/fi';
import './Checkout.css';

export default function Checkout({ onCartUpdate }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartData, setCartData] = useState(null);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await API.get(`/cart/${user.userId}`);
      setCartData(res.data.data);
      if (res.data.data.items.length === 0) {
        toast.error('Your cart is empty');
        navigate('/cart');
      }
    } catch (err) {
      toast.error('Failed to load cart');
      navigate('/cart');
    } finally {
      setLoading(false);
    }
  };

  // Place order
  const handlePlaceOrder = async () => {
    try {
      setPlacing(true);
      const res = await API.post('/order', { userId: user.userId });
      setBill(res.data.data.bill);
      toast.success('Order placed successfully!');
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="spinner-wrapper"><div className="spinner"></div></div>
      </div>
    );
  }

  // Order confirmation with bill
  if (bill) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <div className="bill-container fade-in">
            <div className="bill-card glass-card" id="bill-receipt">
              <div className="bill-success">
                <FiCheckCircle size={56} className="success-icon" />
                <h1 className="bill-title">Order Confirmed!</h1>
                <p className="bill-order-id">Order #{bill.orderId}</p>
              </div>

              {/* Bill Breakdown */}
              <div className="bill-section">
                <h3 className="bill-section-title">Items Ordered</h3>
                <div className="bill-items">
                  {bill.items.map((item, index) => (
                    <div className="bill-item" key={index}>
                      <div className="bill-item-info">
                        <span className="bill-item-name">{item.name}</span>
                        <span className="bill-item-qty">x{item.quantity}</span>
                      </div>
                      <span className="bill-item-price">
                        ₹{item.itemTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bill-section bill-totals">
                <div className="bill-row">
                  <span>Subtotal</span>
                  <span>₹{parseFloat(bill.subtotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="bill-row">
                  <span>Tax ({bill.taxRate})</span>
                  <span>₹{parseFloat(bill.taxAmount).toLocaleString('en-IN')}</span>
                </div>
                <div className="bill-row bill-grand-total">
                  <span>Total Amount</span>
                  <span>₹{parseFloat(bill.totalAmount).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="bill-date">
                <span>Order Date: {new Date(bill.orderDate).toLocaleString()}</span>
              </div>

              <div className="bill-actions">
                <button className="btn btn-success btn-lg" onClick={() => window.print()}>
                  <FiDownload size={16} />
                  Download Bill
                </button>
                <Link to="/orders" className="btn btn-primary btn-lg">
                  View My Orders
                </Link>
                <Link to="/" className="btn btn-secondary btn-lg">
                  <FiShoppingBag size={16} />
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Checkout preview
  const { items, summary } = cartData;

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="page-title fade-in">📋 Checkout</h1>

        <div className="checkout-layout fade-in">
          {/* Order Review */}
          <div className="checkout-items glass-card">
            <h3 className="summary-title">Review Your Order</h3>
            {items.map((item) => (
              <div className="checkout-item" key={item.cart_id}>
                <img
                  src={item.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                  alt={item.name}
                  className="checkout-item-img"
                />
                <div className="checkout-item-info">
                  <h4>{item.name}</h4>
                  <p>₹{parseFloat(item.price).toLocaleString('en-IN')} × {item.quantity}</p>
                </div>
                <span className="checkout-item-total">
                  ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          {/* Payment Summary */}
          <div className="checkout-summary glass-card" id="checkout-summary">
            <h3 className="summary-title">Bill Summary</h3>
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
              onClick={handlePlaceOrder}
              disabled={placing}
              id="btn-place-order"
            >
              {placing ? (
                <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></div>
              ) : (
                <>
                  <FiCheckCircle size={18} />
                  Place Order — ₹{parseFloat(summary.total).toLocaleString('en-IN')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
