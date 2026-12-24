import React, { useState, useRef } from 'react';
import { X, Upload, Camera, Sparkles, Loader2, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { analyzeImageForProducts } from '../services/visualSearchService.js';

const SAMPLE_PROMPTS = [
  { label: 'Red Running Shoes', query: 'red shoes sneakers', swatch: '#C04444' },
  { label: 'Minimalist Watch', query: 'neutral watch minimal', swatch: '#CFCBC4' },
  { label: 'Warm Desk Lamp', query: 'warm lamp copper wood', swatch: '#B78660' },
  { label: 'Dark Tech Gadget', query: 'dark smartwatch electronics', swatch: '#1F2D3A' },
];

export function VisualSearchModal() {
  const {
    visualSearchOpen,
    setVisualSearchOpen,
    products,
    formatPrice,
    openQuickView,
    addToCart,
  } = useStore();

  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  if (!visualSearchOpen) return null;

  const handleAnalyze = async (source, fakePreview) => {
    setAnalyzing(true);
    setResult(null);
    if (fakePreview) setPreviewUrl(null);
    await new Promise((r) => setTimeout(r, 450));
    const analysis = await analyzeImageForProducts(source, products);
    setResult(analysis);
    setAnalyzing(false);
  };

  const handleFileChange = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    handleAnalyze(file, false);
  };

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setVisualSearchOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="visualSearchTitle"
    >
      <div className="wide-modal">
        <div className="modal-header-row">
          <div>
            <span className="section-label-sm">
              <Camera size={12} /> VISUAL AI
            </span>
            <h2 id="visualSearchTitle">Visual Product Search</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => setVisualSearchOpen(false)}
            aria-label="Close visual search"
          >
            <X size={22} />
          </button>
        </div>

        <div
          className="drop-zone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileChange(e.dataTransfer.files?.[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
          {previewUrl ? (
            <img src={previewUrl} alt="Uploaded query preview" className="drop-preview" />
          ) : (
            <Upload size={32} />
          )}
          <p>
            <strong>Click to upload</strong> or drag & drop a product photo
          </p>
          <span>Matches colors and styles from your photo against our catalog</span>
        </div>

        <div className="sample-swatches">
          <span>Or test with a style preset:</span>
          <div className="swatch-row">
            {SAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                className="swatch-btn"
                onClick={() => handleAnalyze(sample.query, true)}
              >
                <span className="swatch-dot" style={{ background: sample.swatch }} />
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {analyzing && (
          <div className="visual-loading">
            <Loader2 size={22} className="spin" />
            <span>Extracting dominant colors & matching catalog...</span>
          </div>
        )}

        {result && !analyzing && (
          <div className="visual-results">
            <div className="visual-meta-bar">
              <span className="swatch-dot lg" style={{ background: result.detected.hex }} />
              <span>
                Detected tone: <strong>{result.detected.label}</strong>
              </span>
            </div>
            <div className="visual-match-grid">
              {result.matches.map(({ product, visualConfidence }) => (
                <div key={product.id} className="visual-match-card">
                  <img
                    src={product.image}
                    alt={product.name}
                    onClick={() => {
                      setVisualSearchOpen(false);
                      openQuickView(product);
                    }}
                  />
                  <div className="visual-match-info">
                    <span className="match-chip">
                      <Sparkles size={10} /> {visualConfidence}% similar
                    </span>
                    <h4>{product.name}</h4>
                    <strong>{formatPrice(product.priceInr)}</strong>
                    <button
                      type="button"
                      className="add-cart-btn sm"
                      onClick={() => addToCart(product, 1)}
                    >
                      <ShoppingBag size={13} /> Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
