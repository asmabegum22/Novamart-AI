import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { db, initDatabase, mapProductRow } from './db.js';
import {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  getBearerToken,
} from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT) || 5000;
const FREE_SHIPPING_THRESHOLD_INR = Number(process.env.FREE_SHIPPING_THRESHOLD_INR) || 2500;
const STANDARD_SHIPPING_INR = 149;

const dbPath = initDatabase();

// Refresh exchange rates silently from Frankfurter once per 6 hours
let lastFxRefresh = 0;
async function refreshFxRatesIfStale() {
  if (Date.now() - lastFxRefresh < 1000 * 60 * 60 * 6) return;
  lastFxRefresh = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR,EUR,GBP', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return;
    const data = await res.json();
    const now = new Date().toISOString();
    const upsert = db.prepare(`
      INSERT INTO fx_rates (currency, rate_per_usd, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(currency) DO UPDATE SET rate_per_usd = excluded.rate_per_usd, updated_at = excluded.updated_at
    `);
    upsert.run('USD', 1, now);
    if (data?.rates?.INR) upsert.run('INR', Number(data.rates.INR), now);
    if (data?.rates?.EUR) upsert.run('EUR', Number(data.rates.EUR), now);
    if (data?.rates?.GBP) upsert.run('GBP', Number(data.rates.GBP), now);
  } catch {
    // keep cached rates cleanly
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(payload);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthUser(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload?.sub) return null;
  return (
    db
      .prepare(
        'SELECT id, first_name, last_name, username, email, role, created_at FROM users WHERE id = ?'
      )
      .get(payload.sub) || null
  );
}

function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    username: row.username,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}

function getProductReviews(productId) {
  return db
    .prepare(
      'SELECT id, reviewer_name AS reviewerName, rating, comment, created_at AS date FROM reviews WHERE product_id = ? ORDER BY created_at DESC LIMIT 20'
    )
    .all(productId);
}

function getCartForUser(userId) {
  return db
    .prepare(
      `
      SELECT
        c.product_id AS id,
        c.quantity,
        p.name,
        p.brand,
        p.category,
        p.display_category AS displayCategory,
        p.price_inr AS priceInr,
        p.old_price_inr AS oldPriceInr,
        p.image,
        p.stock
      FROM cart_items c
      JOIN products p ON p.id = c.product_id
      WHERE c.user_id = ?
      ORDER BY c.updated_at DESC
    `
    )
    .all(userId);
}

function getOrdersWithItems(whereSql = '', params = []) {
  const orders = db
    .prepare(`SELECT * FROM orders ${whereSql} ORDER BY created_at DESC LIMIT 50`)
    .all(...params);
  const itemStmt = db.prepare(
    'SELECT product_id AS id, product_name AS name, brand, image, price_inr AS priceInr, quantity FROM order_items WHERE order_id = ?'
  );

  return orders.map((o) => ({
    id: o.id,
    date: o.created_at,
    subtotalInr: Number(o.subtotal_inr),
    discountInr: Number(o.discount_inr),
    shippingInr: Number(o.shipping_inr),
    totalInr: Number(o.total_inr),
    promo: o.promo_code,
    paymentMethod: o.payment_method,
    status: o.status,
    shippingAddress: {
      fullName: o.customer_name,
      email: o.customer_email,
      phone: o.phone,
      street: o.street,
      city: o.city,
      pincode: o.pincode,
    },
    items: itemStmt.all(o.id),
  }));
}

function evaluatePromo(code, subtotalInr) {
  const clean = (code || '').trim().toUpperCase();
  if (!clean) return { valid: false, code: null, discountInr: 0, freeShipping: false };
  const row = db
    .prepare('SELECT * FROM promo_codes WHERE UPPER(code) = ? AND active = 1')
    .get(clean);
  if (!row) {
    return {
      valid: false,
      code: null,
      discountInr: 0,
      freeShipping: false,
      message: 'Invalid promo code. Try NOVA10, SAVE20, or FREESHIP.',
    };
  }
  if (subtotalInr < Number(row.min_inr)) {
    return {
      valid: false,
      code: null,
      discountInr: 0,
      freeShipping: false,
      message: `${row.code} requires orders over ₹${Number(row.min_inr).toLocaleString('en-IN')}.`,
    };
  }
  const discountInr =
    row.type === 'percent' ? Math.round((subtotalInr * Number(row.value)) / 100) : 0;
  return {
    valid: true,
    code: row.code,
    discountInr,
    freeShipping: row.type === 'shipping',
    description: row.description,
    message: `Applied: ${row.description}`,
  };
}

function serveStatic(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('NOVAMART AI server running. Run "npm run build" to serve the frontend bundle.');
    return;
  }

  let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    // ===============================================================
    // HEALTH CHECK
    // ===============================================================
    if (pathname === '/api/health' && req.method === 'GET') {
      const products = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
      const users = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
      const orders = db.prepare('SELECT COUNT(*) AS c FROM orders').get().c;
      return sendJson(res, 200, {
        status: 'ok',
        database: 'connected',
        counts: { products, users, orders },
        timestamp: new Date().toISOString(),
      });
    }

    // ===============================================================
    // EXCHANGE RATES
    // ===============================================================
    if (pathname === '/api/rates' && req.method === 'GET') {
      refreshFxRatesIfStale();
      const rows = db.prepare('SELECT currency, rate_per_usd, updated_at FROM fx_rates').all();
      const rates = { USD: 1, INR: 85, EUR: 0.92, GBP: 0.79 };
      let updatedAt = null;
      for (const r of rows) {
        rates[r.currency] = Number(r.rate_per_usd);
        updatedAt = r.updated_at;
      }
      return sendJson(res, 200, { rates, updatedAt });
    }

    // ===============================================================
    // PRODUCTS & REVIEWS
    // ===============================================================
    if (pathname === '/api/products' && req.method === 'GET') {
      const category = (url.searchParams.get('category') || '').trim().toLowerCase();
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      const maxPrice = Number(url.searchParams.get('maxPrice') || 0);
      const sort = url.searchParams.get('sort') || 'featured';

      const clauses = [];
      const params = [];

      if (category && category !== 'all') {
        clauses.push('category = ?');
        params.push(category);
      }
      if (q) {
        clauses.push(
          '(LOWER(name) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(display_category) LIKE ? OR LOWER(description) LIKE ? OR LOWER(tags_json) LIKE ?)'
        );
        const like = `%${q}%`;
        params.push(like, like, like, like, like);
      }
      if (maxPrice > 0) {
        clauses.push('price_inr <= ?');
        params.push(maxPrice);
      }

      const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
      let orderSql = 'ORDER BY featured DESC, rating DESC, created_at DESC';
      if (sort === 'price-asc') orderSql = 'ORDER BY price_inr ASC';
      else if (sort === 'price-desc') orderSql = 'ORDER BY price_inr DESC';
      else if (sort === 'rating') orderSql = 'ORDER BY rating DESC, reviews_count DESC';
      else if (sort === 'discount') orderSql = 'ORDER BY discount_percentage DESC';

      const rows = db.prepare(`SELECT * FROM products ${whereSql} ${orderSql}`).all(...params);
      const products = rows.map((row) => mapProductRow(row, getProductReviews(row.id)));
      return sendJson(res, 200, { products, total: products.length });
    }

    const productMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
    if (productMatch && req.method === 'GET') {
      const id = decodeURIComponent(productMatch[1]);
      const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
      if (!row) return sendJson(res, 404, { error: 'Product not found' });
      return sendJson(res, 200, { product: mapProductRow(row, getProductReviews(id)) });
    }

    const reviewMatch = pathname.match(/^\/api\/products\/([^/]+)\/reviews$/);
    if (reviewMatch && req.method === 'POST') {
      const productId = decodeURIComponent(reviewMatch[1]);
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
      if (!product) return sendJson(res, 404, { error: 'Product not found' });

      const body = await parseJsonBody(req);
      const user = getAuthUser(req);
      const reviewerName = String(
        body.reviewerName || (user ? `${user.first_name} ${user.last_name}`.trim() : '')
      ).trim();
      const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 0)));
      const comment = String(body.comment || '').trim();

      if (!reviewerName || !comment || rating < 1) {
        return sendJson(res, 400, { error: 'Name, rating (1-5), and comment are required.' });
      }

      const id = `rev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const now = new Date().toISOString();

      db.exec('BEGIN');
      try {
        db.prepare(
          'INSERT INTO reviews (id, product_id, user_id, reviewer_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(id, productId, user?.id || null, reviewerName.slice(0, 80), rating, comment.slice(0, 600), now);

        const stats = db
          .prepare('SELECT AVG(rating) AS avgRating, COUNT(*) AS cnt FROM reviews WHERE product_id = ?')
          .get(productId);

        const newCount = Number(product.reviews_count) + 1;
        // Blend existing baseline rating smoothly with live reviews
        const blendedRating = Number(
          ((Number(product.rating) * Math.max(1, Number(product.reviews_count)) + rating) / newCount).toFixed(1)
        );
        const finalRating = stats.cnt >= 5 ? Number(Number(stats.avgRating).toFixed(1)) : blendedRating;

        db.prepare('UPDATE products SET rating = ?, reviews_count = ?, updated_at = ? WHERE id = ?').run(
          finalRating,
          newCount,
          now,
          productId
        );
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      const updatedRow = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
      return sendJson(res, 201, {
        product: mapProductRow(updatedRow, getProductReviews(productId)),
      });
    }

    // ===============================================================
    // AUTHENTICATION
    // ===============================================================
    if (pathname === '/api/auth/register' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const firstName = String(body.firstName || '').trim();
      const lastName = String(body.lastName || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!firstName || !email || !email.includes('@') || password.length < 6) {
        return sendJson(res, 400, {
          error: 'Enter your name, a valid email, and a password of at least 6 characters.',
        });
      }

      const exists = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(email);
      if (exists) {
        return sendJson(res, 409, { error: 'An account with this email already exists.' });
      }

      const baseUsername = email.split('@')[0].replace(/[^a-z0-9_]/gi, '').slice(0, 20) || 'user';
      let username = baseUsername;
      if (db.prepare('SELECT id FROM users WHERE username = ?').get(username)) {
        username = `${baseUsername}_${crypto.randomBytes(2).toString('hex')}`;
      }

      const id = `user-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const now = new Date().toISOString();
      db.prepare(
        'INSERT INTO users (id, first_name, last_name, username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(id, firstName, lastName, username, email, hashPassword(password), 'customer', now);

      const userRow = db
        .prepare('SELECT id, first_name, last_name, username, email, role, created_at FROM users WHERE id = ?')
        .get(id);
      const token = signToken({ sub: id, role: 'customer' });

      return sendJson(res, 201, { user: formatUser(userRow), token });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const identifier = String(body.username || body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!identifier || !password) {
        return sendJson(res, 400, { error: 'Please enter email/username and password.' });
      }

      const userRow = db
        .prepare('SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?')
        .get(identifier, identifier);

      if (!userRow || !verifyPassword(password, userRow.password_hash)) {
        return sendJson(res, 401, {
          error: 'Invalid credentials. Try demo@novamart.ai / demo1234',
        });
      }

      const token = signToken({ sub: userRow.id, role: userRow.role });
      return sendJson(res, 200, { user: formatUser(userRow), token });
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Authentication required' });
      return sendJson(res, 200, { user: formatUser(user) });
    }

    // ===============================================================
    // CART (Authenticated DB Persistence)
    // ===============================================================
    if (pathname === '/api/cart' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      return sendJson(res, 200, { items: getCartForUser(user.id) });
    }

    if (pathname === '/api/cart/sync' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      const body = await parseJsonBody(req);
      const guestItems = Array.isArray(body.items) ? body.items : [];
      const now = new Date().toISOString();

      const upsert = db.prepare(`
        INSERT INTO cart_items (user_id, product_id, quantity, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, product_id) DO UPDATE SET
          quantity = MIN(99, cart_items.quantity + excluded.quantity),
          updated_at = excluded.updated_at
      `);
      for (const item of guestItems) {
        const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(item.id);
        if (!exists) continue;
        const qty = Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1)));
        upsert.run(user.id, item.id, qty, now);
      }
      return sendJson(res, 200, { items: getCartForUser(user.id) });
    }

    if (pathname === '/api/cart' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      const body = await parseJsonBody(req);
      const productId = String(body.productId || '');
      const quantity = Math.max(1, Math.min(99, Math.floor(Number(body.quantity) || 1)));

      const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
      if (!exists) return sendJson(res, 404, { error: 'Product not found' });

      db.prepare(`
        INSERT INTO cart_items (user_id, product_id, quantity, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, product_id) DO UPDATE SET
          quantity = MIN(99, cart_items.quantity + excluded.quantity),
          updated_at = excluded.updated_at
      `).run(user.id, productId, quantity, new Date().toISOString());

      return sendJson(res, 200, { items: getCartForUser(user.id) });
    }

    const cartItemMatch = pathname.match(/^\/api\/cart\/([^/]+)$/);
    if (cartItemMatch && req.method === 'PATCH') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      const productId = decodeURIComponent(cartItemMatch[1]);
      const body = await parseJsonBody(req);
      const quantity = Math.floor(Number(body.quantity) || 0);

      if (quantity <= 0) {
        db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?').run(
          user.id,
          productId
        );
      } else {
        db.prepare('UPDATE cart_items SET quantity = ?, updated_at = ? WHERE user_id = ? AND product_id = ?').run(
          Math.min(99, quantity),
          new Date().toISOString(),
          user.id,
          productId
        );
      }
      return sendJson(res, 200, { items: getCartForUser(user.id) });
    }

    if (cartItemMatch && req.method === 'DELETE') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      const productId = decodeURIComponent(cartItemMatch[1]);
      db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?').run(
        user.id,
        productId
      );
      return sendJson(res, 200, { items: getCartForUser(user.id) });
    }

    if (pathname === '/api/cart' && req.method === 'DELETE') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(user.id);
      return sendJson(res, 200, { items: [] });
    }

    // ===============================================================
    // WISHLIST (Authenticated DB Persistence)
    // ===============================================================
    if (pathname === '/api/wishlist' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      const rows = db
        .prepare('SELECT product_id FROM wishlist_items WHERE user_id = ? ORDER BY created_at DESC')
        .all(user.id);
      return sendJson(res, 200, { productIds: rows.map((r) => r.product_id) });
    }

    if (pathname === '/api/wishlist/toggle' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      const body = await parseJsonBody(req);
      const productId = String(body.productId || '');

      const existing = db
        .prepare('SELECT product_id FROM wishlist_items WHERE user_id = ? AND product_id = ?')
        .get(user.id, productId);
      if (existing) {
        db.prepare('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?').run(
          user.id,
          productId
        );
      } else if (db.prepare('SELECT id FROM products WHERE id = ?').get(productId)) {
        db.prepare('INSERT INTO wishlist_items (user_id, product_id, created_at) VALUES (?, ?, ?)').run(
          user.id,
          productId,
          new Date().toISOString()
        );
      }
      const rows = db
        .prepare('SELECT product_id FROM wishlist_items WHERE user_id = ? ORDER BY created_at DESC')
        .all(user.id);
      return sendJson(res, 200, { productIds: rows.map((r) => r.product_id), saved: !existing });
    }

    // ===============================================================
    // PROMO VALIDATION
    // ===============================================================
    if (pathname === '/api/promos/validate' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const result = evaluatePromo(body.code, Number(body.subtotalInr) || 0);
      return sendJson(res, result.valid ? 200 : 400, result);
    }

    // ===============================================================
    // ORDERS (Transactional Server-Side Checkout)
    // ===============================================================
    if (pathname === '/api/orders' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Sign in required' });
      return sendJson(res, 200, {
        orders: getOrdersWithItems('WHERE user_id = ?', [user.id]),
      });
    }

    if (pathname === '/api/orders' && req.method === 'POST') {
      const user = getAuthUser(req);
      const body = await parseJsonBody(req);
      const itemsInput = Array.isArray(body.items) ? body.items : [];
      const shipping = body.shippingAddress || {};
      const paymentMethod = String(body.paymentMethod || 'upi');

      if (itemsInput.length === 0) {
        return sendJson(res, 400, { error: 'Your cart is empty.' });
      }
      if (
        !String(shipping.fullName || '').trim() ||
        !String(shipping.email || '').trim() ||
        !String(shipping.street || '').trim() ||
        !String(shipping.city || '').trim() ||
        !String(shipping.pincode || '').trim()
      ) {
        return sendJson(res, 400, { error: 'Please complete all required shipping fields.' });
      }

      const orderId = `NM-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${Date.now()
        .toString()
        .slice(-4)}`;
      const now = new Date().toISOString();

      let subtotalInr = 0;
      const verifiedItems = [];

      db.exec('BEGIN');
      try {
        for (const item of itemsInput) {
          const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(String(item.id));
          if (!prod) {
            throw new Error(`Product no longer available: ${item.name || item.id}`);
          }
          const qty = Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1)));
          const linePrice = Number(prod.price_inr);
          subtotalInr += linePrice * qty;

          // Decrement stock safely (floor at 0 for demo resilience)
          db.prepare('UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?').run(
            qty,
            now,
            prod.id
          );

          verifiedItems.push({
            id: prod.id,
            name: prod.name,
            brand: prod.brand,
            image: prod.image,
            priceInr: linePrice,
            quantity: qty,
          });
        }

        const promo = evaluatePromo(body.promoCode, subtotalInr);
        const discountInr = promo.valid ? promo.discountInr : 0;
        const shippingInr =
          subtotalInr >= FREE_SHIPPING_THRESHOLD_INR || (promo.valid && promo.freeShipping)
            ? 0
            : STANDARD_SHIPPING_INR;
        const totalInr = Math.max(0, subtotalInr - discountInr + shippingInr);

        db.prepare(`
          INSERT INTO orders (
            id, user_id, customer_name, customer_email, phone, street, city, pincode,
            payment_method, promo_code, subtotal_inr, discount_inr, shipping_inr, total_inr,
            status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?)
        `).run(
          orderId,
          user?.id || null,
          String(shipping.fullName).trim(),
          String(shipping.email).trim().toLowerCase(),
          String(shipping.phone || '').trim(),
          String(shipping.street).trim(),
          String(shipping.city).trim(),
          String(shipping.pincode).trim(),
          paymentMethod,
          promo.valid ? promo.code : null,
          subtotalInr,
          discountInr,
          shippingInr,
          totalInr,
          now
        );

        const insertItem = db.prepare(`
          INSERT INTO order_items (order_id, product_id, product_name, brand, image, price_inr, quantity)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        for (const vi of verifiedItems) {
          insertItem.run(orderId, vi.id, vi.name, vi.brand, vi.image, vi.priceInr, vi.quantity);
        }

        if (user) {
          db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(user.id);
        }

        db.exec('COMMIT');

        const [order] = getOrdersWithItems('WHERE id = ?', [orderId]);
        return sendJson(res, 201, { order });
      } catch (err) {
        db.exec('ROLLBACK');
        return sendJson(res, 400, { error: err.message || 'Could not place order.' });
      }
    }

    // ===============================================================
    // ADMIN MANAGEMENT (Role-Protected)
    // ===============================================================
    if (pathname.startsWith('/api/admin/')) {
      const user = getAuthUser(req);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Admin access required' });
      }

      if (pathname === '/api/admin/stats' && req.method === 'GET') {
        const productsCount = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
        const lowStockCount = db.prepare('SELECT COUNT(*) AS c FROM products WHERE stock <= 10').get().c;
        const customersCount = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'").get().c;
        const orderStats = db
          .prepare('SELECT COUNT(*) AS c, COALESCE(SUM(total_inr), 0) AS revenue FROM orders')
          .get();
        return sendJson(res, 200, {
          productsCount,
          lowStockCount,
          customersCount,
          ordersCount: orderStats.c,
          revenueInr: Number(orderStats.revenue),
        });
      }

      if (pathname === '/api/admin/orders' && req.method === 'GET') {
        return sendJson(res, 200, { orders: getOrdersWithItems() });
      }

      const adminOrderMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
      if (adminOrderMatch && req.method === 'PATCH') {
        const id = decodeURIComponent(adminOrderMatch[1]);
        const body = await parseJsonBody(req);
        const allowed = ['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
        if (!allowed.includes(body.status)) {
          return sendJson(res, 400, { error: 'Invalid order status' });
        }
        db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(body.status, id);
        const [order] = getOrdersWithItems('WHERE id = ?', [id]);
        if (!order) return sendJson(res, 404, { error: 'Order not found' });
        return sendJson(res, 200, { order });
      }

      if (pathname === '/api/admin/products' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const name = String(body.name || '').trim();
        const brand = String(body.brand || 'NovaMart Select').trim();
        const category = String(body.category || 'fashion').toLowerCase();
        const priceInr = Math.max(99, Math.round(Number(body.priceInr) || 0));
        const oldPriceInr = Math.max(priceInr, Math.round(Number(body.oldPriceInr) || priceInr * 1.15));
        const stock = Math.max(0, Math.floor(Number(body.stock ?? 15)));
        const image =
          String(body.image || '').trim() ||
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop';
        const description =
          String(body.description || '').trim() ||
          `Curated ${name} crafted for quality and everyday performance.`;

        if (!name || priceInr <= 0) {
          return sendJson(res, 400, { error: 'Product name and valid price are required.' });
        }

        const id = `nm-${Date.now()}`;
        const sku = `NM-${category.slice(0, 3).toUpperCase()}-${String(Date.now()).slice(-4)}`;
        const discountPercentage =
          oldPriceInr > priceInr ? Math.round(((oldPriceInr - priceInr) / oldPriceInr) * 100) : 0;
        const displayCategory =
          category === 'home' ? 'HOME & LIVING' : category.toUpperCase();
        const now = new Date().toISOString();

        db.prepare(`
          INSERT INTO products (
            id, sku, name, brand, category, display_category,
            price_inr, old_price_inr, discount_percentage,
            rating, reviews_count, stock, warranty, shipping,
            description, image, images_json, tags_json,
            dominant_tone, featured, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 4.7, 1, ?, '1 Year Warranty', 'Ships in 2 business days', ?, ?, ?, ?, 'neutral', 0, ?, ?)
        `).run(
          id,
          sku,
          name,
          brand,
          category,
          displayCategory,
          priceInr,
          oldPriceInr,
          discountPercentage,
          stock,
          description,
          image,
          JSON.stringify([image]),
          JSON.stringify([category, brand.toLowerCase(), ...name.toLowerCase().split(/\s+/)]),
          now,
          now
        );

        const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
        return sendJson(res, 201, { product: mapProductRow(row, []) });
      }

      const adminProdMatch = pathname.match(/^\/api\/admin\/products\/([^/]+)$/);
      if (adminProdMatch && req.method === 'PATCH') {
        const id = decodeURIComponent(adminProdMatch[1]);
        const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
        if (!existing) return sendJson(res, 404, { error: 'Product not found' });

        const body = await parseJsonBody(req);
        const priceInr = body.priceInr !== undefined ? Math.max(99, Math.round(Number(body.priceInr))) : existing.price_inr;
        const stock = body.stock !== undefined ? Math.max(0, Math.floor(Number(body.stock))) : existing.stock;
        const name = body.name !== undefined ? String(body.name).trim() || existing.name : existing.name;

        db.prepare('UPDATE products SET name = ?, price_inr = ?, stock = ?, updated_at = ? WHERE id = ?').run(
          name,
          priceInr,
          stock,
          new Date().toISOString(),
          id
        );
        const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
        return sendJson(res, 200, { product: mapProductRow(updated, getProductReviews(id)) });
      }

      if (adminProdMatch && req.method === 'DELETE') {
        const id = decodeURIComponent(adminProdMatch[1]);
        db.prepare('DELETE FROM products WHERE id = ?').run(id);
        return sendJson(res, 200, { deleted: true, id });
      }
    }

    // Unknown /api/* route
    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'Endpoint not found' });
    }

    // Serve built SPA frontend
    serveStatic(req, res, pathname);
  } catch (err) {
    console.error('Server error:', err);
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log(`NOVAMART AI full-stack server running at http://localhost:${PORT}`);
  console.log(`SQLite database ready at ${dbPath}`);
  refreshFxRatesIfStale();
});
