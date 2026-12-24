/**
 * Dynamic AI Match Score engine.
 * Computes a transparent 0-99% compatibility score based on user weights,
 * budget fit, rating quality, discount value, search relevance, and wishlist affinity.
 */
export function computeMatchScore(
  product,
  {
    maxBudget = null,
    searchQuery = '',
    wishlistCategories = new Set(),
    weights = { budget: 35, rating: 40, discount: 25 },
  }
) {
  const totalWeight = Math.max(1, weights.budget + weights.rating + weights.discount);

  // Budget score: 100 if no cap or comfortably within budget, drops gracefully above
  let budgetScore = 92;
  if (maxBudget && maxBudget > 0) {
    if (product.priceInr <= maxBudget * 0.75) budgetScore = 98;
    else if (product.priceInr <= maxBudget) budgetScore = 88;
    else budgetScore = Math.max(20, 80 - ((product.priceInr - maxBudget) / maxBudget) * 100);
  } else {
    // Reward good mid-range affordability when no explicit cap is set
    budgetScore = product.priceInr <= 5000 ? 96 : product.priceInr <= 25000 ? 88 : 78;
  }

  // Rating score: map 3.0..5.0 -> 45..100
  const ratingScore = Math.min(100, Math.max(40, ((product.rating - 2.5) / 2.5) * 100));

  // Discount score: map 0..35% -> 45..100
  const discountScore = Math.min(100, 45 + (product.discountPercentage || 0) * 1.8);

  let weighted =
    (budgetScore * weights.budget +
      ratingScore * weights.rating +
      discountScore * weights.discount) /
    totalWeight;

  // Affinity boost for wishlisted categories
  if (wishlistCategories.has(product.category)) {
    weighted += 6;
  }

  // Search query relevance boost
  const q = (searchQuery || '').trim().toLowerCase();
  if (q) {
    const hay = `${product.name} ${product.brand} ${product.displayCategory} ${product.tags.join(' ')}`.toLowerCase();
    if (product.name.toLowerCase().includes(q)) weighted += 9;
    else if (hay.includes(q)) weighted += 5;
  }

  const score = Math.round(Math.min(99, Math.max(52, weighted)));

  return {
    score,
    breakdown: {
      budget: Math.round(budgetScore),
      rating: Math.round(ratingScore),
      discount: Math.round(discountScore),
    },
  };
}

/**
 * Intelligent natural-language shopping assistant engine.
 * Parses budget constraints, categories, intent (compare / best rated / gift / deals),
 * and returns contextual responses paired with real product picks from the catalog.
 */
export function runAssistantQuery(query, products, formatPrice) {
  const raw = (query || '').trim();
  const q = raw.toLowerCase();

  // Extract budget like "under 3000", "below ₹5,000", "max 2000", "budget 1500"
  let maxPrice = null;
  const budgetMatch = q.match(/(?:under|below|less than|within|budget|max|upto|up to)\s*[₹$]?\s*([\d,]+)\s*(k)?/);
  if (budgetMatch) {
    let val = Number(budgetMatch[1].replace(/,/g, ''));
    if (budgetMatch[2] === 'k') val *= 1000;
    if (val > 0) maxPrice = val;
  }

  // Detect category intent
  let targetCategory = null;
  if (/headphone|earphone|audio|music|laptop|computer|phone|mobile|smartwatch|tablet|tech|electronic|gadget/.test(q)) {
    targetCategory = 'electronics';
  } else if (/shoe|sneaker|watch|bag|handbag|purse|dress|shirt|fashion|style|wear|sunglass|jewel/.test(q)) {
    targetCategory = 'fashion';
  } else if (/lamp|light|cushion|pillow|wall|art|decor|sofa|chair|table|home|living|kitchen|furniture/.test(q)) {
    targetCategory = 'home';
  } else if (/skin|serum|cream|lipstick|makeup|perfume|fragrance|scent|beauty|cosmetic/.test(q)) {
    targetCategory = 'beauty';
  }

  let pool = [...products];

  // Keyword matching for specific product types
  const stopWords = new Set([
    'show', 'me', 'find', 'best', 'good', 'cheap', 'top', 'rated', 'under', 'below',
    'less', 'than', 'within', 'for', 'the', 'a', 'an', 'i', 'want', 'need', 'looking',
    'please', 'with', 'budget', 'compare', 'deal', 'deals', 'discount', 'sale', 'gifts',
    'gift', 'recommend', 'recommendations', 'products', 'items', 'options', 'my', 'max',
  ]);
  const tokens = q
    .replace(/[₹$?,!.]/g, '')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !stopWords.has(t) && !/^\d+k?$/.test(t));

  if (maxPrice) {
    pool = pool.filter((p) => p.priceInr <= maxPrice);
  }

  if (tokens.length > 0) {
    const keywordMatches = pool.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.displayCategory} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
      return tokens.some((tok) => hay.includes(tok));
    });
    if (keywordMatches.length > 0) {
      pool = keywordMatches;
    } else if (targetCategory) {
      pool = pool.filter((p) => p.category === targetCategory);
    }
  } else if (targetCategory) {
    pool = pool.filter((p) => p.category === targetCategory);
  }

  // Sort by intent
  let intentLabel = 'top recommendations';
  if (/deal|discount|off|sale|cheap|budget|saving/.test(q)) {
    pool.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
    intentLabel = 'biggest savings';
  } else if (/best|top|rating|rated|review|quality/.test(q)) {
    pool.sort((a, b) => b.rating - a.rating);
    intentLabel = 'highest rated picks';
  } else if (/low|affordable|cheapest/.test(q)) {
    pool.sort((a, b) => a.priceInr - b.priceInr);
    intentLabel = 'most affordable options';
  } else {
    pool.sort((a, b) => b.rating * 10 + b.discountPercentage - (a.rating * 10 + a.discountPercentage));
  }

  const picks = pool.slice(0, 4);

  if (picks.length === 0) {
    const fallback = [...products].sort((a, b) => a.priceInr - b.priceInr).slice(0, 3);
    return {
      text: maxPrice
        ? `I didn't find an exact match under ${formatPrice(maxPrice)}. Here are our most affordable alternatives right now:`
        : `I couldn't find an exact match for "${raw}". Here are a few popular picks you might love:`,
      products: fallback,
      suggestedAction: maxPrice ? { type: 'budget', value: maxPrice } : null,
    };
  }

  const parts = [`Here are the **${intentLabel}**`];
  if (targetCategory) parts.push(`in **${targetCategory}**`);
  if (maxPrice) parts.push(`under **${formatPrice(maxPrice)}**`);
  parts.push(`— ${picks.length} ${picks.length === 1 ? 'item' : 'items'} matched your request:`);

  return {
    text: parts.join(' '),
    products: picks,
    suggestedAction:
      /compare/.test(q) && picks.length >= 2
        ? { type: 'compare', products: picks.slice(0, 3) }
        : maxPrice
        ? { type: 'budget', value: maxPrice }
        : null,
  };
}
