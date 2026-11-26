import React, { Component } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Footer from './components/Footer';
import { useAuth } from './context/AuthContext';

// Safe Error Boundary to prevent blank white screens
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('UI Render Error caught by boundary:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '3rem 1.5rem', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem' }}>Something went wrong</h2>
          <p style={{ color: '#64748b', marginBottom: '1.5rem', maxWidth: '480px' }}>
            An unexpected error occurred while rendering the page.
          </p>
          <button 
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            className="btn btn-primary"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Customer Pages
import Home from './pages/Home';
import CustomerDashboard from './pages/CustomerDashboard';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import MyProfile from './pages/MyProfile';
import Wishlist from './pages/Wishlist';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageProducts from './pages/admin/ManageProducts';
import ManageOrders from './pages/admin/ManageOrders';

import './App.css';

function App() {
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuth();
  const isAuthSplitPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <ErrorBoundary>
      <div className="app-layout">
        <Navbar />
        <Toast />
        <main className={isAuthSplitPage ? "main-content-login" : "main-content"}>
          <Routes>
            {/* Public Storefront vs Customer Dashboard:
                - Before login: public homepage with promotional hero section
                - After customer login: dedicated customer shopping dashboard
                - After admin login: redirect to admin control center */}
            <Route 
              path="/" 
              element={
                isAuthenticated ? (
                  isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />
                ) : (
                  <Home />
                )
              } 
            />

            {/* Dedicated Customer Shopping Dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute customerOnly={true}>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            
            {/* Authentication Routes (Redirect if already logged in) */}
            <Route 
              path="/login" 
              element={
                isAuthenticated ? (
                  isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />
                ) : (
                  <Login />
                )
              } 
            />
            <Route 
              path="/register" 
              element={
                isAuthenticated ? (
                  isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />
                ) : (
                  <Register />
                )
              } 
            />
            <Route path="/admin/login" element={<Navigate to="/login" replace />} />

            {/* Customer Protected Routes */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-orders"
              element={
                <ProtectedRoute>
                  <MyOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <MyProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes (Role-Based Access Control) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute adminOnly={true}>
                  <ManageProducts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute adminOnly={true}>
                  <ManageOrders />
                </ProtectedRoute>
              }
            />

            {/* Fallback route */}
            <Route 
              path="*" 
              element={
                isAuthenticated ? (
                  isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
          </Routes>
        </main>
        {!isAuthSplitPage && <Footer />}
      </div>
    </ErrorBoundary>
  );
}

export default App;
