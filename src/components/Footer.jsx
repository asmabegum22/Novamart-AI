import React from 'react';
import { useStore } from '../context/StoreContext.jsx';

export function Footer() {
  const {
    setAssistantOpen,
    setVisualSearchOpen,
    setCompareOpen,
    setWishlistOpen,
    setCartOpen,
  } = useStore();

  return (
    <footer className="premium-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <h2>
            NOVA<span>MART AI</span>
          </h2>
          <p>
            Discover smarter. Shop better. Experience more. Your destination
            for a more intelligent shopping experience.
          </p>
          <div className="footer-socials">
            <a href="#home" aria-label="Instagram">IG</a>
            <a href="#home" aria-label="Facebook">FB</a>
            <a href="#home" aria-label="LinkedIn">IN</a>
            <a href="#home" aria-label="YouTube">YT</a>
          </div>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#products">Trending Products</a>
          <a href="#features">AI Features</a>
        </div>

        <div className="footer-column">
          <h3>Smart Tools</h3>
          <button type="button" onClick={() => setAssistantOpen(true)}>
            AI Shopping Assistant
          </button>
          <button type="button" onClick={() => setVisualSearchOpen(true)}>
            Visual Product Search
          </button>
          <button type="button" onClick={() => setCompareOpen(true)}>
            Price Comparison
          </button>
          <button type="button" onClick={() => setWishlistOpen(true)}>
            Saved Wishlist
          </button>
        </div>

        <div className="footer-column">
          <h3>Customer Support</h3>
          <button type="button" onClick={() => setAssistantOpen(true)}>
            Shopping Assistance
          </button>
          <a href="#products">Product Information</a>
          <button type="button" onClick={() => setCartOpen(true)}>
            Shopping Cart
          </button>
          <a href="mailto:support@novamart.ai">Contact Us</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 NOVAMART AI. All rights reserved.</p>
        <p>Designed for a smarter shopping experience.</p>
      </div>
    </footer>
  );
}
