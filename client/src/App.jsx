// ============================================
// App.jsx — Main Application with Routing
// Online Shopping Management System
// ============================================
import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Admin from './pages/Admin';
import API from './api/axios';

// Protected Route wrapper — redirects to login if not authenticated
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Admin Route wrapper — only allows admin users
function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

// Guest Route — redirects to home if already logged in
function GuestRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

// Inner App that uses AuthContext
function AppContent() {
  const { user, isAuthenticated } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  // Fetch cart count whenever user changes
  const fetchCartCount = async () => {
    if (!isAuthenticated || !user?.userId) {
      setCartCount(0);
      return;
    }
    try {
      const res = await API.get(`/cart/${user.userId}`);
      setCartCount(res.data.data.items.length);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    fetchCartCount();
  }, [isAuthenticated, user]);

  return (
    <>
      <Navbar cartCount={cartCount} />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home onCartUpdate={fetchCartCount} />} />

        {/* Guest-only Routes */}
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        {/* Protected Routes (logged-in users) */}
        <Route path="/cart" element={<ProtectedRoute><Cart onCartUpdate={fetchCartCount} /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><Checkout onCartUpdate={fetchCartCount} /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />

        {/* Admin-only Route */}
        <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />

        {/* 404 Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
