import React from 'react';
import {
  Sparkles,
  Scale,
  Camera,
  Wand2,
  Wallet,
  BadgeCheck,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function FeaturesSection() {
  const {
    setAssistantOpen,
    setCompareOpen,
    setVisualSearchOpen,
    setSortBy,
    setMaxBudget,
    setMatchTunerOpen,
    compareIds,
    products,
    toggleCompare,
    showToast,
  } = useStore();

  const handleOpenComparison = () => {
    if (compareIds.length < 2 && products.length >= 2) {
      // Pre-seed two popular items if user hasn't picked any yet
      toggleCompare(products[0]);
      toggleCompare(products[1]);
    }
    setCompareOpen(true);
  };

  const handleSmartRecommendations = () => {
    setSortBy('match');
    showToast('Sorted catalog by personalized AI Match Score!', 'success');
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBudgetPlanner = () => {
    setMaxBudget(3500);
    showToast('Budget planner set to ₹3,500 — adjust slider anytime.', 'info');
    document.getElementById('budgetPlanner')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const features = [
    {
      num: '01 / PERSONAL AI',
      title: 'AI Shopping Assistant',
      desc: 'Chat naturally to discover items, filter by budget, and get instant product recommendations.',
      cta: 'Launch Assistant',
      icon: Sparkles,
      action: () => setAssistantOpen(true),
    },
    {
      num: '02 / SMART SAVINGS',
      title: 'Smart Price Comparison',
      desc: 'Compare up to 3 products side-by-side across price, savings, ratings, warranty, and AI score.',
      cta: 'Compare Products',
      icon: Scale,
      action: handleOpenComparison,
    },
    {
      num: '03 / VISUAL AI',
      title: 'Visual Product Search',
      desc: 'Upload any image to analyze its dominant color tone and find visually similar catalog items.',
      cta: 'Upload Image',
      icon: Camera,
      action: () => setVisualSearchOpen(true),
    },
    {
      num: '04 / DISCOVERY AI',
      title: 'Smart Recommendations',
      desc: 'Dynamically ranks products based on your wishlist affinity, ratings, and active search intent.',
      cta: 'View Top Matches',
      icon: Wand2,
      action: handleSmartRecommendations,
    },
    {
      num: '05 / BUDGET INTELLIGENCE',
      title: 'Smart Budget Planner',
      desc: 'Filter our entire collection instantly to stay comfortably inside your target spending limit.',
      cta: 'Set Budget Limit',
      icon: Wallet,
      action: handleBudgetPlanner,
    },
    {
      num: '06 / PRODUCT INSIGHTS',
      title: 'Product Match Score',
      desc: 'Tune how budget, customer ratings, and discounts influence every product match score in real time.',
      cta: 'Tune Match Weights',
      icon: BadgeCheck,
      action: () => setMatchTunerOpen(true),
    },
  ];

  return (
    <section id="features" className="section features">
      <div className="section-heading">
        <span className="section-label light">INTELLIGENCE MEETS SHOPPING</span>
        <h2>Shopping, Reimagined with AI</h2>
        <p>Every feature below is live and interactive—click any card to launch it.</p>
      </div>

      <div className="feature-grid">
        {features.map((feat) => {
          const Icon = feat.icon;
          return (
            <button
              key={feat.num}
              type="button"
              className="feature-card"
              onClick={feat.action}
            >
              <div className="feature-icon">
                <Icon size={22} />
              </div>
              <span className="feature-number">{feat.num}</span>
              <h3>{feat.title}</h3>
              <p>{feat.desc}</p>
              <span className="feature-cta">
                {feat.cta} <ArrowRight size={14} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
