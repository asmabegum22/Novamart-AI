import React, { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Send, ShoppingBag, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { runAssistantQuery } from '../services/aiAssistantService.js';

const STARTER_PROMPTS = [
  'Best headphones under ₹3000',
  'Top rated beauty products',
  'Show me biggest discounts',
  'Minimalist home decor gifts',
  'Compare smartwatches and watches',
];

export function AIAssistantDrawer() {
  const {
    assistantOpen,
    setAssistantOpen,
    products,
    formatPrice,
    addToCart,
    openQuickView,
    setMaxBudget,
  } = useStore();

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am **NOVAMART AI**. Tell me what you need—like a category, occasion, or budget—and I will recommend the best matches for you.',
      products: [],
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, assistantOpen]);

  if (!assistantOpen) return null;

  const sendMessage = (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    const reply = runAssistantQuery(query, products, formatPrice);
    const botMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      products: reply.products,
      suggestedAction: reply.suggestedAction,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  // Render simple **bold** markdown cleanly without dangerouslySetInnerHTML
  const renderFormatted = (text) =>
    text.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={idx}>{part.slice(2, -2)}</strong>
      ) : (
        <span key={idx}>{part}</span>
      )
    );

  return (
    <div
      className="drawer-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAssistantOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="AI Shopping Assistant"
    >
      <aside className="drawer-panel assistant-panel">
        <div className="drawer-header">
          <div>
            <span className="section-label-sm">
              <Sparkles size={12} /> PERSONAL AI
            </span>
            <h2>Shopping Assistant</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => setAssistantOpen(false)}
            aria-label="Close AI assistant"
          >
            <X size={22} />
          </button>
        </div>

        <div className="assistant-prompts">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="prompt-chip"
              onClick={() => sendMessage(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="drawer-body assistant-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-msg ${msg.role}`}>
              <p className="chat-bubble">{renderFormatted(msg.text)}</p>
              {msg.products?.length > 0 && (
                <div className="chat-product-list">
                  {msg.products.map((prod) => (
                    <div key={prod.id} className="chat-product-card">
                      <img src={prod.image} alt={prod.name} />
                      <div className="chat-product-info">
                        <strong>{prod.name}</strong>
                        <span>
                          {formatPrice(prod.priceInr)} · {prod.rating.toFixed(1)}★
                        </span>
                      </div>
                      <div className="chat-product-btns">
                        <button
                          type="button"
                          onClick={() => openQuickView(prod)}
                          title="Quick view"
                          aria-label={`View ${prod.name}`}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="accent"
                          onClick={() => addToCart(prod, 1)}
                          title="Add to cart"
                          aria-label={`Add ${prod.name} to cart`}
                        >
                          <ShoppingBag size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {msg.suggestedAction?.type === 'budget' && (
                <button
                  type="button"
                  className="chat-action-btn"
                  onClick={() => {
                    setMaxBudget(msg.suggestedAction.value);
                    setAssistantOpen(false);
                    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Apply {formatPrice(msg.suggestedAction.value)} budget filter →
                </button>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          className="assistant-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask e.g. 'headphones under ₹3000'..."
            aria-label="Message AI assistant"
          />
          <button type="submit" aria-label="Send message">
            <Send size={17} />
          </button>
        </form>
      </aside>
    </div>
  );
}
