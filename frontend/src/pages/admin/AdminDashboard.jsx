import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  Users, 
  ShoppingCart, 
  Plus, 
  ListOrdered, 
  Sparkles, 
  TrendingUp, 
  RefreshCw, 
  AlertCircle 
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import AdminSidebar from '../../components/AdminSidebar';
import { formatINR } from '../../utils/formatCurrency';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setRefreshing(true);
      const data = await adminAPI.getDashboardStats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to retrieve live data from database.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return 'badge-pending';
      case 'Confirmed': return 'badge-confirmed';
      case 'Shipped': return 'badge-shipped';
      case 'Delivered': return 'badge-delivered';
      case 'Cancelled': return 'badge-cancelled';
      default: return 'badge-pending';
    }
  };

  return (
    <div className="admin-page-layout">
      {/* 1. Deep Charcoal Sidebar (duplicate logo removed, starts with Dashboard) */}
      <AdminSidebar />

      {/* 2. Main Workspace (Warm Ivory) */}
      <main className="admin-main-workspace">
        <div className="admin-workspace-inner">

          {/* Header Banner */}
          <div className="admin-welcome-card">
            <div>
              <div className="admin-pretitle-pill">
                <Sparkles size={14} className="gold-icon" />
                <span>Executive Management</span>
              </div>
              <h1 className="admin-page-title">
                Storefront Analytics & Overview
              </h1>
              <p className="admin-page-subtitle">
                Live database statistics, verified customer accounts, and real order tracking.
              </p>
            </div>

            <div className="admin-header-actions">
              <button 
                onClick={fetchStats} 
                disabled={refreshing} 
                className="btn btn-luxury-outline btn-sm"
                title="Refresh live metrics from database"
              >
                <RefreshCw size={14} className={refreshing ? "spin-icon" : ""} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
              <Link to="/admin/products" className="btn btn-luxury-primary btn-sm">
                <Plus size={15} /> <span>Manage Catalog</span>
              </Link>
              <Link to="/admin/orders" className="btn btn-luxury-outline btn-sm">
                <ListOrdered size={15} /> <span>Review Orders</span>
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="luxury-loading-state" style={{ minHeight: '300px' }}>
              <div className="luxury-spinner"></div>
              <p>Querying live store records from database...</p>
            </div>
          ) : error ? (
            <div className="luxury-empty-state" style={{ minHeight: '320px' }}>
              <AlertCircle size={44} style={{ color: 'var(--danger)', marginBottom: '0.75rem' }} />
              <h3 style={{ color: 'var(--danger)' }}>Database Access Error</h3>
              <p style={{ maxWidth: '440px', margin: '0.5rem auto 1.5rem auto' }}>{error}</p>
              <button onClick={fetchStats} className="btn btn-luxury-primary btn-sm">
                <RefreshCw size={14} /> <span>Retry Database Query</span>
              </button>
            </div>
          ) : (
            <>
              {/* 3. Dynamic KPI Cards Grid (Directly from SQLite Database) */}
              <div className="admin-kpi-grid">
                {/* Total Products (Dynamic Count from DB) */}
                <div className="admin-kpi-card">
                  <div className="kpi-card-header">
                    <span className="kpi-label">TOTAL PRODUCTS</span>
                    <div className="kpi-icon-box">
                      <Package size={20} className="gold-icon" />
                    </div>
                  </div>
                  <div className="kpi-value">{stats.total_products}</div>
                  <div className="kpi-hint">Live catalog inventory items</div>
                </div>

                {/* Registered Customers (Excludes Admins) */}
                <div className="admin-kpi-card">
                  <div className="kpi-card-header">
                    <span className="kpi-label">REGISTERED CUSTOMERS</span>
                    <div className="kpi-icon-box">
                      <Users size={20} className="gold-icon" />
                    </div>
                  </div>
                  <div className="kpi-value">{stats.total_customers}</div>
                  <div className="kpi-hint">Registered customer accounts</div>
                </div>

                {/* Total Orders (Includes all statuses) */}
                <div className="admin-kpi-card">
                  <div className="kpi-card-header">
                    <span className="kpi-label">TOTAL ORDERS</span>
                    <div className="kpi-icon-box">
                      <ShoppingCart size={20} className="gold-icon" />
                    </div>
                  </div>
                  <div className="kpi-value">{stats.total_orders}</div>
                  <div className="kpi-hint">Customer orders placed</div>
                </div>

                {/* Total Revenue (Excludes Cancelled Orders, formatted in INR) */}
                <div className="admin-kpi-card highlight-gold-border">
                  <div className="kpi-card-header">
                    <span className="kpi-label">TOTAL REVENUE</span>
                    <div className="kpi-icon-box gold-filled">
                      <TrendingUp size={20} />
                    </div>
                  </div>
                  <div className="kpi-value gold-text">{formatINR(stats.total_revenue)}</div>
                  <div className="kpi-hint">Net revenue (excludes cancelled)</div>
                </div>
              </div>

              {/* 4. Recent Customer Orders Table (Real DB Orders) */}
              <div className="admin-table-card">
                <div className="admin-table-card-header">
                  <div>
                    <h3 className="admin-table-title">Recent Customer Orders</h3>
                    <p className="admin-table-subtitle">Live customer orders from database, ordered newest first</p>
                  </div>
                  <Link to="/admin/orders" className="luxury-view-all-pill">
                    View All Orders →
                  </Link>
                </div>

                <div className="table-responsive">
                  <table className="custom-luxury-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recent_orders && stats.recent_orders.length > 0 ? (
                        stats.recent_orders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="font-semibold text-secondary">#{ord.id}</td>
                            <td>
                              <div className="customer-cell-name">{ord.customer_name || 'Customer'}</div>
                              {ord.phone_number && (
                                <div className="customer-cell-phone">{ord.phone_number}</div>
                              )}
                            </td>
                            <td className="text-muted">
                              {new Date(ord.created_at).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </td>
                            <td className="font-bold text-secondary">
                              {formatINR(ord.total_amount)}
                            </td>
                            <td>
                              <span className={`badge ${getStatusBadge(ord.status)}`}>
                                {ord.status}
                              </span>
                            </td>
                            <td>
                              <Link to="/admin/orders" className="table-action-link">
                                Details →
                              </Link>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                            No customer orders recorded in database yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
