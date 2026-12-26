import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Heart,
  Sparkles,
  User,
  Menu,
  X,
  Globe,
  Scale,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { CURRENCY_META } from '../services/config.js';

export function Navbar() {
  const {
    cartSummary,
    wishlistIds,
    compareIds,
    currency,
    setCurrency,
    user,
    setCartOpen,
    setWishlistOpen,
    setCompareOpen,
    setAssistantOpen,
    setAuthModal,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '#home', label: 'Home' },
    { href: '#categories', label: 'Categories' },
    { href: '#products', label: 'Products' },
    { href: '#features', label: 'AI Features' },
  ];

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <a href="#home" className="logo" aria-label="NOVAMART AI Home">
        NOVA<span>MART</span>
        <em className="logo-badge">AI</em>
      </a>

      <nav className={`main-nav ${mobileMenuOpen ? 'open' : ''}`} aria-label="Primary">
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setMobileMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
        <div className="mobile-currency-wrap">
          <Globe size={15} />
          <select
            aria-label="Select currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {Object.values(CURRENCY_META).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {!user && (
          <div className="mobile-auth-wrap">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthModal('login');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthModal('signup');
              }}
            >
              Sign Up
            </button>
          </div>
        )}
      </nav>

      <div className="nav-actions">
        <div className="currency-picker desktop-only" title="Live exchange rate currency">
          <Globe size={14} />
          <select
            aria-label="Select display currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {Object.values(CURRENCY_META).map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="icon-nav-btn ai-nav-btn"
          onClick={() => setAssistantOpen(true)}
          aria-label="Open AI shopping assistant"
          title="AI Assistant"
        >
          <Sparkles size={16} />
          <span className="btn-label-lg">AI Assist</span>
        </button>

        {compareIds.length > 0 && (
          <button
            type="button"
            className="icon-nav-btn"
            onClick={() => setCompareOpen(true)}
            aria-label={`Compare ${compareIds.length} products`}
            title="Compare products"
          >
            <Scale size={16} />
            <span className="nav-pill-count">{compareIds.length}</span>
          </button>
        )}

        <button
          type="button"
          className="icon-nav-btn"
          onClick={() => setWishlistOpen(true)}
          aria-label={`Open wishlist (${wishlistIds.length} saved)`}
          title="Wishlist"
        >
          <Heart size={16} />
          {wishlistIds.length > 0 && (
            <span className="nav-pill-count">{wishlistIds.length}</span>
          )}
        </button>

        <button
          type="button"
          className="cart-btn"
          onClick={() => setCartOpen(true)}
          aria-label={`Open shopping cart (${cartSummary.itemCount} items)`}
        >
          <ShoppingCart size={16} />
          <span className="btn-label-sm">Cart</span>
          <span id="cartCount">{cartSummary.itemCount}</span>
        </button>

        {user ? (
          <button
            type="button"
            className="account-btn"
            onClick={() => setAuthModal('account')}
            aria-label="Open account menu"
          >
            <User size={15} />
            <span>{user.firstName}</span>
          </button>
        ) : (
          <div className="auth-btn-group">
            <button
              type="button"
              className="login-btn"
              onClick={() => setAuthModal('login')}
            >
              Login
            </button>
            <button
              type="button"
              className="signup-btn"
              onClick={() => setAuthModal('signup')}
            >
              Sign Up
            </button>
          </div>
        )}

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
