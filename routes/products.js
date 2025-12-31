const express = require('express');
const router = express.Router();
const { getDatabase, ObjectId } = require('../database');

// Get all products
router.get('/', async (req, res) => {
  try {
    const db = getDatabase();
    const products = await db.collection('products').find({}).toArray();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const db = getDatabase();
    const product = await db.collection('products').findOne({ _id: new ObjectId(id) });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
