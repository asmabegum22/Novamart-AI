import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Tag,
  Truck,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { API_CONFIG } from '../services/config.js';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSummary,
    formatPrice,
    updateCartQuantity,
    removeFromCart,
    appliedPromo,
    applyPromoCode,
    clearPromo,
    setCheckoutOpen,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState(null);

  if (!cartOpen) return null;

  const handlePromo = (e) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMsg(res);
    if (res.ok) setPromoInput('');
  };

  const progress = Math.min(
    100,
    (cartSummary.subtotalInr / API_CONFIG.freeShippingThresholdInr) * 100
  );

  return (
    <div
      className="drawer-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <span className="section-label-sm">YOUR SHOPPING</span>
            <h2>Shopping Cart ({cartSummary.itemCount})</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping cart"
          >
            <X size={22} />
          </button>
        </div>

        {cart.length > 0 && (
          <div className="shipping-progress-box">
            <div className="shipping-progress-label">
              <Truck size={14} />
              {cartSummary.freeShippingRemainingInr > 0 ? (
                <span>
                  Add <strong>{formatPrice(cartSummary.freeShippingRemainingInr)}</strong>{' '}
                  more for <strong>free shipping</strong>
                </span>
              ) : (
                <span className="unlocked">You unlocked free express shipping!</span>
              )}
            </div>
            <div className="shipping-progress-track">
              <div className="shipping-progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="drawer-empty">
              <ShoppingBag size={42} strokeWidth={1.5} />
              <h3>Your cart is empty</h3>
              <p>Discover something intelligent and add it here.</p>
              <button
                type="button"
                className="primary-btn"
                onClick={() => setCartOpen(false)}
              >
                Explore Products
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} />
                <div className="cart-item-details">
                  <h4>{item.name}</h4>
                  <span className="cart-item-brand">{item.brand}</span>
                  <p className="cart-item-price">{formatPrice(item.priceInr)}</p>
                  <div className="cart-item-actions">
                    <div className="quantity-controls compact">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="remove-cart-item"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-summary">
            <form className="promo-form" onSubmit={handlePromo}>
              <div className="promo-input-wrap">
                <Tag size={14} />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (NOVA10, SAVE20)"
                  aria-label="Promo code"
                />
              </div>
              <button type="submit" className="promo-apply-btn">
                Apply
              </button>
            </form>
            {promoMsg && (
              <p className={`promo-msg ${promoMsg.ok ? 'ok' : 'err'}`}>
                {promoMsg.message}
              </p>
            )}
            {appliedPromo && (
              <div className="applied-promo-chip">
                <span>Code: <strong>{appliedPromo}</strong></span>
                <button type="button" onClick={clearPromo} aria-label="Remove promo code">
                  <X size={13} />
                </button>
              </div>
            )}

            <div className="summary-lines">
              <div>
                <span>Subtotal</span>
                <span>{formatPrice(cartSummary.subtotalInr)}</span>
              </div>
              {cartSummary.discountInr > 0 && (
                <div className="discount-line">
                  <span>Discount ({appliedPromo})</span>
                  <span>−{formatPrice(cartSummary.discountInr)}</span>
                </div>
              )}
              <div>
                <span>Shipping</span>
                <span>
                  {cartSummary.shippingInr === 0
                    ? 'FREE'
                    : formatPrice(cartSummary.shippingInr)}
                </span>
              </div>
              <div className="summary-grand-total">
                <strong>Total</strong>
                <strong>{formatPrice(cartSummary.totalInr)}</strong>
              </div>
            </div>

            <button
              type="button"
              className="checkout-btn"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="continue-shopping"
              onClick={() => setCartOpen(false)}
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
