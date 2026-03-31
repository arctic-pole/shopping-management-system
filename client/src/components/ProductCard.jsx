// ============================================
// Product Card Component
// ============================================
import { FiShoppingCart, FiPackage } from 'react-icons/fi';
import './ProductCard.css';

export default function ProductCard({ product, onAddToCart, isAuthenticated }) {
  const inStock = product.stock > 0;

  return (
    <div className="product-card glass-card fade-in" id={`product-${product.product_id}`}>
      {/* Product Image */}
      <div className="product-image-wrapper">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        <span className={`stock-badge badge ${inStock ? 'badge-success' : 'badge-danger'}`}>
          {inStock ? `${product.stock} in stock` : 'Out of stock'}
        </span>
      </div>

      {/* Product Info */}
      <div className="product-info">
        <span className="product-category badge badge-primary">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        {product.description && (
          <p className="product-desc">{product.description}</p>
        )}
        <div className="product-footer">
          <span className="product-price">₹{parseFloat(product.price).toLocaleString('en-IN')}</span>
          {isAuthenticated && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onAddToCart(product.product_id)}
              disabled={!inStock}
              id={`add-cart-${product.product_id}`}
            >
              <FiShoppingCart size={14} />
              {inStock ? 'Add to Cart' : 'Unavailable'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
