const { MongoClient, ObjectId } = require('mongodb');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'ecommerce';

let db = null;
let client = null;

const connectDB = async () => {
  try {
    client = new MongoClient(MONGO_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
    return db;
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
    throw err;
  }
};

const initializeDatabase = async () => {
  if (!db) {
    await connectDB();
  }

  try {
    // Create collections with validation
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);

    // Users collection
    if (!collectionNames.includes('users')) {
      await db.createCollection('users');
      await db.collection('users').createIndex({ email: 1 }, { unique: true });
    }

    // Products collection
    if (!collectionNames.includes('products')) {
      await db.createCollection('products');
    }

    // Cart collection
    if (!collectionNames.includes('cart')) {
      await db.createCollection('cart');
      await db.collection('cart').createIndex({ user_id: 1, product_id: 1 }, { unique: true });
    }

    // Orders collection
    if (!collectionNames.includes('orders')) {
      await db.createCollection('orders');
    }

    // Insert sample products if empty
    const productCount = await db.collection('products').countDocuments();
    if (productCount === 0) {
      await db.collection('products').insertMany([
        {
          _id: new ObjectId(),
          name: 'Laptop',
          description: 'High-performance laptop for work and gaming',
          price: 999.99,
          stock: 10,
          image_url: '/images/laptop.jpg',
          created_at: new Date()
        },
        {
          _id: new ObjectId(),
          name: 'Wireless Mouse',
          description: 'Ergonomic wireless mouse with long battery life',
          price: 29.99,
          stock: 50,
          image_url: '/images/mouse.jpg',
          created_at: new Date()
        },
        {
          _id: new ObjectId(),
          name: 'USB-C Cable',
          description: 'Fast USB-C charging and data cable',
          price: 19.99,
          stock: 100,
          image_url: '/images/cable.jpg',
          created_at: new Date()
        },
        {
          _id: new ObjectId(),
          name: 'Mechanical Keyboard',
          description: 'RGB mechanical keyboard with cherry MX switches',
          price: 149.99,
          stock: 25,
          image_url: '/images/keyboard.jpg',
          created_at: new Date()
        },
        {
          _id: new ObjectId(),
          name: 'Monitor',
          description: '27 inch 4K monitor for professional work',
          price: 499.99,
          stock: 15,
          image_url: '/images/monitor.jpg',
          created_at: new Date()
        },
        {
          _id: new ObjectId(),
          name: 'Webcam',
          description: '1080p HD webcam with microphone',
          price: 79.99,
          stock: 30,
          image_url: '/images/webcam.jpg',
          created_at: new Date()
        }
      ]);
      console.log('Sample products inserted');
    }

    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Error initializing database:', err);
    throw err;
  }
};

const getDatabase = () => {
  if (!db) {
    throw new Error('Database not connected');
  }
  return db;
};

module.exports = {
  connectDB,
  getDatabase,
  initializeDatabase,
  ObjectId
};
