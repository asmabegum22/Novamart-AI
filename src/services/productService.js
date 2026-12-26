import { apiRequest } from './apiClient.js';
import { SEED_PRODUCTS } from '../../server/seedData.js';

// Local fallback only used if the backend server isn't reachable (e.g., static-only hosting)
export const FALLBACK_PRODUCTS = SEED_PRODUCTS.map((p) => ({
  ...p,
  featured: Boolean(p.featured),
  reviews: p.reviews || [],
}));

export async function fetchProductsCatalog() {
  try {
    const data = await apiRequest('/api/products', { timeoutMs: 5000 });
    if (Array.isArray(data?.products) && data.products.length > 0) {
      return {
        products: data.products,
        source: 'live',
        apiCount: data.products.length,
      };
    }
  } catch (error) {
    return {
      products: FALLBACK_PRODUCTS,
      source: 'fallback',
      apiCount: 0,
      error: error?.message,
    };
  }

  return {
    products: FALLBACK_PRODUCTS,
    source: 'fallback',
    apiCount: 0,
  };
}

export async function searchRemoteProducts(query) {
  if (!query || query.trim().length < 2) return [];
  try {
    const data = await apiRequest(`/api/products?q=${encodeURIComponent(query.trim())}`, {
      timeoutMs: 3500,
    });
    return Array.isArray(data?.products) ? data.products.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export async function submitProductReview(productId, review, token) {
  const data = await apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews`, {
    method: 'POST',
    body: review,
    token,
  });
  return data.product;
}

export async function validatePromoOnServer(code, subtotalInr) {
  return apiRequest('/api/promos/validate', {
    method: 'POST',
    body: { code, subtotalInr },
  });
}

// Admin API helpers
export async function fetchAdminStats(token) {
  return apiRequest('/api/admin/stats', { token });
}

export async function fetchAdminOrders(token) {
  const data = await apiRequest('/api/admin/orders', { token });
  return data.orders || [];
}

export async function updateOrderStatus(orderId, status, token) {
  const data = await apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    body: { status },
    token,
  });
  return data.order;
}

export async function createProductAdmin(product, token) {
  const data = await apiRequest('/api/admin/products', {
    method: 'POST',
    body: product,
    token,
  });
  return data.product;
}

export async function updateProductAdmin(productId, updates, token) {
  const data = await apiRequest(`/api/admin/products/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    body: updates,
    token,
  });
  return data.product;
}

export async function deleteProductAdmin(productId, token) {
  return apiRequest(`/api/admin/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
    token,
  });
}
