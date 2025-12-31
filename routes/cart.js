const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { getDatabase, ObjectId } = require('../database');

const SECRET_KEY = 'your-secret-key-change-in-production';

const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get cart items
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const userId = new ObjectId(req.userId);
    
    const cartItems = await db.collection('cart').aggregate([
      { $match: { user_id: userId } },
      {
        $lookup: {
          from: 'products',
          localField: 'product_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 1,
          user_id: 1,
          product_id: 1,
          quantity: 1,
          name: '$product.name',
          price: '$product.price',
          stock: '$product.stock'
        }
      }
    ]).toArray();

    res.json(cartItems);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add to cart
router.post('/', authenticateToken, async (req, res) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity) {
    return res.status(400).json({ error: 'Product ID and quantity are required' });
  }

  try {
    const db = getDatabase();
    const userId = new ObjectId(req.userId);
    const productObjectId = new ObjectId(productId);

    const existingItem = await db.collection('cart').findOne({
      user_id: userId,
      product_id: productObjectId
    });

    if (existingItem) {
      await db.collection('cart').updateOne(
        { user_id: userId, product_id: productObjectId },
        { $inc: { quantity: quantity } }
      );
    } else {
      await db.collection('cart').insertOne({
        user_id: userId,
        product_id: productObjectId,
        quantity
      });
    }

    res.json({ message: 'Product added to cart' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove from cart
router.delete('/:productId', authenticateToken, async (req, res) => {
  const { productId } = req.params;

  try {
    const db = getDatabase();
    const userId = new ObjectId(req.userId);
    const productObjectId = new ObjectId(productId);

    await db.collection('cart').deleteOne({
      user_id: userId,
      product_id: productObjectId
    });

    res.json({ message: 'Product removed from cart' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update cart item quantity
router.put('/:productId', authenticateToken, async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid quantity' });
  }

  try {
    const db = getDatabase();
    const userId = new ObjectId(req.userId);
    const productObjectId = new ObjectId(productId);

    await db.collection('cart').updateOne(
      { user_id: userId, product_id: productObjectId },
      { $set: { quantity } }
    );

    res.json({ message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
