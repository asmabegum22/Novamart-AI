import { API_CONFIG, CURRENCY_META, FALLBACK_RATES } from './config.js';

const CACHE_KEY = 'novamart_fx_rates_v1';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

export async function fetchExchangeRates() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.rates?.INR) {
      return { rates: cached.rates, source: 'live-cache', date: cached.date };
    }
  } catch {
    // ignore storage read issues
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(
      `${API_CONFIG.exchangeRateBaseUrl}/latest?base=USD&symbols=INR,EUR,GBP`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`FX API HTTP ${res.status}`);
    const data = await res.json();

    const rates = {
      USD: 1,
      INR: Number(data?.rates?.INR) || FALLBACK_RATES.INR,
      EUR: Number(data?.rates?.EUR) || FALLBACK_RATES.EUR,
      GBP: Number(data?.rates?.GBP) || FALLBACK_RATES.GBP,
    };

    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ rates, date: data.date, timestamp: Date.now() })
      );
    } catch {
      // ignore storage write issues
    }

    return { rates, source: 'live', date: data.date };
  } catch {
    clearTimeout(timeout);
    return { rates: FALLBACK_RATES, source: 'fallback', date: null };
  }
}

export function formatMoney(amountInInr, currency = 'INR', rates = FALLBACK_RATES) {
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const inrPerUsd = rates.INR || FALLBACK_RATES.INR;
  const targetPerUsd = rates[currency] || 1;

  const converted =
    currency === 'INR'
      ? amountInInr
      : (amountInInr / inrPerUsd) * targetPerUsd;

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    maximumFractionDigits: currency === 'INR' ? 0 : 2,
  }).format(converted);
}
