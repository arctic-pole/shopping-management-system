// ============================================
// Orders Page — View Order History
// ============================================
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiPackage, FiChevronDown, FiChevronUp, FiDownload } from 'react-icons/fi';
import './Orders.css';

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get('/orders');
      setOrders(res.data.data);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const toggleOrder = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="spinner-wrapper"><div className="spinner"></div></div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="page-title fade-in">📦 My Orders</h1>

        {orders.length === 0 ? (
          <div className="empty-state fade-in">
            <div className="empty-state-icon">📦</div>
            <h3 className="empty-state-title">No orders yet</h3>
            <p className="empty-state-text">Your order history will appear here</p>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order, index) => (
              <div
                className={`order-card glass-card fade-in ${expandedOrder === order.order_id ? 'printing-active' : ''}`}
                key={order.order_id}
                style={{ animationDelay: `${index * 0.08}s` }}
                id={`order-${order.order_id}`}
              >
                {/* Order Header */}
                <div className="order-header" onClick={() => toggleOrder(order.order_id)}>
                  <div className="order-header-left">
                    <FiPackage size={20} className="order-icon" />
                    <div>
                      <h3 className="order-id">Order #{order.order_id}</h3>
                      <p className="order-date">
                        {new Date(order.order_date).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      {order.user_name && (
                        <p className="order-user">by {order.user_name} ({order.user_email})</p>
                      )}
                    </div>
                  </div>
                  <div className="order-header-right">
                    <div className="order-amounts">
                      <span className="order-total">
                        ₹{parseFloat(order.total_amount).toLocaleString('en-IN')}
                      </span>
                      <span className="order-tax">
                        incl. ₹{parseFloat(order.tax_amount).toLocaleString('en-IN')} tax
                      </span>
                    </div>
                    {expandedOrder === order.order_id ? (
                      <FiChevronUp size={20} />
                    ) : (
                      <FiChevronDown size={20} />
                    )}
                  </div>
                </div>

                {/* Order Items (expandable) */}
                {expandedOrder === order.order_id && (
                  <div className="order-details">
                    <div className="order-items-table">
                      <div className="table-header">
                        <span>Product</span>
                        <span>Category</span>
                        <span>Price</span>
                        <span>Qty</span>
                        <span>Total</span>
                      </div>
                      {order.items.map((item, i) => (
                        <div className="table-row" key={i}>
                          <span className="item-name">{item.name}</span>
                          <span className="badge badge-primary">{item.category}</span>
                          <span>₹{parseFloat(item.price).toLocaleString('en-IN')}</span>
                          <span>{item.quantity}</span>
                          <span className="item-total">
                            ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="order-actions" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <button className="btn btn-secondary btn-download-invoice" onClick={() => window.print()}>
                        <FiDownload size={14} style={{ marginRight: '6px' }} />
                        Download Invoice
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
