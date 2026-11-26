import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute component:
 * - Redirects unauthenticated users to /login
 * - For adminOnly routes, redirects non-admin users to /dashboard or /login
 * - For customerOnly routes (like /dashboard), redirects admins to /admin
 */
const ProtectedRoute = ({ children, adminOnly = false, customerOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Authenticating session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If route is adminOnly but user is customer -> redirect to customer dashboard
  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // If route is customerOnly (e.g. /dashboard) but user is admin -> redirect to admin panel
  if (customerOnly && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default ProtectedRoute;
