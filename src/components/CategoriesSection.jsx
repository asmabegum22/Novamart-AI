import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CATEGORY_MAP } from '../services/config.js';
import { useStore } from '../context/StoreContext.jsx';

export function CategoriesSection() {
  const { activeCategory, setActiveCategory, setSearchQuery, categoryCounts } = useStore();

  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    setSearchQuery('');
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="categories" className="section categories-section">
      <div className="section-heading">
        <span className="section-label">EXPLORE OUR COLLECTION</span>
        <h2>Explore Categories</h2>
        <p>Find everything you love, all in one place.</p>
      </div>

      <div className="category-grid">
        {Object.values(CATEGORY_MAP).map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={`category-card ${isActive ? 'active' : ''}`}
              onClick={() => handleSelectCategory(cat.id)}
              aria-pressed={isActive}
            >
              <img src={cat.image} alt={`${cat.label} collection`} decoding="async" />
              <div className="category-overlay">
                <span className="category-meta">
                  {cat.index} · {categoryCounts[cat.id] || 0} ITEMS
                </span>
                <h3>{cat.label}</h3>
                <p>{cat.subtitle}</p>
                <span className="category-cta">
                  Explore Collection <ArrowRight size={14} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
