const express = require('express');
const { Products, Orders, withTransaction } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// POST /api/orders — checkout
router.post('/', requireAuth, (req, res) => {
  try {
    const { name, address, city, zip } = req.body;
    if (!name || !address || !city || !zip)
      return res.status(400).json({ error: 'All shipping fields are required.' });

    const cart = req.session.cart || {};
    const cartItems = Object.values(cart);
    if (cartItems.length === 0)
      return res.status(400).json({ error: 'Your cart is empty.' });

    // Validate stock and create order in a pseudo-transaction
    const order = withTransaction((db) => {
      // Validate all stock first
      for (const item of cartItems) {
        const product = db.products.find(p => p.id === item.productId);
        if (!product) throw new Error(`Product "${item.name}" no longer exists.`);
        if (product.stock < item.quantity)
          throw new Error(`"${product.name}" only has ${product.stock} left in stock.`);
      }

      // Build order items
      const orderItems = cartItems.map(item => {
        const product = db.products.find(p => p.id === item.productId);
        return {
          productId: product.id, name: product.name,
          price: product.price, image: product.image, quantity: item.quantity
        };
      });

      // Deduct stock
      for (const item of cartItems) {
        const product = db.products.find(p => p.id === item.productId);
        product.stock -= item.quantity;
      }

      const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

      // Create order in db
      const { v4: uuidv4 } = require('uuid');
      const newOrder = {
        id: uuidv4(), userId: req.session.userId,
        items: orderItems, total: parseFloat(total.toFixed(2)),
        shipping: { name: name.trim(), address: address.trim(), city: city.trim(), zip: zip.trim() },
        status: 'processing', createdAt: new Date().toISOString()
      };
      db.orders.push(newOrder);
      return newOrder;
    });

    // Clear cart
    req.session.cart = {};
    res.status(201).json({ message: 'Order placed successfully!', order });
  } catch (err) {
    if (err.message && !err.message.includes('ENOENT')) {
      return res.status(400).json({ error: err.message });
    }
    console.error('Order error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/orders
router.get('/', requireAuth, (req, res) => {
  try {
    const orders = Orders.findByUser(req.session.userId);
    res.json({ orders });
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/orders/:id
router.get('/:id', requireAuth, (req, res) => {
  try {
    const order = Orders.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (order.userId !== req.session.userId)
      return res.status(403).json({ error: 'Access denied.' });
    res.json({ order });
  } catch (err) {
    console.error('Get order error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
