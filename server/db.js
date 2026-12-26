import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';
import { SEED_PRODUCTS, SEED_PROMOS } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, 'novamart.db');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);

export function initDatabase() {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT DEFAULT '',
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      display_category TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      old_price_inr INTEGER NOT NULL,
      discount_percentage INTEGER NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 4.5,
      reviews_count INTEGER NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 10,
      warranty TEXT DEFAULT '1 Year Standard Warranty',
      shipping TEXT DEFAULT 'Ships in 2-4 business days',
      description TEXT DEFAULT '',
      image TEXT NOT NULL,
      images_json TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      dominant_tone TEXT DEFAULT 'neutral',
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      user_id TEXT,
      reviewer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity >= 1),
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      min_inr INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      street TEXT NOT NULL,
      city TEXT NOT NULL,
      pincode TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      promo_code TEXT,
      subtotal_inr INTEGER NOT NULL,
      discount_inr INTEGER NOT NULL DEFAULT 0,
      shipping_inr INTEGER NOT NULL DEFAULT 0,
      total_inr INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      brand TEXT NOT NULL,
      image TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fx_rates (
      currency TEXT PRIMARY KEY,
      rate_per_usd REAL NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
  `);

  const now = new Date().toISOString();

  // Seed default customer & admin accounts
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, first_name, last_name, username, email, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(
      'user-demo-1',
      'Emily',
      'Johnson',
      'emilys',
      'demo@novamart.ai',
      hashPassword('demo1234'),
      'customer',
      now
    );
    insertUser.run(
      'user-admin-1',
      'Store',
      'Admin',
      'admin',
      'admin@novamart.ai',
      hashPassword('admin1234'),
      'admin',
      now
    );
  }

  // Seed promo codes
  const insertPromo = db.prepare(`
    INSERT OR IGNORE INTO promo_codes (code, type, value, min_inr, description, active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);
  for (const promo of SEED_PROMOS) {
    insertPromo.run(promo.code, promo.type, promo.value, promo.minInr, promo.description);
  }

  // Seed fallback FX rates
  const insertRate = db.prepare(`
    INSERT OR IGNORE INTO fx_rates (currency, rate_per_usd, updated_at)
    VALUES (?, ?, ?)
  `);
  insertRate.run('USD', 1, now);
  insertRate.run('INR', 85.0, now);
  insertRate.run('EUR', 0.92, now);
  insertRate.run('GBP', 0.79, now);

  // Seed catalog products & initial reviews
  const prodCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (prodCount === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        id, sku, name, brand, category, display_category,
        price_inr, old_price_inr, discount_percentage,
        rating, reviews_count, stock, warranty, shipping,
        description, image, images_json, tags_json,
        dominant_tone, featured, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertReview = db.prepare(`
      INSERT INTO reviews (id, product_id, user_id, reviewer_name, rating, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const p of SEED_PRODUCTS) {
        insertProd.run(
          p.id,
          p.sku,
          p.name,
          p.brand,
          p.category,
          p.displayCategory,
          p.priceInr,
          p.oldPriceInr,
          p.discountPercentage,
          p.rating,
          p.reviewsCount,
          p.stock,
          p.warranty,
          p.shipping,
          p.description,
          p.image,
          JSON.stringify(p.images || [p.image]),
          JSON.stringify(p.tags || []),
          p.dominantTone || 'neutral',
          p.featured ? 1 : 0,
          now,
          now
        );

        (p.reviews || []).forEach((rev, i) => {
          insertReview.run(
            `rev-${p.id}-${i + 1}`,
            p.id,
            null,
            rev.reviewerName,
            rev.rating,
            rev.comment,
            rev.date || now
          );
        });
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  return DB_PATH;
}

export function mapProductRow(row, reviews = null) {
  if (!row) return null;
  let images = [row.image];
  let tags = [];
  try { images = JSON.parse(row.images_json || '[]'); } catch { /* keep default */ }
  try { tags = JSON.parse(row.tags_json || '[]'); } catch { /* keep default */ }

  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    brand: row.brand,
    category: row.category,
    displayCategory: row.display_category,
    priceInr: Number(row.price_inr),
    oldPriceInr: Number(row.old_price_inr),
    discountPercentage: Number(row.discount_percentage),
    rating: Number(row.rating),
    reviewsCount: Number(row.reviews_count),
    stock: Number(row.stock),
    warranty: row.warranty,
    shipping: row.shipping,
    description: row.description,
    image: row.image,
    images: images.length > 0 ? images : [row.image],
    tags,
    dominantTone: row.dominant_tone || 'neutral',
    featured: Boolean(row.featured),
    reviews: reviews ?? [],
  };
}
