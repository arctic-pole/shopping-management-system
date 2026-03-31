// ============================================
// Navigation Bar Component
// ============================================
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiShoppingCart, FiLogOut, FiUser, FiPackage, FiGrid, FiLogIn } from 'react-icons/fi';
import './Navbar.css';

export default function Navbar({ cartCount }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar" id="main-navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🛍️</span>
          <span className="brand-text">Shop<span className="brand-accent">Hub</span></span>
        </Link>

        {/* Nav Links */}
        <div className="navbar-links">
          <Link to="/" className="nav-link" id="nav-home">
            <FiGrid size={16} />
            <span>Products</span>
          </Link>

          {isAuthenticated && (
            <>
              <Link to="/cart" className="nav-link cart-link" id="nav-cart">
                <FiShoppingCart size={16} />
                <span>Cart</span>
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>

              <Link to="/orders" className="nav-link" id="nav-orders">
                <FiPackage size={16} />
                <span>Orders</span>
              </Link>

              {isAdmin && (
                <Link to="/admin" className="nav-link admin-link" id="nav-admin">
                  <span>Admin</span>
                </Link>
              )}
            </>
          )}
        </div>

        {/* Auth Section */}
        <div className="navbar-auth">
          {isAuthenticated ? (
            <>
              <div className="user-info">
                <FiUser size={14} />
                <span>{user.name}</span>
                {isAdmin && <span className="badge badge-primary">Admin</span>}
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout} id="btn-logout">
                <FiLogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm" id="btn-login-nav">
              <FiLogIn size={14} />
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
