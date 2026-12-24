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
import { fetchProductsCatalog, FALLBACK_PRODUCTS } from '../services/productService.js';
import { computeMatchScore } from '../services/aiAssistantService.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  // Catalog & Live API Status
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
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null); // 'login' | 'signup' | 'account' | null
  const [matchTunerOpen, setMatchTunerOpen] = useState(false);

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

  // Load live exchange rates & products catalog
  const loadStoreData = useCallback(async () => {
    setLoadingProducts(true);
    setApiStatus((prev) => ({ ...prev, products: 'loading', fx: 'loading', error: null }));

    const fxResult = await fetchExchangeRates();
    setRates(fxResult.rates);

    const catalogResult = await fetchProductsCatalog(fxResult.rates.INR);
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

  // Helper: currency formatter bound to live rates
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

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts = { all: enrichedProducts.length, fashion: 0, electronics: 0, home: 0, beauty: 0 };
    enrichedProducts.forEach((p) => {
      if (counts[p.category] !== undefined) counts[p.category]++;
    });
    return counts;
  }, [enrichedProducts]);

  // Cart Actions
  const addToCart = useCallback(
    (product, quantity = 1) => {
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
    },
    [setCart, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId, delta) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.id === productId ? { ...item, quantity: item.quantity + delta } : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    [setCart]
  );

  const removeFromCart = useCallback(
    (productId) => {
      setCart((prev) => prev.filter((item) => item.id !== productId));
      showToast('Removed item from cart', 'info');
    },
    [setCart, showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
  }, [setCart, setAppliedPromo]);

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
    },
    [setWishlistIds, showToast]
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
      setQuickViewProduct(product);
      setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 6));
    },
    [setRecentIds]
  );

  // Orders
  const placeOrder = useCallback(
    ({ shippingAddress, paymentMethod }) => {
      const orderId = `NM-${Math.random().toString(36).slice(2, 7).toUpperCase()}-${Date.now()
        .toString()
        .slice(-4)}`;
      const newOrder = {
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
      setOrders((prev) => [newOrder, ...prev]);
      clearCart();
      showToast(`Order ${orderId} confirmed!`, 'success');
      return newOrder;
    },
    [cart, cartSummary, appliedPromo, setOrders, clearCart, showToast]
  );

  // Auth helpers
  const setSession = useCallback(
    (session) => {
      setAuth(session);
      if (session?.user) {
        showToast(`Welcome, ${session.user.firstName}!`, 'success');
      }
    },
    [setAuth, showToast]
  );

  const logout = useCallback(() => {
    setAuth({ user: null, token: null });
    setAuthModal(null);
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
    user: auth?.user || null,
    token: auth?.token || null,
    setSession,
    logout,
    // UI Modals & Drawers
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
    quickViewProduct,
    openQuickView,
    closeQuickView: () => setQuickViewProduct(null),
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
