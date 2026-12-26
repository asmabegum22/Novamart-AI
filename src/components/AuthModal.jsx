import React, { useState } from 'react';
import { X, Loader2, LogOut, Package, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { loginUser, signupUser } from '../services/authService.js';

export function AuthModal() {
  const {
    authModal,
    setAuthModal,
    setSession,
    user,
    logout,
    orders,
    formatPrice,
    setAdminOpen,
  } = useStore();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!authModal) return null;

  const currentMode = authModal === 'account' ? 'account' : authModal || mode;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const session =
        currentMode === 'login'
          ? await loginUser({ username: form.username, password: form.password })
          : await signupUser({
              firstName: form.firstName,
              lastName: form.lastName,
              email: form.email,
              password: form.password,
            });
      setSession(session);
      setAuthModal(null);
      setForm({ username: '', firstName: '', lastName: '', email: '', password: '' });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => {
    setForm((prev) => ({
      ...prev,
      username: email,
      password,
    }));
  };

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAuthModal(null);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Account authentication"
    >
      <div className="auth-modal">
        <button
          type="button"
          className="modal-close-btn"
          onClick={() => setAuthModal(null)}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {currentMode === 'account' && user ? (
          <div className="account-view">
            <span className="section-label-sm">MY ACCOUNT</span>
            <h2>
              Hello, {user.firstName} {user.lastName}
            </h2>
            <p className="account-meta">
              {user.email} ·{' '}
              <span className="auth-mode-badge">
                <ShieldCheck size={12} /> Verified Member
              </span>
            </p>

            <div className="order-history-section">
              <h3>
                <Package size={16} /> Order History ({orders.length})
              </h3>
              {orders.length === 0 ? (
                <p className="muted-sm">No orders placed yet. Try checking out from your cart!</p>
              ) : (
                <div className="order-history-list">
                  {orders.slice(0, 5).map((ord) => (
                    <div key={ord.id} className="order-history-card">
                      <div>
                        <strong>{ord.id}</strong>
                        <span>
                          {new Date(ord.date).toLocaleDateString()} · {ord.items.length} item(s)
                        </span>
                      </div>
                      <div className="order-history-right">
                        <strong>{formatPrice(ord.totalInr)}</strong>
                        <span className="status-tag">{ord.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {user.role === 'admin' && (
              <button
                type="button"
                className="primary-btn full-w"
                style={{ marginBottom: 10 }}
                onClick={() => {
                  setAuthModal(null);
                  setAdminOpen(true);
                }}
              >
                <LayoutDashboard size={15} /> Open Admin Dashboard
              </button>
            )}

            <button type="button" className="secondary-btn logout-btn" onClick={logout}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        ) : (
          <div>
            <span className="section-label-sm">
              {currentMode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}
            </span>
            <h2>{currentMode === 'login' ? 'Sign In to NOVAMART' : 'Join NOVAMART AI'}</h2>

            {currentMode === 'login' && (
              <div className="demo-creds-box">
                <span>
                  Demo: <code>demo@novamart.ai</code> / <code>demo1234</code>
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" onClick={() => fillDemo('demo@novamart.ai', 'demo1234')}>
                    Shopper
                  </button>
                  <button type="button" onClick={() => fillDemo('admin@novamart.ai', 'admin1234')}>
                    Admin
                  </button>
                </div>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              {currentMode === 'login' ? (
                <label>
                  Username or Email
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="emilys"
                    required
                  />
                </label>
              ) : (
                <>
                  <div className="form-grid-2">
                    <label>
                      First Name
                      <input
                        type="text"
                        value={form.firstName}
                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                        placeholder="Aarav"
                        required
                      />
                    </label>
                    <label>
                      Last Name
                      <input
                        type="text"
                        value={form.lastName}
                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                        placeholder="Sharma"
                      />
                    </label>
                  </div>
                  <label>
                    Email Address
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="aarav@example.com"
                      required
                    />
                  </label>
                </>
              )}

              <label>
                Password
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </label>

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="primary-btn full-w" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={16} className="spin" /> Please wait...
                  </>
                ) : currentMode === 'login' ? (
                  'Sign In'
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <p className="auth-switch">
              {currentMode === 'login' ? (
                <>
                  New to NOVAMART AI?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setMode('signup');
                      setAuthModal('signup');
                    }}
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setMode('login');
                      setAuthModal('login');
                    }}
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
