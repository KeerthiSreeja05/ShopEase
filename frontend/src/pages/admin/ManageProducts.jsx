import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Plus, Edit, Trash2, Search, ArrowLeft, X, Check, AlertCircle } from 'lucide-react';
import { adminAPI, productAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import AdminSidebar from '../../components/AdminSidebar';
import { formatINR } from '../../utils/formatCurrency';

const ManageProducts = () => {
  const { showNotification } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category_id: '',
    image_url: '',
    stock_quantity: '',
    is_featured: false,
  });
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Quick Stock Editing State
  const [editingStockId, setEditingStockId] = useState(null);
  const [quickStockVal, setQuickStockVal] = useState('');

  const loadData = async () => {
    try {
      const [prods, cats] = await Promise.all([
        productAPI.getProducts(),
        productAPI.getCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      console.error('Failed to load products/categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category_id: categories[0]?.id || '',
      image_url: '',
      stock_quantity: '20',
      is_featured: false,
    });
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      description: prod.description,
      price: prod.price.toString(),
      category_id: prod.category_id,
      image_url: prod.image_url,
      stock_quantity: prod.stock_quantity.toString(),
      is_featured: prod.is_featured || false,
    });
    setModalError('');
    setModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    const priceNum = parseFloat(formData.price);
    const stockNum = parseInt(formData.stock_quantity, 10);
    const catIdNum = parseInt(formData.category_id, 10);

    if (isNaN(priceNum) || priceNum <= 0) {
      setModalError('Price must be a valid positive number.');
      return;
    }
    if (isNaN(stockNum) || stockNum < 0) {
      setModalError('Stock quantity must be a non-negative integer.');
      return;
    }

    setModalSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: priceNum,
        category_id: catIdNum,
        image_url: formData.image_url.trim(),
        stock_quantity: stockNum,
        is_featured: Boolean(formData.is_featured),
      };

      if (editingProduct) {
        await adminAPI.updateProduct(editingProduct.id, payload);
        showNotification(`Product "${payload.name}" updated successfully!`, 'success');
      } else {
        await adminAPI.createProduct(payload);
        showNotification(`Product "${payload.name}" added to catalog!`, 'success');
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setModalError(err.message || 'Operation failed.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) {
      return;
    }
    try {
      await adminAPI.deleteProduct(id);
      showNotification(`Product "${name}" deleted.`, 'info');
      await loadData();
    } catch (err) {
      showNotification(err.message || 'Failed to delete product', 'error');
    }
  };

  const handleQuickStockUpdate = async (id) => {
    const newStock = parseInt(quickStockVal, 10);
    if (isNaN(newStock) || newStock < 0) {
      showNotification('Stock must be a positive integer', 'error');
      return;
    }
    try {
      await adminAPI.updateStock(id, newStock);
      showNotification('Stock updated', 'success');
      setEditingStockId(null);
      await loadData();
    } catch (err) {
      showNotification(err.message || 'Stock update failed', 'error');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-page-layout">
      <AdminSidebar />
      <main className="admin-main-workspace">
        <div className="admin-workspace-inner">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--secondary)' }}>
                Product Catalog Management
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Add, update, adjust stock, or remove products ({filteredProducts.length} items)
              </p>
            </div>

            <button onClick={openAddModal} className="btn btn-luxury-primary">
              <Plus size={16} /> <span>Add New Product</span>
            </button>
          </div>

      {/* Filter and Search Bar */}
      <div style={{ background: '#ffffff', padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="Search by product title or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
            style={{ paddingLeft: '2.5rem' }}
          />
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
      </div>

      {/* Products Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          Loading products table...
        </div>
      ) : (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock Quantity</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  {/* Thumbnail & Title */}
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <img
                        src={p.image_url}
                        alt={p.name}
                        style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', background: '#f1f5f9' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--secondary)' }}>{p.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: #{p.id}</div>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td>
                    <span className="badge badge-customer">
                      {p.category?.name || 'Uncategorized'}
                    </span>
                  </td>

                  {/* Price */}
                  <td style={{ fontWeight: 700, color: 'var(--secondary)' }}>
                    {formatINR(p.price)}
                  </td>

                  {/* Stock Quantity & Quick Edit */}
                  <td>
                    {editingStockId === p.id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <input
                          type="number"
                          value={quickStockVal}
                          onChange={(e) => setQuickStockVal(e.target.value)}
                          style={{ width: '65px', padding: '0.2rem 0.4rem', border: '1px solid var(--border)', borderRadius: '4px' }}
                        />
                        <button onClick={() => handleQuickStockUpdate(p.id)} style={{ color: 'var(--success)' }}>
                          <Check size={16} />
                        </button>
                        <button onClick={() => setEditingStockId(null)} style={{ color: 'var(--danger)' }}>
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className={`badge ${p.stock_quantity <= 0 ? 'badge-cancelled' : p.stock_quantity <= 5 ? 'badge-pending' : 'badge-delivered'}`}>
                          {p.stock_quantity} in stock
                        </span>
                        <button
                          onClick={() => {
                            setEditingStockId(p.id);
                            setQuickStockVal(p.stock_quantity.toString());
                          }}
                          style={{ fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'underline' }}
                        >
                          edit
                        </button>
                      </div>
                    )}
                  </td>

                  {/* Featured */}
                  <td>
                    {p.is_featured ? (
                      <span className="badge badge-featured">Yes</span>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>No</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => openEditModal(p)}
                        className="btn btn-secondary btn-sm"
                        title="Edit product"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--danger)', borderColor: 'var(--border)' }}
                        title="Delete product"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Add / Edit Modal */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '540px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '2rem',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--secondary)' }}>
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div
                style={{
                  background: 'var(--danger-bg)',
                  color: 'var(--danger)',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem',
                  fontSize: '0.85rem',
                }}
              >
                {modalError}
              </div>
            )}

            <form onSubmit={handleModalSubmit}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Wireless Bluetooth Noise-Cancelling Headphones"
                  className="form-control"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    required
                    className="form-control"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="1499.00"
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    placeholder="25"
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: '1.8rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    Mark as Featured Product
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL *</label>
                <input
                  type="url"
                  required
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed specifications and craftsmanship features..."
                  className="form-control"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-luxury-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="btn btn-luxury-primary"
                >
                  {modalSubmitting ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </div>
      </main>
    </div>
  );
};

export default ManageProducts;
