import React, { useState } from 'react';
import {
  Heart,
  Eye,
  ShoppingBag,
  Check,
  Scale,
  Star,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function ProductCard({ product }) {
  const {
    formatPrice,
    addToCart,
    wishlistIds,
    toggleWishlist,
    compareIds,
    toggleCompare,
    openQuickView,
  } = useStore();

  const [justAdded, setJustAdded] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const handleAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="product-card" data-category={product.category}>
      <div className="product-image">
        <img
          src={product.image}
          alt={product.name}
          decoding="async"
          onClick={() => openQuickView(product)}
        />

        <div className="product-badges-left">
          {product.discountPercentage > 0 && (
            <span className="discount-badge">
              {product.discountPercentage}% OFF
            </span>
          )}
          <span
            className={`match-badge ${product.matchScore >= 88 ? 'high' : ''}`}
            title={`AI Match: Budget ${product.matchBreakdown.budget}% · Rating ${product.matchBreakdown.rating}% · Savings ${product.matchBreakdown.discount}%`}
          >
            <Sparkles size={10} /> {product.matchScore}% Match
          </span>
        </div>

        <div className="product-actions-right">
          <button
            type="button"
            className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
            onClick={() => toggleWishlist(product)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={isWishlisted}
            title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            className={`compare-btn ${isCompared ? 'active' : ''}`}
            onClick={() => toggleCompare(product)}
            aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
            aria-pressed={isCompared}
            title="Compare product"
          >
            <Scale size={15} />
          </button>
        </div>

        <button
          type="button"
          className="quick-view-btn"
          onClick={() => openQuickView(product)}
        >
          <Eye size={14} /> Quick View
        </button>
      </div>

      <div className="product-info">
        <div className="product-meta-row">
          <span className="product-category">{product.displayCategory}</span>
        </div>

        <h3 onClick={() => openQuickView(product)}>{product.name}</h3>
        <span className="product-brand">{product.brand}</span>

        <div className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
          <div className="stars-inline">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={13}
                fill={star <= Math.round(product.rating) ? '#D39A42' : 'none'}
                color="#D39A42"
              />
            ))}
          </div>
          <strong>{product.rating.toFixed(1)}</strong>
          <span>({product.reviewsCount} reviews)</span>
        </div>

        <div className="product-price">
          <strong>{formatPrice(product.priceInr)}</strong>
          {product.oldPriceInr > product.priceInr && (
            <del>{formatPrice(product.oldPriceInr)}</del>
          )}
        </div>

        <button
          type="button"
          className={`add-cart-btn ${justAdded ? 'added' : ''}`}
          onClick={handleAdd}
        >
          {justAdded ? (
            <>
              <Check size={16} /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag size={15} /> Add to Cart
            </>
          )}
        </button>
      </div>
    </article>
  );
}
