export const API_CONFIG = {
  productsBaseUrl:
    import.meta.env.VITE_PRODUCTS_API_URL || 'https://dummyjson.com',
  exchangeRateBaseUrl:
    import.meta.env.VITE_EXCHANGE_RATE_API_URL || 'https://api.frankfurter.dev/v1',
  appName: import.meta.env.VITE_APP_NAME || 'NOVAMART AI',
  freeShippingThresholdInr:
    Number(import.meta.env.VITE_FREE_SHIPPING_THRESHOLD_INR) || 2500,
};

export const CURRENCY_META = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
};

export const FALLBACK_RATES = {
  USD: 1,
  INR: 85.0,
  EUR: 0.92,
  GBP: 0.79,
};

export const CATEGORY_MAP = {
  fashion: {
    id: 'fashion',
    label: 'Fashion',
    index: '01 / STYLE',
    subtitle: 'Discover your signature style',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&auto=format&fit=crop',
    apiCategories: [
      'mens-shirts',
      'mens-shoes',
      'mens-watches',
      'womens-dresses',
      'womens-shoes',
      'womens-watches',
      'womens-bags',
      'womens-jewellery',
      'tops',
      'sunglasses',
    ],
  },
  electronics: {
    id: 'electronics',
    label: 'Electronics',
    index: '02 / TECHNOLOGY',
    subtitle: 'Upgrade your everyday life',
    image:
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700&auto=format&fit=crop',
    apiCategories: [
      'smartphones',
      'laptops',
      'tablets',
      'mobile-accessories',
    ],
  },
  home: {
    id: 'home',
    label: 'Home & Living',
    index: '03 / LIFESTYLE',
    subtitle: 'Make every space special',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700&auto=format&fit=crop',
    apiCategories: ['furniture', 'home-decoration', 'kitchen-accessories'],
  },
  beauty: {
    id: 'beauty',
    label: 'Beauty',
    index: '04 / BEAUTY',
    subtitle: 'Discover your daily essentials',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700&auto=format&fit=crop',
    apiCategories: ['beauty', 'fragrances', 'skin-care'],
  },
};

export const PROMO_CODES = {
  NOVA10: { type: 'percent', value: 10, description: '10% off your order' },
  SAVE20: { type: 'percent', value: 20, description: '20% off orders over ₹3,000', minInr: 3000 },
  FREESHIP: { type: 'shipping', value: 0, description: 'Free express shipping' },
};
