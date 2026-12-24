import React, { useMemo, useState, useEffect } from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  RefreshCw,
  Scale,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { ProductCard } from './ProductCard.jsx';

const PAGE_SIZE = 9;

export function ProductsSection() {
  const {
    products,
    loadingProducts,
    reloadStoreData,
    categoryCounts,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    maxBudget,
    setMaxBudget,
    resetFilters,
    formatPrice,
    compareIds,
    setCompareOpen,
    setMatchTunerOpen,
  } = useStore();

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, searchQuery, sortBy, maxBudget]);

  const categories = [
    { id: 'all', label: 'All Products' },
    { id: 'fashion', label: 'Fashion' },
    { id: 'electronics', label: 'Electronics' },
    { id: 'home', label: 'Home & Living' },
    { id: 'beauty', label: 'Beauty' },
  ];

  const catalogMaxPrice = useMemo(() => {
    const highest = products.reduce((max, p) => Math.max(max, p.priceInr || 0), 65000);
    return Math.ceil(highest / 5000) * 5000;
  }, [products]);

  const effectiveBudget = maxBudget ?? catalogMaxPrice;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      const budgetMatch = maxBudget === null || p.priceInr <= maxBudget;
      const searchMatch =
        !q ||
        `${p.name} ${p.brand} ${p.displayCategory} ${p.description} ${p.tags.join(' ')}`
          .toLowerCase()
          .includes(q);
      return catMatch && budgetMatch && searchMatch;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.priceInr - b.priceInr);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.priceInr - a.priceInr);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        sorted.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
        break;
      case 'match':
      default:
        sorted.sort((a, b) => b.matchScore - a.matchScore);
        break;
    }

    return sorted;
  }, [products, activeCategory, searchQuery, maxBudget, sortBy]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const hasActiveFilters =
    activeCategory !== 'all' || searchQuery.trim() !== '' || maxBudget !== null;

  return (
    <section id="products" className="section products-section">
      <div className="section-heading">
        <span className="section-label">HANDPICKED FOR YOU</span>
        <h2>Trending Products</h2>
        <p>
          Every item includes a personalized AI Match Score tailored to your
          budget, ratings, and preferences.
        </p>
      </div>

      {/* Filter & Budget Planner Toolbar */}
      <div className="catalog-toolbar">
        <div className="category-pills" role="tablist" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`filter-pill ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
              <span className="pill-count">{categoryCounts[cat.id] || 0}</span>
            </button>
          ))}
        </div>

        <div className="toolbar-controls">
          <div className="budget-control" id="budgetPlanner">
            <label htmlFor="budgetSlider">
              <Wallet size={14} /> Max Budget:{' '}
              <strong>{maxBudget === null ? 'Any' : formatPrice(maxBudget)}</strong>
            </label>
            <input
              id="budgetSlider"
              type="range"
              min="1000"
              max={catalogMaxPrice}
              step="500"
              value={effectiveBudget}
              onChange={(e) => {
                const next = Number(e.target.value);
                setMaxBudget(next >= catalogMaxPrice ? null : next);
              }}
            />
          </div>

          <div className="sort-control">
            <SlidersHorizontal size={14} />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="match">Sort: Best AI Match</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="discount">Sort: Biggest Discount</option>
              <option value="price-asc">Sort: Price Low → High</option>
              <option value="price-desc">Sort: Price High → Low</option>
            </select>
          </div>

          <button
            type="button"
            className="tuner-btn"
            onClick={() => setMatchTunerOpen(true)}
            title="Tune AI Match Score weights"
          >
            <Sparkles size={14} /> Tune Match
          </button>

          {compareIds.length > 0 && (
            <button
              type="button"
              className="compare-bar-btn"
              onClick={() => setCompareOpen(true)}
            >
              <Scale size={14} /> Compare ({compareIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Results Summary */}
      <div className="results-bar">
        <span>
          Showing <strong>{displayedProducts.length}</strong> of{' '}
          <strong>{filteredProducts.length}</strong> products
          {searchQuery.trim() && (
            <>
              {' '}
              for &ldquo;<strong>{searchQuery}</strong>&rdquo;
            </>
          )}
        </span>
        <div className="results-bar-actions">
          {hasActiveFilters && (
            <button
              type="button"
              className="reset-filter-btn"
              onClick={resetFilters}
            >
              <RotateCcw size={13} /> Reset Filters
            </button>
          )}
          <button
            type="button"
            className="reset-filter-btn"
            onClick={reloadStoreData}
            title="Refresh catalog and prices"
          >
            <RefreshCw size={13} className={loadingProducts ? 'spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Grid or Skeletons */}
      {loadingProducts ? (
        <div className="product-grid" aria-busy="true">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="product-card skeleton-card">
              <div className="skeleton skeleton-img" />
              <div className="skeleton skeleton-line sm" />
              <div className="skeleton skeleton-line lg" />
              <div className="skeleton skeleton-line md" />
              <div className="skeleton skeleton-btn" />
            </div>
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="empty-products-state">
          <h3>No matching products found</h3>
          <p>
            Try widening your budget slider, switching categories, or clearing your
            search query.
          </p>
          <button type="button" className="primary-btn" onClick={resetFilters}>
            <RotateCcw size={15} /> Show All Products
          </button>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {hasMore && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="secondary-btn load-more-btn"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Load More Products ({filteredProducts.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
