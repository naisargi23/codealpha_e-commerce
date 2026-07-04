const express = require('express');
const { Products } = require('../db');
const router = express.Router();

// GET /api/products
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;
    const products = Products.findAll({ category, search });
    const categories = Products.getCategories();
    res.json({ products, categories });
  } catch (err) {
    console.error('Products error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  try {
    const product = Products.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product });
  } catch (err) {
    console.error('Product detail error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
