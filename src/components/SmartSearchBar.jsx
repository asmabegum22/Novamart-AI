import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Mic,
  MicOff,
  Camera,
  X,
  SlidersHorizontal,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { searchRemoteProducts } from '../services/productService.js';

export function SmartSearchBar() {
  const {
    searchQuery,
    setSearchQuery,
    setActiveCategory,
    setVisualSearchOpen,
    setAssistantOpen,
    showToast,
    products,
    rates,
    formatPrice,
    openQuickView,
  } = useStore();

  const [localInput, setLocalInput] = useState(searchQuery);
  const [listening, setListening] = useState(false);
  const [focused, setFocused] = useState(false);
  const [remoteSuggestions, setRemoteSuggestions] = useState([]);
  const [searchingApi, setSearchingApi] = useState(false);
  const inputRef = useRef(null);
  const wrapRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    setLocalInput(searchQuery);
  }, [searchQuery]);

  // Press '/' anywhere to jump to smart search
  useEffect(() => {
    const onKey = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Debounced live API search suggestions
  useEffect(() => {
    const trimmed = localInput.trim();
    if (trimmed.length < 2) {
      setRemoteSuggestions([]);
      setSearchingApi(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingApi(true);
      const remote = await searchRemoteProducts(trimmed, rates.INR);
      setRemoteSuggestions(remote);
      setSearchingApi(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [localInput, rates.INR]);

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    setSearchQuery(localInput.trim());
    setActiveCategory('all');
    setFocused(false);
    scrollToProducts();
  };

  const handlePopularClick = (term) => {
    setLocalInput(term);
    setSearchQuery(term);
    setActiveCategory('all');
    setFocused(false);
    scrollToProducts();
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast('Voice search is not supported in this browser. Try Chrome or Edge.', 'info');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
      showToast('Listening... speak a product name', 'info');
    };

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setLocalInput(transcript);
        setSearchQuery(transcript);
        setActiveCategory('all');
        showToast(`Searching for "${transcript}"`, 'success');
        scrollToProducts();
      }
    };

    recognition.onerror = () => {
      setListening(false);
      showToast('Could not capture voice input. Please try typing.', 'error');
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  // Combine local & remote suggestions
  const localMatches =
    localInput.trim().length >= 2
      ? products
          .filter((p) => {
            const q = localInput.trim().toLowerCase();
            return (
              p.name.toLowerCase().includes(q) ||
              p.brand.toLowerCase().includes(q) ||
              p.displayCategory.toLowerCase().includes(q) ||
              p.tags.some((t) => t.includes(q))
            );
          })
          .slice(0, 4)
      : [];

  const suggestionItems =
    localMatches.length > 0 ? localMatches : remoteSuggestions.slice(0, 4);

  const popularTerms = ['headphones', 'watch', 'shoes', 'skincare', 'laptop', 'lamp'];

  return (
    <section className="search-section" id="smart-search">
      <div className="search-heading">
        <div className="search-top-meta">
          <span className="section-label-sm">DISCOVER SOMETHING BETTER</span>
        </div>
        <h2>What are you looking for?</h2>
        <p>Search products, use voice or visual search, or ask our AI assistant.</p>
      </div>

      <div className="smart-search-wrapper" ref={wrapRef}>
        <form className="smart-search" onSubmit={handleSubmit} role="search">
          <div className="search-input">
            <Search size={19} className="search-icon" />
            <input
              ref={inputRef}
              type="text"
              id="productSearch"
              value={localInput}
              onFocus={() => setFocused(true)}
              onChange={(e) => {
                setLocalInput(e.target.value);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search products, brands, categories... (Press /)"
              autoComplete="off"
              aria-label="Search products"
            />
            {localInput && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => {
                  setLocalInput('');
                  setSearchQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button type="submit" className="search-btn" id="searchBtn">
            Search
          </button>

          <button
            type="button"
            className={`tool-btn ${listening ? 'listening' : ''}`}
            id="voiceSearch"
            onClick={handleVoiceSearch}
            aria-label={listening ? 'Stop voice search' : 'Start voice search'}
            title="Voice Search"
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <button
            type="button"
            className="tool-btn"
            id="visualSearch"
            onClick={() => setVisualSearchOpen(true)}
            aria-label="Visual product search"
            title="Visual Product Search"
          >
            <Camera size={18} />
          </button>

          <button
            type="button"
            className="tool-btn tool-btn-accent"
            onClick={() => setAssistantOpen(true)}
            aria-label="Ask AI shopping assistant"
            title="Ask AI Assistant"
          >
            <Sparkles size={18} />
          </button>
        </form>

        {focused && localInput.trim().length >= 2 && (
          <div className="search-dropdown" role="listbox" aria-label="Search suggestions">
            <div className="search-dropdown-header">
              <span>
                {searchingApi ? 'Searching...' : 'Instant Matches'}
              </span>
              {searchingApi && <Loader2 size={13} className="spin" />}
            </div>

            {suggestionItems.length > 0 ? (
              suggestionItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="search-suggestion-row"
                  onClick={() => {
                    setFocused(false);
                    openQuickView(item);
                  }}
                >
                  <img src={item.image} alt={item.name} />
                  <div className="search-suggestion-meta">
                    <strong>{item.name}</strong>
                    <span>
                      {item.brand} · {item.displayCategory}
                    </span>
                  </div>
                  <div className="search-suggestion-price">
                    <strong>{formatPrice(item.priceInr)}</strong>
                    <span className="mini-match">{item.matchScore}% match</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="search-dropdown-empty">
                No direct match for &ldquo;{localInput}&rdquo;. Try asking{' '}
                <button
                  type="button"
                  className="link-inline"
                  onClick={() => {
                    setFocused(false);
                    setAssistantOpen(true);
                  }}
                >
                  AI Assistant
                </button>
                .
              </div>
            )}
          </div>
        )}
      </div>

      <div className="search-suggestions">
        <span>Popular:</span>
        {popularTerms.map((term) => (
          <button
            key={term}
            type="button"
            className="popular-search"
            onClick={() => handlePopularClick(term)}
          >
            {term.charAt(0).toUpperCase() + term.slice(1)}
          </button>
        ))}
        <button
          type="button"
          className="popular-search popular-filter-link"
          onClick={scrollToProducts}
        >
          <SlidersHorizontal size={12} /> Budget Filter
        </button>
      </div>
    </section>
  );
}
