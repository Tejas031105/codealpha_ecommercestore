# E-Commerce Store

A full-stack e-commerce application with product listings, shopping cart, user authentication, and order processing.

## Features

✅ **Product Listings** - Browse all available products with prices and stock information
✅ **Shopping Cart** - Add products to cart with quantity adjustment
✅ **Product Details Page** - View detailed information about each product
✅ **User Registration/Login** - Create accounts and authenticate users
✅ **Order Processing** - Create orders from shopping cart with total calculation
✅ **Order History** - View all placed orders with items and details
✅ **Responsive Design** - Works on desktop and mobile devices

## Tech Stack

### Frontend
- HTML5
- CSS3 (Responsive design)
- Vanilla JavaScript (ES6+)

### Backend
- Node.js
- Express.js
- MongoDB (NoSQL Database)
- JWT Authentication
- Bcrypt (Password hashing)

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- MongoDB (running locally or connection string)
- MongoDB Compass (optional, for visual database management)

### Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure MongoDB Connection**
   - Ensure MongoDB is running on `mongodb://localhost:27017` or update `.env` file with your MongoDB URI
   - If using MongoDB Compass, connect to `mongodb://localhost:27017` to view the database

3. **Start the Server**
   ```bash
   npm start
   ```
   The server will run on `http://localhost:5000`

4. **Access the Application**
   Open your browser and visit: `http://localhost:5000`

## Project Structure

```
├── server.js              # Express server entry point
├── database.js            # SQLite database setup and initialization
├── package.json           # Project dependencies
├── routes/
│   ├── auth.js           # Authentication endpoints (login, register)
│   ├── products.js       # Product listing endpoints
│   ├── cart.js           # Shopping cart endpoints
│   └── orders.js         # Order processing endpoints
└── public/
    ├── index.html        # Main HTML page
    ├── styles.css        # CSS styling
    └── app.js            # Frontend JavaScript logic
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product details

### Cart
- `GET /api/cart` - Get user's cart items
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:productId` - Update item quantity
- `DELETE /api/cart/:productId` - Remove item from cart

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create order from cart
- `GET /api/orders/:orderId` - Get order details

## Sample Products

The database is pre-populated with sample products:
- Laptop ($999.99)
- Wireless Mouse ($29.99)
- USB-C Cable ($19.99)
- Mechanical Keyboard ($149.99)
- Monitor ($499.99)
- Webcam ($79.99)

## User Flow

1. **Register/Login** - Create an account or login
2. **Browse Products** - View all available products
3. **View Details** - Click on a product to see full details
4. **Add to Cart** - Add items with desired quantity
5. **Checkout** - Proceed to create an order
6. **View Orders** - Check order history and details

## Database Schema (MongoDB)

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  name: String,
  created_at: Date
}
```

### Products Collection
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,
  stock: Number,
  image_url: String,
  created_at: Date
}
```

### Cart Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId,
  product_id: ObjectId,
  quantity: Number
}
```

### Orders Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId,
  total_price: Number,
  status: String,
  created_at: Date
}
```

### Order Items Collection
```javascript
{
  _id: ObjectId,
  order_id: ObjectId,
  product_id: ObjectId,
  quantity: Number,
  price: Number
}
```

## Features Implementation

### Shopping Cart ✅
- Add products with quantity
- Update quantities
- Remove items
- Calculate totals with tax

### Product Details Page ✅
- Display full product information
- Show stock availability
- Quantity selector before adding to cart

### Order Processing ✅
- Create orders from cart items
- Automatic stock deduction
- Clear cart after order
- Store order history with items

### User Authentication ✅
- Secure registration with password hashing
- JWT-based login
- Token-based API authentication
- Session persistence

## Future Enhancements

- Payment gateway integration
- Email notifications
- Product reviews and ratings
- Advanced search and filtering
- Order tracking
- Admin panel
- Wishlist feature
- Product categories

## Development

For development with auto-reload:
```bash
npm run dev
```

This requires `nodemon` to be installed (already included in dependencies).

## License

MIT

## Support

For issues or questions, please refer to the documentation or create an issue in the repository.
