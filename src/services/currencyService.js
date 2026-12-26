import { CURRENCY_META, FALLBACK_RATES } from './config.js';
import { apiRequest } from './apiClient.js';

export async function fetchExchangeRates() {
  try {
    const data = await apiRequest('/api/rates', { timeoutMs: 4000 });
    if (data?.rates?.INR) {
      return { rates: data.rates, source: 'live', date: data.updatedAt?.slice(0, 10) || null };
    }
  } catch {
    // fallback silently
  }

  return { rates: FALLBACK_RATES, source: 'fallback', date: null };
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
