# NOVAMART AI — Smart Shopping Frontend Project

A production-ready interactive e-commerce web application built with **React 18 + Vite**, preserving the warm editorial design system of the original NOVAMART AI landing page (`Responsive-Landing-Page/`).

## Project Roadmap Completed

### Task 1 — Responsive Landing Page *(Original)*
Preserved untouched in [`Responsive-Landing-Page/`](./Responsive-Landing-Page/).

### Task 2 — Interactive Web Application
- **Smart Search Bar**: Instant matching, popular tags, `/` keyboard shortcut, **Web Speech API Voice Search**, and **Canvas-based Visual Product Search**.
- **Catalog Filtering & Sorting**: Category pills with live counts, **Smart Budget Planner slider**, multi-mode sorting (AI Match, Rating, Discount, Price), and Load More pagination.
- **Dynamic AI Match Score**: Real-time score on every product card with interactive **Match Weight Tuner** modal.
- **AI Shopping Assistant Drawer**: Conversational catalog assistant that understands categories, budgets (`headphones under ₹3000`), discounts, and top-rated intents.
- **Quick View Modal**: Image gallery thumbnails, stock status, warranty/shipping info, AI Match Score breakdown bars, quantity selector, customer reviews, and similar product recommendations.
- **Smart Price Comparison**: Side-by-side comparison modal (up to 3 items) highlighting lowest price, highest rating, and best match.
- **Wishlist & Shopping Cart Drawers**: Persistent `localStorage` state, free-shipping progress bar, promo codes (`NOVA10`, `SAVE20`, `FREESHIP`), and **multi-step Checkout** with Order History.
- **Accessibility & UX**: Keyboard navigation (`Escape` closes overlays), ARIA roles/labels, reduced-motion support, and toast notifications.

### Task 3 — Live API Integration
- **Products REST API**: [DummyJSON Products API](https://dummyjson.com/products) (`src/services/productService.js`) with graceful fallback to curated catalog when offline.
- **Live Search API**: Debounced remote search queries (`GET /products/search?q=...`).
- **Authentication API**: [DummyJSON Auth API](https://dummyjson.com/auth/login) (`src/services/authService.js`) — demo login: `emilys` / `emilyspass`, plus local Sign Up registration persisted in `localStorage`.
- **Live Exchange Rate API**: [Frankfurter FX API](https://api.frankfurter.dev/v1) (`src/services/currencyService.js`) with 6-hour caching and live currency switching (`INR`, `USD`, `EUR`, `GBP`).
- **Resilience**: Live API status pill, loading skeleton cards, timeout guards (`AbortController`), and retry sync controls.

### Task 4 — Production Frontend Setup
- Modular React + Vite architecture (`src/components/`, `src/context/`, `src/services/`, `src/hooks/`, `src/styles/`).
- Environment configuration via `.env.example` (`VITE_PRODUCTS_API_URL`, `VITE_EXCHANGE_RATE_API_URL`, etc.).
- `ErrorBoundary` wrapping the application root.
- Optimized Vite production bundling with vendor & icon code-splitting (`manualChunks`).
- Ready for deployment on **Vercel**, **Netlify**, or **GitHub Pages** (`npm run build` → `dist/`).

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Project Structure

```
NOVAMART-AI PROJECT/
├── Responsive-Landing-Page/     # Task 1 original static landing page
├── src/
│   ├── components/              # Navbar, Hero, Search, Grid, Drawers, Modals
│   ├── context/StoreContext.jsx # Centralized app state & API lifecycle
│   ├── hooks/useLocalStorage.js # Safe persisted state hook
│   ├── services/                # REST API, FX, Auth, AI Assistant & Visual Search
│   ├── styles/index.css         # Responsive design system
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```
