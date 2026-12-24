import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck, Zap, TrendingUp } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function Hero() {
  const { setAssistantOpen, products } = useStore();

  const handleExplore = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDiscoverAI = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="tagline">
          <Sparkles size={13} /> THE FUTURE OF SMART SHOPPING
        </p>

        <h1>
          Shopping Made
          <span>Intelligent.</span>
        </h1>

        <p className="description">
          Discover curated products with intelligent match scoring, visual
          search, and seamless multi-currency shopping—all in one refined
          storefront.
        </p>

        <div className="hero-buttons">
          <button
            type="button"
            className="primary-btn"
            id="exploreProducts"
            onClick={handleExplore}
          >
            Explore Products <ArrowRight size={16} />
          </button>

          <button
            type="button"
            className="secondary-btn"
            id="discoverAI"
            onClick={handleDiscoverAI}
          >
            Discover AI
          </button>

          <button
            type="button"
            className="ghost-ai-btn"
            onClick={() => setAssistantOpen(true)}
          >
            <Sparkles size={15} /> Try AI Assistant
          </button>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>{products.length}+</strong>
            <span>Products</span>
          </div>
          <div className="hero-metric-divider" />
          <div className="hero-metric">
            <strong>4</strong>
            <span>Currencies</span>
          </div>
          <div className="hero-metric-divider" />
          <div className="hero-metric">
            <strong>6 AI</strong>
            <span>Smart Tools</span>
          </div>
        </div>
      </div>

      <div className="hero-image">
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=950&auto=format&fit=crop"
          alt="Modern curated shopping boutique interior"
          loading="eager"
        />
        <div className="hero-floating-card hero-card-top">
          <TrendingUp size={16} className="floating-icon" />
          <div>
            <strong>96% Match Score</strong>
            <span>Personalized for your budget</span>
          </div>
        </div>
        <div className="hero-floating-card hero-card-bottom">
          <Zap size={16} className="floating-icon copper" />
          <div>
            <strong>Quality Guaranteed</strong>
            <span>
              <ShieldCheck size={12} /> Curated & verified selection
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
