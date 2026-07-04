const express = require('express');
const { Products } = require('../db');
const router = express.Router();

function getCart(req) {
  if (!req.session.cart) req.session.cart = {};
  return req.session.cart;
}

function buildCartResponse(cart) {
  return { cart, itemCount: Object.values(cart).reduce((s, i) => s + i.quantity, 0) };
}

// GET /api/cart
router.get('/', (req, res) => {
  const cart = getCart(req);
  res.json(buildCartResponse(cart));
});

// POST /api/cart — add or update item
router.post('/', (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required.' });

    const product = Products.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found.' });

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1) return res.status(400).json({ error: 'Invalid quantity.' });

    const cart = getCart(req);
    const existing = cart[productId] ? cart[productId].quantity : 0;
    const newQty = existing + qty;

    if (newQty > product.stock) {
      return res.status(400).json({ error: `Only ${product.stock} in stock. You already have ${existing} in your cart.` });
    }

    cart[productId] = {
      productId,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: newQty,
      stock: product.stock
    };

    req.session.cart = cart;
    res.json({ message: 'Added to cart!', ...buildCartResponse(cart) });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// PUT /api/cart/:productId — set quantity
router.put('/:productId', (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const cart = getCart(req);

    if (!cart[productId]) return res.status(404).json({ error: 'Item not in cart.' });

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1) {
      delete cart[productId];
      req.session.cart = cart;
      return res.json({ message: 'Item removed.', ...buildCartResponse(cart) });
    }

    const product = Products.findById(productId);
    if (qty > product.stock) {
      return res.status(400).json({ error: `Only ${product.stock} in stock.` });
    }

    cart[productId].quantity = qty;
    cart[productId].stock = product.stock;
    req.session.cart = cart;
    res.json({ message: 'Cart updated.', ...buildCartResponse(cart) });
  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// DELETE /api/cart/:productId
router.delete('/:productId', (req, res) => {
  try {
    const { productId } = req.params;
    const cart = getCart(req);
    delete cart[productId];
    req.session.cart = cart;
    res.json({ message: 'Item removed.', ...buildCartResponse(cart) });
  } catch (err) {
    console.error('Remove cart error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
