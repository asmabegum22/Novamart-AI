import { API_CONFIG, CATEGORY_MAP } from './config.js';

// Curated flagship catalog matching NOVAMART AI's signature products.
// Used both as guaranteed hero items and as seamless fallback if offline.
export const FALLBACK_PRODUCTS = [
  {
    id: 'nm-1',
    sku: 'NM-AUD-001',
    name: 'Wireless Headphones',
    brand: 'NovaAudio',
    category: 'electronics',
    displayCategory: 'ELECTRONICS',
    priceInr: 2499,
    oldPriceInr: 3199,
    discountPercentage: 22,
    rating: 4.8,
    reviewsCount: 128,
    stock: 24,
    warranty: '1 Year Brand Warranty',
    shipping: 'Ships in 1-2 business days',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=700&auto=format&fit=crop',
    ],
    tags: ['headphones', 'audio', 'wireless', 'bluetooth', 'music', 'tech'],
    dominantTone: 'warm',
    description:
      'Studio-grade active noise cancellation, 40-hour battery life, and plush memory foam cushions designed for immersive everyday listening.',
    reviews: [
      { reviewerName: 'Aarav Sharma', rating: 5, comment: 'Crisp bass and super comfortable for long work sessions.', date: '2026-11-12' },
      { reviewerName: 'Meera Nair', rating: 5, comment: 'Battery genuinely lasts a full work week.', date: '2026-11-04' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-2',
    sku: 'NM-ACC-002',
    name: 'Classic Watch',
    brand: 'Chronos Atelier',
    category: 'fashion',
    displayCategory: 'ACCESSORIES',
    priceInr: 1899,
    oldPriceInr: 2299,
    discountPercentage: 17,
    rating: 4.7,
    reviewsCount: 96,
    stock: 18,
    warranty: '2 Year Movement Warranty',
    shipping: 'Free gift box included',
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=700&auto=format&fit=crop',
    ],
    tags: ['watch', 'classic', 'minimal', 'accessories', 'gift', 'fashion'],
    dominantTone: 'neutral',
    description:
      'Minimalist stainless-steel timepiece with sapphire-coated mineral glass, precision quartz movement, and water resistance up to 50m.',
    reviews: [
      { reviewerName: 'Rohan Mehta', rating: 5, comment: 'Clean minimalist look that pairs with everything.', date: '2026-10-29' },
      { reviewerName: 'Ananya Verma', rating: 4, comment: 'Bought as a gift—packaging feels genuinely premium.', date: '2026-10-18' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-3',
    sku: 'NM-FTW-003',
    name: 'Running Shoes',
    brand: 'StrideLab',
    category: 'fashion',
    displayCategory: 'FOOTWEAR',
    priceInr: 3199,
    oldPriceInr: 4299,
    discountPercentage: 26,
    rating: 4.9,
    reviewsCount: 214,
    stock: 31,
    warranty: '6 Month Sole Warranty',
    shipping: 'Free size exchange',
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=700&auto=format&fit=crop',
    ],
    tags: ['shoes', 'running', 'sneakers', 'footwear', 'sports', 'fitness'],
    dominantTone: 'red',
    description:
      'Featherweight breathable knit upper paired with responsive foam cushioning for high-energy runs and effortless all-day walking.',
    reviews: [
      { reviewerName: 'Vikram Patel', rating: 5, comment: 'Featherlight and amazing grip on morning jogs.', date: '2026-12-01' },
      { reviewerName: 'Diya Kapoor', rating: 5, comment: 'True to size and super stylish color pop.', date: '2026-11-22' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-4',
    sku: 'NM-TEC-004',
    name: 'Smartwatch',
    brand: 'NovaPulse',
    category: 'electronics',
    displayCategory: 'ELECTRONICS',
    priceInr: 3499,
    oldPriceInr: 4299,
    discountPercentage: 19,
    rating: 4.6,
    reviewsCount: 85,
    stock: 15,
    warranty: '1 Year Warranty',
    shipping: 'Ships in 24 hours',
    image:
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=700&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop',
    ],
    tags: ['smartwatch', 'watch', 'fitness', 'tracker', 'wearable', 'tech'],
    dominantTone: 'dark',
    description:
      'Bright AMOLED display, continuous SpO2 & heart-rate monitoring, Bluetooth calling, and 7-day battery life with IP68 protection.',
    reviews: [
      { reviewerName: 'Karthik Rao', rating: 5, comment: 'Display is crisp even in bright sunlight.', date: '2026-11-19' },
      { reviewerName: 'Priya Menon', rating: 4, comment: 'Accurate step and sleep tracking for the price.', date: '2026-11-08' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-5',
    sku: 'NM-LAP-005',
    name: 'Modern Laptop',
    brand: 'ApexBook',
    category: 'electronics',
    displayCategory: 'ELECTRONICS',
    priceInr: 54999,
    oldPriceInr: 60999,
    discountPercentage: 10,
    rating: 4.8,
    reviewsCount: 76,
    stock: 9,
    warranty: '2 Year Onsite Warranty',
    shipping: 'Insured express delivery',
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700&auto=format&fit=crop',
    ],
    tags: ['laptop', 'computer', 'work', 'coding', 'ultrabook', 'tech'],
    dominantTone: 'cool',
    description:
      'Ultra-thin aluminum chassis with a vivid 14-inch IPS display, fast NVMe storage, 16GB RAM, and all-day battery engineered for creators.',
    reviews: [
      { reviewerName: 'Siddharth Joshi', rating: 5, comment: 'Compiles fast, stays whisper quiet, gorgeous keyboard.', date: '2026-12-03' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-6',
    sku: 'NM-BAG-006',
    name: 'Elegant Handbag',
    brand: 'Maison Vera',
    category: 'fashion',
    displayCategory: 'FASHION',
    priceInr: 2199,
    oldPriceInr: 2799,
    discountPercentage: 21,
    rating: 4.7,
    reviewsCount: 112,
    stock: 14,
    warranty: '1 Year Craft Warranty',
    shipping: 'Ships in dust bag',
    image:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700&auto=format&fit=crop',
    ],
    tags: ['handbag', 'bag', 'purse', 'fashion', 'style', 'accessories'],
    dominantTone: 'warm',
    description:
      'Structured vegan-leather tote with brushed brass hardware, organized inner pockets, and detachable shoulder strap.',
    reviews: [
      { reviewerName: 'Neha Kulkarni', rating: 5, comment: 'Fits my tablet, planner, and essentials effortlessly.', date: '2026-11-15' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-7',
    sku: 'NM-HOM-007',
    name: 'Modern Table Lamp',
    brand: 'LumaHome',
    category: 'home',
    displayCategory: 'HOME & LIVING',
    priceInr: 1499,
    oldPriceInr: 1799,
    discountPercentage: 17,
    rating: 4.6,
    reviewsCount: 64,
    stock: 22,
    warranty: '1 Year Warranty',
    shipping: 'Breakage-proof packaging',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700&auto=format&fit=crop',
    ],
    tags: ['lamp', 'light', 'desk', 'home', 'decor', 'interior'],
    dominantTone: 'warm',
    description:
      'Warm ambient LED desk lamp with three dimmable color temperatures and a matte brushed-metal finish for cozy corners.',
    reviews: [
      { reviewerName: 'Kabir Das', rating: 5, comment: 'Warm glow transformed my bedside table immediately.', date: '2026-11-10' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-8',
    sku: 'NM-HOM-008',
    name: 'Designer Cushion',
    brand: 'Kora Living',
    category: 'home',
    displayCategory: 'HOME & LIVING',
    priceInr: 799,
    oldPriceInr: 899,
    discountPercentage: 11,
    rating: 4.5,
    reviewsCount: 52,
    stock: 40,
    warranty: '30 Day Easy Return',
    shipping: 'Ships in 2 days',
    image:
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=700&auto=format&fit=crop',
    ],
    tags: ['cushion', 'pillow', 'sofa', 'home', 'living', 'decor'],
    dominantTone: 'neutral',
    description:
      'Handwoven textured linen cushion cover with plush hypoallergenic fill—effortlessly elevates sofas, chairs, and reading nooks.',
    reviews: [
      { reviewerName: 'Ishita Bose', rating: 5, comment: 'Fabric feels rich and holds shape well.', date: '2026-10-25' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-9',
    sku: 'NM-HOM-009',
    name: 'Wall Art Decor',
    brand: 'Atelier Prints',
    category: 'home',
    displayCategory: 'HOME & LIVING',
    priceInr: 1299,
    oldPriceInr: 1599,
    discountPercentage: 19,
    rating: 4.7,
    reviewsCount: 43,
    stock: 19,
    warranty: 'Fade-Resistant Print',
    shipping: 'Ready to hang',
    image:
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop',
    ],
    tags: ['wall art', 'art', 'painting', 'decor', 'home', 'frame'],
    dominantTone: 'warm',
    description:
      'Gallery-grade archival canvas print with rich botanical tones, stretched over kiln-dried pine for effortless wall styling.',
    reviews: [
      { reviewerName: 'Tanya Sen', rating: 5, comment: 'Colors look even more refined in person.', date: '2026-11-28' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-10',
    sku: 'NM-BTY-010',
    name: 'Daily Skincare Kit',
    brand: 'Botanica Dew',
    category: 'beauty',
    displayCategory: 'BEAUTY',
    priceInr: 1699,
    oldPriceInr: 1999,
    discountPercentage: 15,
    rating: 4.9,
    reviewsCount: 137,
    stock: 28,
    warranty: 'Dermatologist Tested',
    shipping: 'Ships temperature-safe',
    image:
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',
    ],
    tags: ['skincare', 'serum', 'beauty', 'glow', 'kit', 'routine'],
    dominantTone: 'neutral',
    description:
      'Complete 3-step gentle cleanser, niacinamide glow serum, and barrier-repair moisturizer formulated for radiant everyday skin.',
    reviews: [
      { reviewerName: 'Rhea Gupta', rating: 5, comment: 'Visible glow within two weeks and zero irritation.', date: '2026-12-02' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-11',
    sku: 'NM-BTY-011',
    name: 'Velvet Matte Lipstick',
    brand: 'Rouge Nova',
    category: 'beauty',
    displayCategory: 'BEAUTY',
    priceInr: 699,
    oldPriceInr: 799,
    discountPercentage: 13,
    rating: 4.6,
    reviewsCount: 91,
    stock: 55,
    warranty: 'Cruelty-Free Formula',
    shipping: 'Ships in 24 hours',
    image:
      'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=700&auto=format&fit=crop',
    ],
    tags: ['lipstick', 'makeup', 'matte', 'beauty', 'lip', 'cosmetics'],
    dominantTone: 'red',
    description:
      'Weightless velvet matte pigment infused with vitamin E and jojoba oil for rich 10-hour wear without drying.',
    reviews: [
      { reviewerName: 'Sneha Iyer', rating: 5, comment: 'Stays put through coffee and feels like silk.', date: '2026-11-16' },
    ],
    source: 'curated',
  },
  {
    id: 'nm-12',
    sku: 'NM-BTY-012',
    name: 'Signature Perfume',
    brand: 'Maison Solis',
    category: 'beauty',
    displayCategory: 'BEAUTY',
    priceInr: 1899,
    oldPriceInr: 2399,
    discountPercentage: 21,
    rating: 4.8,
    reviewsCount: 105,
    stock: 21,
    warranty: '100% Authentic Fragrance',
    shipping: 'Protective gift wrap',
    image:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?w=700&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1541643600914-78b084683601?w=700&auto=format&fit=crop',
    ],
    tags: ['perfume', 'fragrance', 'scent', 'beauty', 'gift', 'luxury'],
    dominantTone: 'neutral',
    description:
      'Modern eau de parfum opening with crisp bergamot and white tea over warm cedarwood and subtle amber notes.',
    reviews: [
      { reviewerName: 'Aisha Khan', rating: 5, comment: 'Subtle, refined, and lasts all evening.', date: '2026-11-30' },
    ],
    source: 'curated',
  },
];

function mapApiCategoryToAppCategory(apiCategory = '') {
  const lower = apiCategory.toLowerCase();
  for (const [appCat, config] of Object.entries(CATEGORY_MAP)) {
    if (config.apiCategories.includes(lower)) {
      return appCat;
    }
  }
  if (lower.includes('beauty') || lower.includes('skin') || lower.includes('frag')) {
    return 'beauty';
  }
  if (lower.includes('home') || lower.includes('furn') || lower.includes('kitchen')) {
    return 'home';
  }
  if (lower.includes('phone') || lower.includes('laptop') || lower.includes('tech') || lower.includes('tablet')) {
    return 'electronics';
  }
  return 'fashion';
}

function guessToneFromText(text = '') {
  const t = text.toLowerCase();
  if (/red|crimson|rose|pink|ruby/.test(t)) return 'red';
  if (/blue|navy|silver|steel|cool|cyan|slate/.test(t)) return 'cool';
  if (/green|sage|olive|mint|forest|teal/.test(t)) return 'green';
  if (/gold|amber|wood|leather|brown|warm|cream|beige/.test(t)) return 'warm';
  if (/black|dark|obsidian|charcoal/.test(t)) return 'dark';
  return 'neutral';
}

function normalizeDummyJsonProduct(p, inrPerUsd = 85) {
  const appCategory = mapApiCategoryToAppCategory(p.category);
  const discount = Math.round(Number(p.discountPercentage) || 0);
  // Scale DummyJSON USD prices realistically to INR (round to nearest ₹49/₹99 feel)
  const rawInr = Number(p.price) * inrPerUsd;
  const priceInr = Math.max(299, Math.round(rawInr / 50) * 50 - 1);
  const oldPriceInr =
    discount > 2
      ? Math.round(priceInr / (1 - discount / 100) / 50) * 50 - 1
      : Math.round((priceInr * 1.15) / 50) * 50 - 1;

  const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : [p.thumbnail];

  return {
    id: `dj-${p.id}`,
    apiId: p.id,
    sku: p.sku || `DJ-${p.id}`,
    name: p.title,
    brand: p.brand || 'NovaMart Select',
    category: appCategory,
    displayCategory: (p.category || appCategory).replace(/-/g, ' ').toUpperCase(),
    priceInr,
    oldPriceInr: oldPriceInr > priceInr ? oldPriceInr : priceInr + 200,
    discountPercentage: discount || Math.round(((oldPriceInr - priceInr) / oldPriceInr) * 100),
    rating: Number(p.rating) || 4.3,
    reviewsCount: Array.isArray(p.reviews) ? p.reviews.length * 18 + (p.id % 27) + 12 : 42,
    stock: Number(p.stock ?? 10),
    warranty: p.warrantyInformation || '1 Year Standard Warranty',
    shipping: p.shippingInformation || 'Ships in 2-4 business days',
    returnPolicy: p.returnPolicy || '30-day easy returns',
    image: p.thumbnail || images[0],
    images,
    tags: [
      ...(Array.isArray(p.tags) ? p.tags : []),
      p.category,
      p.brand || '',
      appCategory,
    ]
      .filter(Boolean)
      .map((s) => s.toLowerCase()),
    dominantTone: guessToneFromText(`${p.title} ${p.description} ${p.category}`),
    description: p.description || 'Discover curated quality at NOVAMART AI.',
    reviews: Array.isArray(p.reviews) ? p.reviews : [],
    source: 'api',
  };
}

export async function fetchProductsCatalog(inrPerUsd = 85) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(
      `${API_CONFIG.productsBaseUrl}/products?limit=48&select=id,title,description,category,price,discountPercentage,rating,stock,tags,brand,sku,warrantyInformation,shippingInformation,reviews,returnPolicy,images,thumbnail`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Products API returned ${res.status}`);
    }

    const data = await res.json();
    if (!Array.isArray(data.products) || data.products.length === 0) {
      throw new Error('Empty catalog returned from API');
    }

    // Keep only categories that belong gracefully to our storefront,
    // blend curated signature products first so the brand identity shines.
    const apiProducts = data.products
      .filter((p) => !['groceries', 'vehicle', 'motorcycle'].includes(p.category))
      .map((p) => normalizeDummyJsonProduct(p, inrPerUsd));

    return {
      products: [...FALLBACK_PRODUCTS, ...apiProducts],
      source: 'live',
      apiCount: apiProducts.length,
    };
  } catch (error) {
    clearTimeout(timeout);
    return {
      products: FALLBACK_PRODUCTS,
      source: 'fallback',
      apiCount: 0,
      error: error?.message || 'Unable to reach product API',
    };
  }
}

export async function searchRemoteProducts(query, inrPerUsd = 85) {
  if (!query || query.trim().length < 2) return [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(
      `${API_CONFIG.productsBaseUrl}/products/search?q=${encodeURIComponent(query.trim())}&limit=12`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data.products)) return [];
    return data.products
      .filter((p) => !['groceries', 'vehicle', 'motorcycle'].includes(p.category))
      .map((p) => normalizeDummyJsonProduct(p, inrPerUsd));
  } catch {
    clearTimeout(timeout);
    return [];
  }
}
