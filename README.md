# NOVAMART AI — Full-Stack Smart Shopping Application

A complete, production-ready full-stack e-commerce platform built with **React 18 + Vite**, **Node.js**, and **SQLite** (`node:sqlite` — zero native compilation or external DB setup required).

## Features Complete

- **Task 1 — Responsive Landing Page:** Preserved in [`Responsive-Landing-Page/`](./Responsive-Landing-Page/).
- **Task 2 — Interactive Web Application:** Smart Search, Voice Search, Visual Product Search, Category & Budget Planner filters, dynamic AI Match Score & Tuner, AI Shopping Assistant drawer, Price Comparison modal, Quick View with gallery & customer reviews, Wishlist drawer, Shopping Cart drawer with promo codes (`NOVA10`, `SAVE20`, `FREESHIP`), multi-step Checkout & Order History.
- **Task 3 — Backend & Live API Integration:** Full Node.js backend (`server/index.js`) with REST endpoints for products, reviews, authentication, cart sync, wishlist sync, promo validation, transactional checkout, exchange rates (auto-refreshed from Frankfurter), and role-protected admin management.
- **Task 4 — Database & Production Setup:**
  - Persistent **SQLite database** (`server/data/novamart.db`) with normalized tables: `users`, `products`, `reviews`, `cart_items`, `wishlist_items`, `promo_codes`, `orders`, `order_items`, and `fx_rates`.
  - Secure authentication using `crypto.scryptSync` salted password hashes and HMAC-SHA256 signed Bearer tokens.
  - **Admin Dashboard** (visible in Account menu when signed in as admin) to view store revenue/orders, update order status, add new products, and delete products.
  - **Production single-server deployment:** `npm start` serves both the backend API (`/api/*`) and the built React frontend (`dist/`).

## Demo Accounts
- **Shopper:** `demo@novamart.ai` / `demo1234`
- **Admin (Store Dashboard):** `admin@novamart.ai` / `admin1234`

## Quick Start

```bash
# 1. Install frontend dependencies
npm install

# 2. Build the React frontend for production
npm run build

# 3. Start the full-stack server (Backend + SQLite DB + Frontend)
npm start
# Opens at http://localhost:5000
```

For local development with hot reload (two terminals):
```bash
npm run server   # Backend + SQLite on http://localhost:5000
npm run dev      # Vite frontend on http://localhost:5173 (proxies /api -> 5000)
```

## Database & Server Structure

```
NOVAMART-AI PROJECT/
├── server/
│   ├── auth.js              # scrypt password hashing & HMAC token auth
│   ├── db.js                # SQLite schema, indexes & automatic seeding
│   ├── index.js             # HTTP REST server & production SPA host
│   ├── seedData.js          # 18 curated products, reviews & promo codes
│   └── data/novamart.db     # Auto-created persistent SQLite database
├── src/                     # React 18 frontend (components, context, services)
├── Responsive-Landing-Page/ # Original Task 1 static prototype
├── .env.example
├── .gitignore
├── package.json
└── vite.config.js
```
