// ============================================
// Home Page — Product Listing with Search
// ============================================
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import './Home.css';

export default function Home({ onCartUpdate }) {
  const { user, isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Fetch products
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async (search = '', category = '') => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await API.get('/products', { params });
      setProducts(res.data.data);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get('/products/categories/list');
      setCategories(res.data.data);
    } catch (err) {
      console.error('Failed to load categories');
    }
  };

  // Search handler
  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(searchTerm, selectedCategory);
  };

  // Category filter
  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    fetchProducts(searchTerm, cat);
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    fetchProducts();
  };

  // Add to cart
  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }
    try {
      await API.post('/cart', {
        userId: user.userId,
        productId,
        quantity: 1,
      });
      toast.success('Added to cart!');
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Hero Section */}
        <div className="home-hero fade-in">
          <h1 className="hero-title">
            Discover <span className="hero-accent">Amazing</span> Products
          </h1>
          <p className="hero-subtitle">
            Browse our curated collection of premium products at the best prices
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="search-section glass-card fade-in" id="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-wrapper">
              <FiSearch className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search products by name, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                id="search-input"
              />
            </div>
            <button type="submit" className="btn btn-primary" id="btn-search">
              <FiSearch size={16} />
              Search
            </button>
          </form>

          {/* Category Pills */}
          <div className="category-filters">
            <FiFilter size={14} className="filter-icon" />
            <button
              className={`category-pill ${selectedCategory === '' ? 'active' : ''}`}
              onClick={() => handleCategoryChange('')}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
            {(searchTerm || selectedCategory) && (
              <button className="category-pill clear-pill" onClick={clearFilters}>
                <FiX size={12} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        {!loading && (
          <p className="results-count fade-in">
            Showing <strong>{products.length}</strong> product{products.length !== 1 ? 's' : ''}
            {selectedCategory && <> in <strong>{selectedCategory}</strong></>}
            {searchTerm && <> matching "<strong>{searchTerm}</strong>"</>}
          </p>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="spinner-wrapper">
            <div className="spinner"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3 className="empty-state-title">No products found</h3>
            <p className="empty-state-text">Try adjusting your search or filters</p>
            <button className="btn btn-secondary" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product, index) => (
              <div key={product.product_id} style={{ animationDelay: `${index * 0.05}s` }}>
                <ProductCard
                  product={product}
                  onAddToCart={handleAddToCart}
                  isAuthenticated={isAuthenticated}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
