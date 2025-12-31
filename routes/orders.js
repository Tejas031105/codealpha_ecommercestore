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

// Get user's orders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const userId = new ObjectId(req.userId);
    
    const orders = await db.collection('orders').find({ user_id: userId }).sort({ created_at: -1 }).toArray();

    for (let order of orders) {
      order.items = await db.collection('order_items').find({ order_id: order._id }).toArray();
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create order from cart
router.post('/', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const userId = new ObjectId(req.userId);

    // Get cart items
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
          product_id: 1,
          quantity: 1,
          price: '$product.price'
        }
      }
    ]).toArray();

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total
    const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Create order
    const orderResult = await db.collection('orders').insertOne({
      user_id: userId,
      total_price: totalPrice,
      status: 'pending',
      created_at: new Date()
    });

    // Create order items
    for (let item of cartItems) {
      await db.collection('order_items').insertOne({
        order_id: orderResult.insertedId,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price
      });

      // Decrease product stock
      await db.collection('products').updateOne(
        { _id: item.product_id },
        { $inc: { stock: -item.quantity } }
      );
    }

    // Clear cart
    await db.collection('cart').deleteMany({ user_id: userId });

    res.status(201).json({ message: 'Order created successfully', orderId: orderResult.insertedId });
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// Get order details
router.get('/:orderId', authenticateToken, async (req, res) => {
  const { orderId } = req.params;

  try {
    const db = getDatabase();
    const userId = new ObjectId(req.userId);
    const orderObjectId = new ObjectId(orderId);

    const order = await db.collection('orders').findOne({
      _id: orderObjectId,
      user_id: userId
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.items = await db.collection('order_items').find({ order_id: orderObjectId }).toArray();

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
