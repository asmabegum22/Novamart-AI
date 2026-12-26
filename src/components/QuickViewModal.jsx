import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Star,
  Heart,
  Scale,
  ShoppingBag,
  Check,
  ShieldCheck,
  Truck,
  Sparkles,
  Minus,
  Plus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    openQuickView,
    products,
    formatPrice,
    addToCart,
    wishlistIds,
    toggleWishlist,
    compareIds,
    toggleCompare,
    addReview,
    user,
  } = useStore();

  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState('');
  const [added, setAdded] = useState(false);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);

  useEffect(() => {
    if (quickViewProduct) {
      setQty(1);
      setActiveImg(quickViewProduct.image);
      setAdded(false);
      setRevName(user ? `${user.firstName} ${user.lastName}`.trim() : '');
      setRevRating(5);
      setRevComment('');
    }
  }, [quickViewProduct, user]);

  const similarProducts = useMemo(() => {
    if (!quickViewProduct) return [];
    return products
      .filter((p) => p.category === quickViewProduct.category && p.id !== quickViewProduct.id)
      .slice(0, 3);
  }, [quickViewProduct, products]);

  if (!quickViewProduct) return null;

  const isWishlisted = wishlistIds.includes(quickViewProduct.id);
  const isCompared = compareIds.includes(quickViewProduct.id);
  const gallery =
    quickViewProduct.images?.length > 0
      ? quickViewProduct.images
      : [quickViewProduct.image];

  const handleAdd = () => {
    addToCart(quickViewProduct, qty);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      closeQuickView();
    }, 650);
  };

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeQuickView();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickViewTitle"
    >
      <div className="quick-view-modal">
        <button
          type="button"
          className="modal-close-btn"
          onClick={closeQuickView}
          aria-label="Close product preview"
        >
          <X size={20} />
        </button>

        <div className="quick-view-content">
          <div className="quick-view-gallery">
            <div className="quick-view-image">
              <img src={activeImg || quickViewProduct.image} alt={quickViewProduct.name} />
              {quickViewProduct.discountPercentage > 0 && (
                <span className="discount-badge">
                  {quickViewProduct.discountPercentage}% OFF
                </span>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="gallery-thumbs">
                {gallery.slice(0, 4).map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`thumb-btn ${activeImg === src ? 'active' : ''}`}
                    onClick={() => setActiveImg(src)}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={src} alt={`${quickViewProduct.name} thumbnail ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="quick-view-details">
            <div className="qv-meta-top">
              <span className="product-category">{quickViewProduct.displayCategory}</span>
              <span className="stock-pill">
                {quickViewProduct.stock > 0
                  ? `In Stock (${quickViewProduct.stock})`
                  : 'Low Stock'}
              </span>
            </div>

            <h2 id="quickViewTitle">{quickViewProduct.name}</h2>
            <p className="qv-brand">by {quickViewProduct.brand} · SKU: {quickViewProduct.sku}</p>

            <div className="product-rating">
              <div className="stars-inline">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={15}
                    fill={star <= Math.round(quickViewProduct.rating) ? '#D39A42' : 'none'}
                    color="#D39A42"
                  />
                ))}
              </div>
              <strong>{quickViewProduct.rating.toFixed(1)}</strong>
              <span>({quickViewProduct.reviewsCount} reviews)</span>
            </div>

            <div className="product-price qv-price">
              <strong>{formatPrice(quickViewProduct.priceInr)}</strong>
              {quickViewProduct.oldPriceInr > quickViewProduct.priceInr && (
                <del>{formatPrice(quickViewProduct.oldPriceInr)}</del>
              )}
            </div>

            <p className="quick-view-description">{quickViewProduct.description}</p>

            {/* AI Match Score Breakdown */}
            <div className="qv-match-box">
              <div className="qv-match-head">
                <span>
                  <Sparkles size={14} /> AI Match Score
                </span>
                <strong>{quickViewProduct.matchScore}%</strong>
              </div>
              <div className="match-bars">
                {[
                  { label: 'Budget Fit', val: quickViewProduct.matchBreakdown.budget },
                  { label: 'Rating Quality', val: quickViewProduct.matchBreakdown.rating },
                  { label: 'Value & Savings', val: quickViewProduct.matchBreakdown.discount },
                ].map((bar) => (
                  <div key={bar.label} className="match-bar-row">
                    <span>{bar.label}</span>
                    <div className="match-track">
                      <div className="match-fill" style={{ width: `${bar.val}%` }} />
                    </div>
                    <em>{bar.val}%</em>
                  </div>
                ))}
              </div>
            </div>

            <div className="qv-trust-row">
              <span><Truck size={14} /> {quickViewProduct.shipping}</span>
              <span><ShieldCheck size={14} /> {quickViewProduct.warranty}</span>
            </div>

            <div className="qv-purchase-row">
              <div className="quantity-controls" aria-label="Quantity selector">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span aria-live="polite">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className={`quick-view-add-cart ${added ? 'added' : ''}`}
                onClick={handleAdd}
                disabled={added}
              >
                {added ? (
                  <>
                    <Check size={17} /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag size={16} /> Add to Cart ·{' '}
                    {formatPrice(quickViewProduct.priceInr * qty)}
                  </>
                )}
              </button>
            </div>

            <div className="qv-secondary-actions">
              <button
                type="button"
                className={`qv-util-btn ${isWishlisted ? 'active' : ''}`}
                onClick={() => toggleWishlist(quickViewProduct)}
              >
                <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
                {isWishlisted ? 'Wishlisted' : 'Save to Wishlist'}
              </button>
              <button
                type="button"
                className={`qv-util-btn ${isCompared ? 'active' : ''}`}
                onClick={() => toggleCompare(quickViewProduct)}
              >
                <Scale size={15} />
                {isCompared ? 'In Compare' : 'Add to Compare'}
              </button>
            </div>
          </div>
        </div>

        {/* Reviews & Similar Items */}
        <div className="qv-bottom-sections">
          <div className="qv-reviews">
            <h3>Customer Reviews ({quickViewProduct.reviewsCount})</h3>
            <div className="review-list">
              {(quickViewProduct.reviews || []).slice(0, 4).map((rev, idx) => (
                <div key={rev.id || idx} className="review-card">
                  <div className="review-head">
                    <strong>{rev.reviewerName}</strong>
                    <span>{'★'.repeat(Math.round(rev.rating || 5))}</span>
                  </div>
                  <p>{rev.comment}</p>
                </div>
              ))}
            </div>

            <form
              className="write-review-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!revName.trim() || !revComment.trim()) return;
                setRevSubmitting(true);
                try {
                  await addReview(quickViewProduct.id, {
                    reviewerName: revName.trim(),
                    rating: revRating,
                    comment: revComment.trim(),
                  });
                  setRevComment('');
                  setRevRating(5);
                } finally {
                  setRevSubmitting(false);
                }
              }}
            >
              <h4>Write a Review</h4>
              <div className="review-form-row">
                <input
                  type="text"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Your name"
                  required
                />
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  aria-label="Rating"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience..."
                required
              />
              <button type="submit" className="secondary-btn sm" disabled={revSubmitting}>
                {revSubmitting ? 'Posting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          {similarProducts.length > 0 && (
            <div className="qv-similar">
              <h3>Similar Recommendations</h3>
              <div className="similar-grid">
                {similarProducts.map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    className="similar-card"
                    onClick={() => openQuickView(sim)}
                  >
                    <img src={sim.image} alt={sim.name} />
                    <div>
                      <strong>{sim.name}</strong>
                      <span>{formatPrice(sim.priceInr)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
