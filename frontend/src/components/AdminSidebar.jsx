import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, ListOrdered } from 'lucide-react';

const AdminSidebar = () => {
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
    </aside>
  );
};

export default AdminSidebar;
