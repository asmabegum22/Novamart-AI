/**
 * Client-side visual similarity analyzer using Canvas API.
 * Extracts average RGB / dominant color tone from an uploaded image and matches
 * against product tones + filename keywords.
 */
function classifyRgbTone(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = (r + g + b) / 3;
  const sat = max - min;

  if (lum < 68) return { tone: 'dark', label: 'Deep Charcoal / Obsidian' };
  if (sat < 26) return { tone: 'neutral', label: 'Clean Neutral / Minimal' };
  if (r > g + 35 && r > b + 35) return { tone: 'red', label: 'Bold Crimson / Terracotta' };
  if (g > r + 15 && g > b + 10) return { tone: 'green', label: 'Sage / Botanical Green' };
  if (b > r + 15 && b >= g) return { tone: 'cool', label: 'Cool Navy / Steel Blue' };
  return { tone: 'warm', label: 'Warm Copper / Amber' };
}

export async function analyzeImageForProducts(fileOrUrl, products) {
  const isFile = fileOrUrl instanceof File;
  const nameHint = isFile ? fileOrUrl.name.toLowerCase() : String(fileOrUrl).toLowerCase();

  let detected = { tone: 'neutral', label: 'Neutral Palette', hex: '#54877D' };

  if (isFile) {
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(fileOrUrl);
      });

      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = dataUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = 24;
      canvas.height = 24;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 24, 24);
      const { data } = ctx.getImageData(0, 0, 24, 24);

      let r = 0,
        g = 0,
        b = 0,
        count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
      }
      if (count > 0) {
        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);
        const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
        detected = { ...classifyRgbTone(r, g, b), hex };
      }
    } catch {
      // fall through gracefully with hint matching
    }
  }

  // Score every product by keyword hint + dominant color tone + rating
  const scored = products.map((p) => {
    let score = 50 + (p.rating || 4) * 5;
    if (p.dominantTone === detected.tone) score += 28;
    else if (
      (detected.tone === 'warm' && p.dominantTone === 'neutral') ||
      (detected.tone === 'neutral' && p.dominantTone === 'warm')
    ) {
      score += 14;
    }

    const hay = `${p.name} ${p.displayCategory} ${p.tags.join(' ')}`.toLowerCase();
    nameHint
      .replace(/[^a-z0-9]+/g, ' ')
      .split(' ')
      .filter((w) => w.length > 2)
      .forEach((word) => {
        if (hay.includes(word)) score += 32;
      });

    return { product: p, visualConfidence: Math.min(98, Math.round(score)) };
  });

  scored.sort((a, b) => b.visualConfidence - a.visualConfidence);

  return {
    detected,
    matches: scored.slice(0, 6),
  };
}
