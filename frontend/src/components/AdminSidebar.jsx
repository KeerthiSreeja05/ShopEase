import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ListOrdered, LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className="admin-luxury-sidebar">
      {/* Navigation Links starting directly with Dashboard */}
      <nav className="admin-sidebar-nav">
        <div className="admin-nav-section-label">Navigation</div>
        <NavLink
          to="/admin"
          end
          className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/admin/products"
          className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
        >
          <Package size={18} />
          <span>Manage Products</span>
        </NavLink>

        <NavLink
          to="/admin/orders"
          className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
        >
          <ListOrdered size={18} />
          <span>Manage Orders</span>
        </NavLink>
      </nav>

      {/* Footer Actions */}
      <div className="admin-sidebar-footer">
        <div className="admin-user-info">
          <div className="admin-user-name">{user?.full_name || 'Administrator'}</div>
          <div className="admin-user-email">{user?.email}</div>
        </div>

        <NavLink to="/" className="admin-storefront-link">
          <ArrowLeft size={14} />
          <span>View Public Store</span>
        </NavLink>

        <button onClick={handleLogout} className="admin-logout-btn">
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
