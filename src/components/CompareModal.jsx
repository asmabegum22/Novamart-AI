import React from 'react';
import { X, Scale, ShoppingBag, Trash2, Star, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function CompareModal() {
  const {
    compareOpen,
    setCompareOpen,
    compareProducts,
    toggleCompare,
    clearCompare,
    addToCart,
    formatPrice,
  } = useStore();

  if (!compareOpen) return null;

  const lowestPrice =
    compareProducts.length > 0
      ? Math.min(...compareProducts.map((p) => p.priceInr))
      : null;
  const highestRating =
    compareProducts.length > 0
      ? Math.max(...compareProducts.map((p) => p.rating))
      : null;
  const bestMatch =
    compareProducts.length > 0
      ? Math.max(...compareProducts.map((p) => p.matchScore))
      : null;

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCompareOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="compareTitle"
    >
      <div className="wide-modal">
        <div className="modal-header-row">
          <div>
            <span className="section-label-sm">
              <Scale size={12} /> SMART SAVINGS
            </span>
            <h2 id="compareTitle">Product Price Comparison</h2>
          </div>
          <div className="modal-header-actions">
            {compareProducts.length > 0 && (
              <button type="button" className="reset-filter-btn" onClick={clearCompare}>
                <Trash2 size={14} /> Clear All
              </button>
            )}
            <button
              type="button"
              className="icon-close-btn"
              onClick={() => setCompareOpen(false)}
              aria-label="Close comparison"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {compareProducts.length === 0 ? (
          <div className="drawer-empty">
            <Scale size={42} strokeWidth={1.5} />
            <h3>No products selected</h3>
            <p>Click the scale icon on up to 3 product cards to compare them side by side.</p>
          </div>
        ) : (
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  {compareProducts.map((p) => (
                    <th key={p.id}>
                      <div className="compare-product-head">
                        <button
                          type="button"
                          className="compare-remove-btn"
                          onClick={() => toggleCompare(p)}
                          aria-label={`Remove ${p.name}`}
                        >
                          <X size={14} />
                        </button>
                        <img src={p.image} alt={p.name} />
                        <strong>{p.name}</strong>
                        <span>{p.brand}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Price</td>
                  {compareProducts.map((p) => (
                    <td key={p.id} className={p.priceInr === lowestPrice ? 'winner' : ''}>
                      <strong>{formatPrice(p.priceInr)}</strong>
                      {p.priceInr === lowestPrice && (
                        <span className="winner-chip">Lowest Price</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Savings</td>
                  {compareProducts.map((p) => (
                    <td key={p.id}>{p.discountPercentage}% OFF</td>
                  ))}
                </tr>
                <tr>
                  <td>Rating</td>
                  {compareProducts.map((p) => (
                    <td key={p.id} className={p.rating === highestRating ? 'winner' : ''}>
                      <span className="inline-rating">
                        <Star size={13} fill="#D39A42" color="#D39A42" />
                        {p.rating.toFixed(1)} ({p.reviewsCount})
                      </span>
                      {p.rating === highestRating && (
                        <span className="winner-chip">Top Rated</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>AI Match</td>
                  {compareProducts.map((p) => (
                    <td key={p.id} className={p.matchScore === bestMatch ? 'winner' : ''}>
                      <span className="inline-rating">
                        <Sparkles size={13} /> {p.matchScore}%
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Warranty</td>
                  {compareProducts.map((p) => (
                    <td key={p.id}>{p.warranty}</td>
                  ))}
                </tr>
                <tr>
                  <td>Shipping</td>
                  {compareProducts.map((p) => (
                    <td key={p.id}>{p.shipping}</td>
                  ))}
                </tr>
                <tr>
                  <td>Action</td>
                  {compareProducts.map((p) => (
                    <td key={p.id}>
                      <button
                        type="button"
                        className="add-cart-btn"
                        onClick={() => addToCart(p, 1)}
                      >
                        <ShoppingBag size={14} /> Add to Cart
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
