// ============================================
// Admin Dashboard — Product Management + Orders
// ============================================
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiPackage, FiBox, FiDollarSign, FiUsers } from 'react-icons/fi';
import './Admin.css';

export default function Admin() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', stock: '', category: '', image_url: ''
  });

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/products');
      setProducts(res.data.data);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders');
      setOrders(res.data.data);
    } catch (err) {
      console.error('Failed to load orders');
    }
  };

  // Open modal for add/edit
  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price,
        stock: product.stock,
        category: product.category,
        image_url: product.image_url || '',
      });
    } else {
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: '', stock: '', category: '', image_url: '' });
    }
    setShowModal(true);
  };

  // Save product (create or update)
  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category) {
      toast.error('Name, price, and category are required');
      return;
    }

    try {
      if (editingProduct) {
        await API.put(`/products/${editingProduct.product_id}`, formData);
        toast.success('Product updated!');
      } else {
        await API.post('/products', formData);
        toast.success('Product created!');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  // Delete product
  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await API.delete(`/products/${productId}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  // Stats
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total_amount), 0);
  const categories = [...new Set(products.map(p => p.category))].length;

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
        <h1 className="page-title fade-in">⚙️ Admin Dashboard</h1>

        {/* Stats Cards */}
        <div className="stats-grid fade-in">
          <div className="stat-card glass-card">
            <FiBox size={24} className="stat-icon stat-blue" />
            <div>
              <p className="stat-value">{totalProducts}</p>
              <p className="stat-label">Products</p>
            </div>
          </div>
          <div className="stat-card glass-card">
            <FiPackage size={24} className="stat-icon stat-green" />
            <div>
              <p className="stat-value">{totalOrders}</p>
              <p className="stat-label">Orders</p>
            </div>
          </div>
          <div className="stat-card glass-card">
            <FiDollarSign size={24} className="stat-icon stat-purple" />
            <div>
              <p className="stat-value">₹{totalRevenue.toLocaleString('en-IN')}</p>
              <p className="stat-label">Revenue</p>
            </div>
          </div>
          <div className="stat-card glass-card">
            <FiUsers size={24} className="stat-icon stat-orange" />
            <div>
              <p className="stat-value">{categories}</p>
              <p className="stat-label">Categories</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs fade-in">
          <button
            className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
            id="tab-products"
          >
            <FiBox size={16} />
            Products
          </button>
          <button
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
            id="tab-orders"
          >
            <FiPackage size={16} />
            Orders
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="admin-section fade-in">
            <div className="section-header">
              <h2 className="section-title">Product Management</h2>
              <button className="btn btn-primary" onClick={() => openModal()} id="btn-add-product">
                <FiPlus size={16} />
                Add Product
              </button>
            </div>

            <div className="admin-table-wrapper glass-card">
              <table className="admin-table" id="products-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.product_id}>
                      <td className="td-id">#{product.product_id}</td>
                      <td>
                        <div className="td-product">
                          <img
                            src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=80'}
                            alt={product.name}
                            className="td-product-img"
                          />
                          <div>
                            <p className="td-product-name">{product.name}</p>
                            <p className="td-product-desc">{product.description?.substring(0, 50)}...</p>
                          </div>
                        </div>
                      </td>
                      <td><span className="badge badge-primary">{product.category}</span></td>
                      <td className="td-price">₹{parseFloat(product.price).toLocaleString('en-IN')}</td>
                      <td>
                        <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td>
                        <div className="td-actions">
                          <button
                            className="btn btn-icon btn-secondary"
                            onClick={() => openModal(product)}
                            title="Edit"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            className="btn btn-icon btn-danger"
                            onClick={() => handleDelete(product.product_id)}
                            title="Delete"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="admin-section fade-in">
            <h2 className="section-title">All Orders</h2>
            <div className="admin-table-wrapper glass-card">
              <table className="admin-table" id="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Tax</th>
                    <th>Total</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                        No orders yet
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.order_id}>
                        <td className="td-id">#{order.order_id}</td>
                        <td>
                          <p className="td-product-name">{order.user_name || 'N/A'}</p>
                          <p className="td-product-desc">{order.user_email || ''}</p>
                        </td>
                        <td>{order.items?.length || 0} items</td>
                        <td>₹{parseFloat(order.tax_amount).toLocaleString('en-IN')}</td>
                        <td className="td-price">₹{parseFloat(order.total_amount).toLocaleString('en-IN')}</td>
                        <td className="td-date">
                          {new Date(order.order_date).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Product Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal glass-card" onClick={(e) => e.stopPropagation()} id="product-modal">
              <div className="modal-header">
                <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)}>
                  <FiX size={18} />
                </button>
              </div>

              <form onSubmit={handleSave} className="modal-form">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Product Name *</label>
                    <input
                      className="form-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter product name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <input
                      className="form-input"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g. Electronics"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Product description..."
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stock</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input
                    className="form-input"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success" id="btn-save-product">
                    <FiSave size={16} />
                    {editingProduct ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
