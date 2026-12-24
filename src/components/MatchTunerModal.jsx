import React from 'react';
import { X, Sparkles, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function MatchTunerModal() {
  const {
    matchTunerOpen,
    setMatchTunerOpen,
    matchWeights,
    setMatchWeights,
    setSortBy,
    showToast,
  } = useStore();

  if (!matchTunerOpen) return null;

  const total = Math.max(1, matchWeights.budget + matchWeights.rating + matchWeights.discount);

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setMatchTunerOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="matchTunerTitle"
    >
      <div className="auth-modal">
        <button
          type="button"
          className="modal-close-btn"
          onClick={() => setMatchTunerOpen(false)}
          aria-label="Close match tuner"
        >
          <X size={20} />
        </button>

        <span className="section-label-sm">
          <Sparkles size={12} /> PRODUCT INSIGHTS
        </span>
        <h2 id="matchTunerTitle">Tune AI Match Score</h2>
        <p className="muted-sm" style={{ marginBottom: 22 }}>
          Adjust what matters most to you. Every product card updates instantly.
        </p>

        <div className="tuner-sliders">
          {[
            { key: 'budget', label: 'Budget Fit Priority' },
            { key: 'rating', label: 'Customer Rating Priority' },
            { key: 'discount', label: 'Discount & Savings Priority' },
          ].map((item) => {
            const pct = Math.round((matchWeights[item.key] / total) * 100);
            return (
              <div key={item.key} className="tuner-row">
                <div>
                  <span>{item.label}</span>
                  <strong>{pct}%</strong>
                </div>
                <input
                  type="range"
                  min="5"
                  max="80"
                  value={matchWeights[item.key]}
                  onChange={(e) =>
                    setMatchWeights({
                      ...matchWeights,
                      [item.key]: Number(e.target.value),
                    })
                  }
                />
              </div>
            );
          })}
        </div>

        <div className="tuner-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setMatchWeights({ budget: 35, rating: 40, discount: 25 })}
          >
            <RotateCcw size={14} /> Reset
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setSortBy('match');
              setMatchTunerOpen(false);
              showToast('AI Match Score weights updated!', 'success');
              document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Apply & Rank Products
          </button>
        </div>
      </div>
    </div>
  );
}
