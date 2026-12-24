import React from 'react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function WishlistDrawer() {
  const {
    wishlistOpen,
    setWishlistOpen,
    wishlistProducts,
    toggleWishlist,
    addToCart,
    formatPrice,
    openQuickView,
  } = useStore();

  if (!wishlistOpen) return null;

  return (
    <div
      className="drawer-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setWishlistOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist"
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <span className="section-label-sm">SAVED ITEMS</span>
            <h2>Your Wishlist ({wishlistProducts.length})</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
          >
            <X size={22} />
          </button>
        </div>

        <div className="drawer-body">
          {wishlistProducts.length === 0 ? (
            <div className="drawer-empty">
              <Heart size={42} strokeWidth={1.5} />
              <h3>No saved items yet</h3>
              <p>Tap the heart icon on any product to save it for later.</p>
            </div>
          ) : (
            wishlistProducts.map((item) => (
              <div key={item.id} className="cart-item">
                <img
                  src={item.image}
                  alt={item.name}
                  className="clickable"
                  onClick={() => {
                    setWishlistOpen(false);
                    openQuickView(item);
                  }}
                />
                <div className="cart-item-details">
                  <h4>{item.name}</h4>
                  <span className="cart-item-brand">{item.brand}</span>
                  <p className="cart-item-price">{formatPrice(item.priceInr)}</p>
                  <div className="cart-item-actions">
                    <button
                      type="button"
                      className="move-cart-btn"
                      onClick={() => {
                        addToCart(item, 1);
                      }}
                    >
                      <ShoppingBag size={13} /> Add to Cart
                    </button>
                    <button
                      type="button"
                      className="remove-cart-item"
                      onClick={() => toggleWishlist(item)}
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
