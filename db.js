/**
 * db.js — JSON file-based database layer
 * Abstracts storage so it can later be swapped for SQL/NoSQL without touching route logic.
 */
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_FILE = path.join(__dirname, 'shopwave-db.json');

// ─── In-memory store ──────────────────────────────────────────────────────────
let _db = null;

function getDb() {
  if (!_db) {
    if (fs.existsSync(DB_FILE)) {
      try {
        _db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      } catch {
        _db = null;
      }
    }
    if (!_db || !_db.users) {
      _db = { users: [], products: [], orders: [] };
    }
    seedProducts();
  }
  return _db;
}

function save() {
  fs.writeFileSync(DB_FILE, JSON.stringify(_db, null, 2), 'utf8');
}

function seedProducts() {
  if (_db.products.length > 0) return;

  _db.products = [
    {
      id: uuidv4(), name: 'Wireless Noise-Cancelling Headphones',
      description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio for immersive listening experiences.',
      price: 249.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
      category: 'Electronics', stock: 45, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Minimalist Leather Watch',
      description: 'Elegant timepiece with a genuine leather strap, sapphire crystal glass, and Swiss movement. Water-resistant up to 50 meters.',
      price: 189.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
      category: 'Accessories', stock: 30, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Ergonomic Mechanical Keyboard',
      description: 'Full-size mechanical keyboard with Cherry MX switches, RGB backlighting, and an aluminum frame. Perfect for programmers and gamers.',
      price: 129.99, image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&q=80',
      category: 'Electronics', stock: 60, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Portable Bluetooth Speaker',
      description: '360° sound, 24-hour playtime, IPX7 waterproof rating. The perfect companion for outdoor adventures.',
      price: 89.99, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80',
      category: 'Electronics', stock: 80, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Premium Yoga Mat',
      description: 'Eco-friendly, non-slip yoga mat with alignment lines and carrying strap. 6mm thickness for superior joint support.',
      price: 59.99, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80',
      category: 'Sports', stock: 100, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Stainless Steel Water Bottle',
      description: 'Double-wall vacuum insulated bottle keeps drinks cold 24 hours, hot 12 hours. BPA-free, leak-proof lid. 32oz capacity.',
      price: 34.99, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
      category: 'Sports', stock: 150, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Designer Sunglasses',
      description: 'UV400 polarized lenses with a lightweight titanium frame. Comes with a premium case and cleaning cloth.',
      price: 149.99, image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80',
      category: 'Accessories', stock: 40, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Ceramic Pour-Over Coffee Set',
      description: 'Handcrafted ceramic dripper with a matching carafe. Comes with a pack of filters. Brews 2-4 cups at once.',
      price: 79.99, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
      category: 'Home', stock: 55, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Linen Throw Blanket',
      description: 'Soft, breathable, and durable. Hand-woven from 100% pure linen. Perfect for cozy evenings. Available in multiple colors.',
      price: 69.99, image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80',
      category: 'Home', stock: 70, createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), name: 'Running Shoes',
      description: 'Lightweight, breathable mesh upper with responsive foam cushioning. Ideal for road running and daily training.',
      price: 119.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
      category: 'Sports', stock: 85, createdAt: new Date().toISOString()
    }
  ];
  save();
  console.log('✅ Database seeded with 10 sample products.');
}

// ─── Users ────────────────────────────────────────────────────────────────────
const Users = {
  findByEmail(email) {
    return getDb().users.find(u => u.email === email) || null;
  },
  findById(id) {
    const u = getDb().users.find(u => u.id === id);
    if (!u) return null;
    return { id: u.id, name: u.name, email: u.email, createdAt: u.createdAt };
  },
  create({ name, email, password }) {
    const db = getDb();
    const user = { id: uuidv4(), name, email, password, createdAt: new Date().toISOString() };
    db.users.push(user);
    save();
    return { id: user.id, name: user.name, email: user.email };
  }
};

// ─── Products ─────────────────────────────────────────────────────────────────
const Products = {
  findAll({ category, search } = {}) {
    let products = [...getDb().products];
    if (category && category !== 'All') {
      products = products.filter(p => p.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    return products.sort((a, b) => a.name.localeCompare(b.name));
  },
  findById(id) {
    return getDb().products.find(p => p.id === id) || null;
  },
  decrementStock(id, qty) {
    const db = getDb();
    const p = db.products.find(p => p.id === id);
    if (p && p.stock >= qty) {
      p.stock -= qty;
      save();
      return true;
    }
    return false;
  },
  getCategories() {
    const cats = [...new Set(getDb().products.map(p => p.category))].sort();
    return ['All', ...cats];
  }
};

// ─── Orders ───────────────────────────────────────────────────────────────────
const Orders = {
  create({ userId, items, total, shipping, status = 'processing' }) {
    const db = getDb();
    const order = {
      id: uuidv4(), userId, items, total, shipping, status,
      createdAt: new Date().toISOString()
    };
    db.orders.push(order);
    save();
    return order;
  },
  findByUser(userId) {
    return getDb().orders
      .filter(o => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  findById(id) {
    return getDb().orders.find(o => o.id === id) || null;
  }
};

// ─── Transaction helper (for atomic stock deduction) ──────────────────────────
function withTransaction(fn) {
  // JSON db is synchronous, so just run and save once at the end
  const db = getDb();
  const snapshot = JSON.stringify(db);
  try {
    const result = fn(db);
    save();
    return result;
  } catch (err) {
    // Rollback: restore snapshot
    _db = JSON.parse(snapshot);
    throw err;
  }
}

module.exports = { Users, Products, Orders, getDb, withTransaction };
