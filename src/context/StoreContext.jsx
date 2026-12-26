import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import { FALLBACK_RATES, PROMO_CODES, API_CONFIG } from '../services/config.js';
import { fetchExchangeRates, formatMoney } from '../services/currencyService.js';
import {
  fetchProductsCatalog,
  FALLBACK_PRODUCTS,
  submitProductReview,
} from '../services/productService.js';
import { computeMatchScore } from '../services/aiAssistantService.js';
import { apiRequest } from '../services/apiClient.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  // Catalog State
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [apiStatus, setApiStatus] = useState({
    products: 'loading',
    fx: 'loading',
    fxDate: null,
    apiCount: 0,
    error: null,
  });

  // Currency & Exchange Rates
  const [currency, setCurrency] = useLocalStorage('novamart_currency_v1', 'INR');
  const [rates, setRates] = useState(FALLBACK_RATES);

  // Persisted User Collections
  const [cart, setCart] = useLocalStorage('novamart_cart_v2', []);
  const [wishlistIds, setWishlistIds] = useLocalStorage('novamart_wishlist_v2', []);
  const [orders, setOrders] = useLocalStorage('novamart_orders_v1', []);
  const [recentIds, setRecentIds] = useLocalStorage('novamart_recent_v1', []);
  const [auth, setAuth] = useLocalStorage('novamart_auth_v1', { user: null, token: null });
  const [appliedPromo, setAppliedPromo] = useLocalStorage('novamart_promo_v1', null);

  const user = auth?.user || null;
  const token = auth?.token || null;

  // Compare list (up to 3 items)
  const [compareIds, setCompareIds] = useState([]);

  // Filters & Search
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('match');
  const [maxBudget, setMaxBudget] = useState(null);
  const [matchWeights, setMatchWeights] = useState({
    budget: 35,
    rating: 40,
    discount: 25,
  });

  // UI Overlays & Modals
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null);
  const [matchTunerOpen, setMatchTunerOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load products & exchange rates from backend database
  const loadStoreData = useCallback(async () => {
    setLoadingProducts(true);
    setApiStatus((prev) => ({ ...prev, products: 'loading', fx: 'loading', error: null }));

    const [fxResult, catalogResult] = await Promise.all([
      fetchExchangeRates(),
      fetchProductsCatalog(),
    ]);
    setRates(fxResult.rates);
    setProducts(catalogResult.products);
    setLoadingProducts(false);

    setApiStatus({
      products: catalogResult.source,
      fx: fxResult.source,
      fxDate: fxResult.date,
      apiCount: catalogResult.apiCount,
      error: catalogResult.error || null,
    });
  }, []);

  useEffect(() => {
    loadStoreData();
  }, [loadStoreData]);

  // Verify token & load user's persisted cart, wishlist, and orders
  const hydrateUserData = useCallback(
    async (activeToken) => {
      if (!activeToken) return;
      try {
        const [cartRes, wishRes, ordersRes] = await Promise.all([
          apiRequest('/api/cart', { token: activeToken }),
          apiRequest('/api/wishlist', { token: activeToken }),
          apiRequest('/api/orders', { token: activeToken }),
        ]);
        if (Array.isArray(cartRes?.items)) setCart(cartRes.items);
        if (Array.isArray(wishRes?.productIds)) setWishlistIds(wishRes.productIds);
        if (Array.isArray(ordersRes?.orders)) setOrders(ordersRes.orders);
      } catch (err) {
        if (err.status === 401) {
          setAuth({ user: null, token: null });
        }
      }
    },
    [setCart, setWishlistIds, setOrders, setAuth]
  );

  useEffect(() => {
    if (token) {
      hydrateUserData(token);
    }
  }, [token, hydrateUserData]);

  // Currency formatter
  const formatPrice = useCallback(
    (amountInr) => formatMoney(amountInr, currency, rates),
    [currency, rates]
  );

  // Wishlist category affinity for AI Match Score
  const wishlistCategories = useMemo(() => {
    const set = new Set();
    wishlistIds.forEach((id) => {
      const prod = products.find((p) => p.id === id);
      if (prod) set.add(prod.category);
    });
    return set;
  }, [wishlistIds, products]);

  // Enrich catalog with live AI Match Score
  const enrichedProducts = useMemo(() => {
    const list = products.length > 0 ? products : FALLBACK_PRODUCTS;
    return list.map((p) => {
      const match = computeMatchScore(p, {
        maxBudget,
        searchQuery,
        wishlistCategories,
        weights: matchWeights,
      });
      return {
        ...p,
        matchScore: match.score,
        matchBreakdown: match.breakdown,
      };
    });
  }, [products, maxBudget, searchQuery, wishlistCategories, matchWeights]);

  const quickViewProduct = useMemo(
    () => enrichedProducts.find((p) => p.id === quickViewProductId) || null,
    [enrichedProducts, quickViewProductId]
  );

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts = { all: enrichedProducts.length, fashion: 0, electronics: 0, home: 0, beauty: 0 };
    enrichedProducts.forEach((p) => {
      if (counts[p.category] !== undefined) counts[p.category]++;
    });
    return counts;
  }, [enrichedProducts]);

  // Mutate single product in state (used after review submission / admin edit)
  const upsertProductInState = useCallback((updated) => {
    if (!updated?.id) return;
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) return prev.map((p) => (p.id === updated.id ? updated : p));
      return [updated, ...prev];
    });
  }, []);

  const removeProductFromState = useCallback((productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  // Cart Actions (persisted to SQLite when logged in + localStorage always)
  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (!product || product.priceInr <= 0) {
        showToast('Product price is unavailable right now.', 'error');
        return;
      }
      const qty = Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1)));
      setCart((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: Math.min(99, item.quantity + qty) }
              : item
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            brand: product.brand,
            category: product.category,
            displayCategory: product.displayCategory,
            priceInr: product.priceInr,
            oldPriceInr: product.oldPriceInr,
            image: product.image,
            quantity: qty,
          },
        ];
      });
      showToast(`Added ${qty > 1 ? `${qty}× ` : ''}${product.name} to cart`, 'success');

      if (token) {
        apiRequest('/api/cart', {
          method: 'POST',
          token,
          body: { productId: product.id, quantity: qty },
        })
          .then((res) => {
            if (Array.isArray(res?.items)) setCart(res.items);
          })
          .catch(() => {});
      }
    },
    [setCart, showToast, token]
  );

  const updateCartQuantity = useCallback(
    (productId, delta) => {
      let nextQty = 0;
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.id === productId) {
              nextQty = item.quantity + delta;
              return { ...item, quantity: nextQty };
            }
            return item;
          })
          .filter((item) => item.quantity > 0)
      );

      if (token) {
        apiRequest(`/api/cart/${encodeURIComponent(productId)}`, {
          method: 'PATCH',
          token,
          body: { quantity: nextQty },
        }).catch(() => {});
      }
    },
    [setCart, token]
  );

  const removeFromCart = useCallback(
    (productId) => {
      setCart((prev) => prev.filter((item) => item.id !== productId));
      showToast('Removed item from cart', 'info');
      if (token) {
        apiRequest(`/api/cart/${encodeURIComponent(productId)}`, {
          method: 'DELETE',
          token,
        }).catch(() => {});
      }
    },
    [setCart, showToast, token]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
    if (token) {
      apiRequest('/api/cart', { method: 'DELETE', token }).catch(() => {});
    }
  }, [setCart, setAppliedPromo, token]);

  // Cart Totals & Promo Calculations
  const cartSummary = useMemo(() => {
    const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const subtotalInr = cart.reduce((sum, i) => sum + i.priceInr * i.quantity, 0);

    let discountInr = 0;
    let shippingInr =
      subtotalInr === 0 || subtotalInr >= API_CONFIG.freeShippingThresholdInr ? 0 : 149;

    if (appliedPromo && PROMO_CODES[appliedPromo]) {
      const rule = PROMO_CODES[appliedPromo];
      if (!rule.minInr || subtotalInr >= rule.minInr) {
        if (rule.type === 'percent') {
          discountInr = Math.round((subtotalInr * rule.value) / 100);
        } else if (rule.type === 'shipping') {
          shippingInr = 0;
        }
      }
    }

    const totalInr = Math.max(0, subtotalInr - discountInr + shippingInr);
    const freeShippingRemainingInr = Math.max(
      0,
      API_CONFIG.freeShippingThresholdInr - subtotalInr
    );

    return {
      itemCount,
      subtotalInr,
      discountInr,
      shippingInr,
      totalInr,
      freeShippingRemainingInr,
    };
  }, [cart, appliedPromo]);

  const applyPromoCode = useCallback(
    (code) => {
      const clean = (code || '').trim().toUpperCase();
      if (!clean) {
        setAppliedPromo(null);
        return { ok: false, message: 'Enter a promo code.' };
      }
      const rule = PROMO_CODES[clean];
      if (!rule) {
        return { ok: false, message: 'Invalid code. Try NOVA10, SAVE20, or FREESHIP.' };
      }
      if (rule.minInr && cartSummary.subtotalInr < rule.minInr) {
        return {
          ok: false,
          message: `${clean} requires orders over ${formatPrice(rule.minInr)}.`,
        };
      }
      setAppliedPromo(clean);
      showToast(`Promo ${clean} applied (${rule.description})`, 'success');
      return { ok: true, message: `Applied: ${rule.description}` };
    },
    [cartSummary.subtotalInr, formatPrice, setAppliedPromo, showToast]
  );

  // Wishlist Actions
  const toggleWishlist = useCallback(
    (product) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(product.id);
        showToast(
          exists ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`,
          exists ? 'info' : 'success'
        );
        return exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev];
      });
      if (token) {
        apiRequest('/api/wishlist/toggle', {
          method: 'POST',
          token,
          body: { productId: product.id },
        })
          .then((res) => {
            if (Array.isArray(res?.productIds)) setWishlistIds(res.productIds);
          })
          .catch(() => {});
      }
    },
    [setWishlistIds, showToast, token]
  );

  const wishlistProducts = useMemo(
    () => enrichedProducts.filter((p) => wishlistIds.includes(p.id)),
    [enrichedProducts, wishlistIds]
  );

  // Compare Actions
  const toggleCompare = useCallback(
    (product) => {
      setCompareIds((prev) => {
        if (prev.includes(product.id)) {
          return prev.filter((id) => id !== product.id);
        }
        if (prev.length >= 3) {
          showToast('You can compare up to 3 products at once.', 'info');
          return prev;
        }
        showToast(`Added ${product.name} to comparison`, 'info');
        return [...prev, product.id];
      });
    },
    [showToast]
  );

  const compareProducts = useMemo(
    () => enrichedProducts.filter((p) => compareIds.includes(p.id)),
    [enrichedProducts, compareIds]
  );

  // Quick View + Recently Viewed
  const openQuickView = useCallback(
    (product) => {
      if (!product) return;
      setQuickViewProductId(product.id);
      setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 6));
    },
    [setRecentIds]
  );

  // Review submission (saved directly in SQLite)
  const addReview = useCallback(
    async (productId, reviewPayload) => {
      const updated = await submitProductReview(productId, reviewPayload, token);
      upsertProductInState(updated);
      showToast('Thank you! Your review has been published.', 'success');
      return updated;
    },
    [token, upsertProductInState, showToast]
  );

  // Transactional Checkout persisted to SQLite
  const placeOrder = useCallback(
    async ({ shippingAddress, paymentMethod }) => {
      try {
        const res = await apiRequest('/api/orders', {
          method: 'POST',
          token,
          body: {
            items: cart.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity })),
            shippingAddress,
            paymentMethod,
            promoCode: appliedPromo,
          },
        });

        const savedOrder = res.order;
        setOrders((prev) => [savedOrder, ...prev.filter((o) => o.id !== savedOrder.id)]);
        setCart([]);
        setAppliedPromo(null);
        // Refresh catalog so decremented stock updates live
        loadStoreData();
        showToast(`Order ${savedOrder.id} confirmed!`, 'success');
        return savedOrder;
      } catch (err) {
        // Fallback only if server unreachable
        if (err.name === 'TypeError' || err.name === 'AbortError') {
          const orderId = `NM-${Math.random().toString(36).slice(2, 7).toUpperCase()}-${Date.now()
            .toString()
            .slice(-4)}`;
          const localOrder = {
            id: orderId,
            date: new Date().toISOString(),
            items: [...cart],
            subtotalInr: cartSummary.subtotalInr,
            discountInr: cartSummary.discountInr,
            shippingInr: cartSummary.shippingInr,
            totalInr: cartSummary.totalInr,
            promo: appliedPromo,
            shippingAddress,
            paymentMethod,
            status: 'Confirmed',
          };
          setOrders((prev) => [localOrder, ...prev]);
          setCart([]);
          setAppliedPromo(null);
          showToast(`Order ${orderId} confirmed!`, 'success');
          return localOrder;
        }
        throw err;
      }
    },
    [cart, cartSummary, appliedPromo, token, setOrders, setCart, setAppliedPromo, showToast, loadStoreData]
  );

  // Auth helpers — merges guest cart into DB on login
  const setSession = useCallback(
    async (session) => {
      const guestCartSnapshot = [...cart];
      setAuth(session);
      if (session?.user) {
        showToast(`Welcome, ${session.user.firstName}!`, 'success');
      }
      if (session?.token && guestCartSnapshot.length > 0) {
        try {
          const synced = await apiRequest('/api/cart/sync', {
            method: 'POST',
            token: session.token,
            body: { items: guestCartSnapshot },
          });
          if (Array.isArray(synced?.items)) setCart(synced.items);
        } catch {
          // ignore if offline
        }
      }
    },
    [cart, setAuth, setCart, showToast]
  );

  const logout = useCallback(() => {
    setAuth({ user: null, token: null });
    setAuthModal(null);
    setAdminOpen(false);
    showToast('Signed out successfully.', 'info');
  }, [setAuth, showToast]);

  const resetFilters = useCallback(() => {
    setActiveCategory('all');
    setSearchQuery('');
    setSortBy('match');
    setMaxBudget(null);
  }, []);

  const value = {
    // Data
    products: enrichedProducts,
    loadingProducts,
    apiStatus,
    reloadStoreData: loadStoreData,
    upsertProductInState,
    removeProductFromState,
    categoryCounts,
    recentIds,
    // Currency
    currency,
    setCurrency,
    rates,
    formatPrice,
    // Cart & Checkout
    cart,
    cartSummary,
    appliedPromo,
    applyPromoCode,
    clearPromo: () => setAppliedPromo(null),
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    orders,
    // Reviews
    addReview,
    // Wishlist & Compare
    wishlistIds,
    wishlistProducts,
    toggleWishlist,
    compareIds,
    compareProducts,
    toggleCompare,
    clearCompare: () => setCompareIds([]),
    // Filters
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    maxBudget,
    setMaxBudget,
    matchWeights,
    setMatchWeights,
    resetFilters,
    // Auth
    user,
    token,
    setSession,
    logout,
    // UI Modals & Drawers
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
    quickViewProduct,
    openQuickView,
    closeQuickView: () => setQuickViewProductId(null),
    compareOpen,
    setCompareOpen,
    visualSearchOpen,
    setVisualSearchOpen,
    assistantOpen,
    setAssistantOpen,
    checkoutOpen,
    setCheckoutOpen,
    authModal,
    setAuthModal,
    matchTunerOpen,
    setMatchTunerOpen,
    adminOpen,
    setAdminOpen,
    // Toasts
    toasts,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
