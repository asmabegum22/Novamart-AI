import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Plus,
  Trash2,
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  LayoutDashboard,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import {
  fetchAdminStats,
  fetchAdminOrders,
  updateOrderStatus,
  createProductAdmin,
  deleteProductAdmin,
} from '../services/productService.js';

export function AdminDashboardModal() {
  const {
    adminOpen,
    setAdminOpen,
    user,
    token,
    products,
    upsertProductInState,
    removeProductFromState,
    formatPrice,
    showToast,
  } = useStore();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);
  const [newProd, setNewProd] = useState({
    name: '',
    brand: '',
    category: 'electronics',
    priceInr: '',
    oldPriceInr: '',
    stock: '20',
    image: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);

  const loadAdmin = useCallback(async () => {
    if (!token || user?.role !== 'admin') return;
    try {
      const [s, o] = await Promise.all([
        fetchAdminStats(token),
        fetchAdminOrders(token),
      ]);
      setStats(s);
      setAdminOrders(o);
    } catch (err) {
      showToast(err.message || 'Could not load dashboard data', 'error');
    }
  }, [token, user, showToast]);

  useEffect(() => {
    if (adminOpen && user?.role === 'admin') {
      loadAdmin();
    }
  }, [adminOpen, user, loadAdmin]);

  if (!adminOpen || user?.role !== 'admin') return null;

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const updated = await updateOrderStatus(orderId, nextStatus, token);
      setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order ${orderId} updated to ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createProductAdmin(
        {
          ...newProd,
          priceInr: Number(newProd.priceInr),
          oldPriceInr: Number(newProd.oldPriceInr || newProd.priceInr),
          stock: Number(newProd.stock || 15),
        },
        token
      );
      upsertProductInState(created);
      setNewProd({
        name: '',
        brand: '',
        category: 'electronics',
        priceInr: '',
        oldPriceInr: '',
        stock: '20',
        image: '',
        description: '',
      });
      showToast(`Added "${created.name}" to store catalog`, 'success');
      loadAdmin();
      setTab('products');
    } catch (err) {
      showToast(err.message || 'Could not add product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (prod) => {
    try {
      await deleteProductAdmin(prod.id, token);
      removeProductFromState(prod.id);
      showToast(`Deleted "${prod.name}"`, 'info');
      loadAdmin();
    } catch (err) {
      showToast(err.message || 'Could not delete product', 'error');
    }
  };

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAdminOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="adminDashTitle"
    >
      <div className="wide-modal admin-modal">
        <div className="modal-header-row">
          <div>
            <span className="section-label-sm">
              <LayoutDashboard size={12} /> STORE MANAGEMENT
            </span>
            <h2 id="adminDashTitle">Admin Dashboard</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => setAdminOpen(false)}
            aria-label="Close admin dashboard"
          >
            <X size={22} />
          </button>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={tab === 'overview' ? 'active' : ''}
            onClick={() => setTab('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            className={tab === 'orders' ? 'active' : ''}
            onClick={() => setTab('orders')}
          >
            Orders ({adminOrders.length})
          </button>
          <button
            type="button"
            className={tab === 'products' ? 'active' : ''}
            onClick={() => setTab('products')}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            className={tab === 'add' ? 'active' : ''}
            onClick={() => setTab('add')}
          >
            <Plus size={13} /> Add Product
          </button>
        </div>

        {tab === 'overview' && (
          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <IndianRupee size={20} />
              <span>Total Revenue</span>
              <strong>{formatPrice(stats?.revenueInr || 0)}</strong>
            </div>
            <div className="admin-stat-card">
              <ShoppingBag size={20} />
              <span>Orders Placed</span>
              <strong>{stats?.ordersCount ?? 0}</strong>
            </div>
            <div className="admin-stat-card">
              <Package size={20} />
              <span>Catalog Products</span>
              <strong>{stats?.productsCount ?? products.length}</strong>
            </div>
            <div className="admin-stat-card">
              <Users size={20} />
              <span>Customers</span>
              <strong>{stats?.customersCount ?? 0}</strong>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="admin-list">
            {adminOrders.length === 0 ? (
              <p className="muted-sm">No orders placed yet.</p>
            ) : (
              adminOrders.map((ord) => (
                <div key={ord.id} className="admin-order-row">
                  <div>
                    <strong>{ord.id}</strong>
                    <span>
                      {ord.shippingAddress.fullName} · {ord.shippingAddress.city} ·{' '}
                      {ord.items.length} item(s)
                    </span>
                  </div>
                  <div className="admin-order-controls">
                    <strong>{formatPrice(ord.totalInr)}</strong>
                    <select
                      value={ord.status}
                      onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                      aria-label={`Order status for ${ord.id}`}
                    >
                      {['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'products' && (
          <div className="admin-list">
            {products.map((p) => (
              <div key={p.id} className="admin-product-row">
                <img src={p.image} alt={p.name} />
                <div className="admin-prod-info">
                  <strong>{p.name}</strong>
                  <span>
                    {p.brand} · {p.displayCategory} · Stock: {p.stock}
                  </span>
                </div>
                <div className="admin-order-controls">
                  <strong>{formatPrice(p.priceInr)}</strong>
                  <button
                    type="button"
                    className="remove-cart-item"
                    onClick={() => handleDeleteProduct(p)}
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'add' && (
          <form className="checkout-form" onSubmit={handleAddProduct}>
            <div className="form-grid-2">
              <label>
                Product Name *
                <input
                  type="text"
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="Ceramic Desk Vase"
                  required
                />
              </label>
              <label>
                Brand
                <input
                  type="text"
                  value={newProd.brand}
                  onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                  placeholder="Kora Living"
                />
              </label>
            </div>
            <div className="form-grid-3">
              <label>
                Category
                <select
                  className="admin-select"
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                >
                  <option value="fashion">Fashion</option>
                  <option value="electronics">Electronics</option>
                  <option value="home">Home & Living</option>
                  <option value="beauty">Beauty</option>
                </select>
              </label>
              <label>
                Price (₹) *
                <input
                  type="number"
                  min="99"
                  value={newProd.priceInr}
                  onChange={(e) => setNewProd({ ...newProd, priceInr: e.target.value })}
                  placeholder="1499"
                  required
                />
              </label>
              <label>
                Stock
                <input
                  type="number"
                  min="0"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                />
              </label>
            </div>
            <label>
              Image URL (optional)
              <input
                type="url"
                value={newProd.image}
                onChange={(e) => setNewProd({ ...newProd, image: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </label>
            <label>
              Description
              <input
                type="text"
                value={newProd.description}
                onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                placeholder="Short product description"
              />
            </label>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Add Product to Catalog'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
