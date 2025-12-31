const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let cartCount = 0;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadProducts();
  updateCartCount();
});

// Auth
async function checkAuth() {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const user = await response.json();
        currentUser = user;
        currentUser.token = token;
        updateAuthUI();
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('userName');
      }
    } catch (err) {
      console.error('Auth check failed:', err);
    }
  }
}

function updateAuthUI() {
  const authMenu = document.getElementById('auth-menu');
  const userMenu = document.getElementById('user-menu');
  
  if (currentUser) {
    authMenu.style.display = 'none';
    userMenu.style.display = 'block';
    document.getElementById('user-name').textContent = localStorage.getItem('userName') || 'User';
  } else {
    authMenu.style.display = 'block';
    userMenu.style.display = 'none';
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('userName', data.name);
      currentUser = { userId: data.userId, email, token: data.token };
      updateAuthUI();
      showAlert('Login successful!', 'success');
      showProducts();
    } else {
      showAlert(data.error || 'Login failed', 'error');
    }
  } catch (err) {
    showAlert('An error occurred', 'error');
  }

  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
}

async function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const passwordConfirm = document.getElementById('register-password-confirm').value;

  if (password !== passwordConfirm) {
    showAlert('Passwords do not match', 'error');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    });

    const data = await response.json();

    if (response.ok) {
      showAlert('Registration successful! Please login.', 'success');
      showLogin();
    } else {
      showAlert(data.error || 'Registration failed', 'error');
    }
  } catch (err) {
    showAlert('An error occurred', 'error');
  }

  document.getElementById('register-name').value = '';
  document.getElementById('register-email').value = '';
  document.getElementById('register-password').value = '';
  document.getElementById('register-password-confirm').value = '';
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('userName');
  currentUser = null;
  updateAuthUI();
  showAlert('Logged out successfully', 'success');
  showProducts();
}

// Products
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/products`);
    const products = await response.json();
    displayProducts(products);
  } catch (err) {
    console.error('Error loading products:', err);
  }
}

function displayProducts(products) {
  const productsList = document.getElementById('products-list');
  productsList.innerHTML = '';

  products.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.onclick = () => showProductDetails(product._id);
    
    card.innerHTML = `
      <img src="${product.image_url || 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(product.name)}" alt="${product.name}" class="product-image" style="width:100%; height:200px; object-fit:cover;">
      <div class="product-info">
        <div class="product-name">${product.name}</div>
        <div class="product-price">$${product.price.toFixed(2)}</div>
        <div class="product-stock">Stock: ${product.stock}</div>
        <div class="product-actions">
          <button onclick="event.stopPropagation(); addToCart('${product._id}')" class="btn btn-primary" style="flex:1;">Add to Cart</button>
          <button onclick="event.stopPropagation(); showProductDetails('${product._id}')" class="btn btn-secondary" style="flex:1;">View Details</button>
        </div>
      </div>
    `;
    
    productsList.appendChild(card);
  });
}

async function showProductDetails(productId) {
  try {
    const response = await fetch(`${API_URL}/products/${encodeURIComponent(productId)}`);
    const product = await response.json();
    
    const detailDiv = document.getElementById('product-detail');
    detailDiv.innerHTML = `
        <img src="${product.image_url || 'https://via.placeholder.com/400x400?text=' + encodeURIComponent(product.name)}" alt="${product.name}" class="product-detail-image" style="width:100%; height:400px; object-fit:cover; border-radius:8px;">
      <div class="product-detail-info">
        <h2>${product.name}</h2>
        <div class="product-detail-price">$${product.price.toFixed(2)}</div>
        <div class="product-detail-description">${product.description || 'No description available'}</div>
        <div class="product-detail-stock">
          Stock Available: <strong>${product.stock}</strong> items
        </div>
        <div class="quantity-selector">
          <button onclick="decreaseQty()">-</button>
          <input type="number" id="detail-quantity" value="1" min="1" max="${product.stock}">
          <button onclick="increaseQty(${product.stock})">+</button>
        </div>
        <button onclick="addToCartFromDetail('${productId}')" class="btn btn-primary btn-block">Add to Cart</button>
      </div>
    `;
    
    hideAllSections();
    document.getElementById('product-details-section').style.display = 'block';
  } catch (err) {
    showAlert('Error loading product details', 'error');
  }
}

function decreaseQty() {
  const input = document.getElementById('detail-quantity');
  if (input.value > 1) input.value = parseInt(input.value) - 1;
}

function increaseQty(max) {
  const input = document.getElementById('detail-quantity');
  if (input.value < max) input.value = parseInt(input.value) + 1;
}

async function addToCartFromDetail(productId) {
  const quantity = parseInt(document.getElementById('detail-quantity').value);
  await addToCart(productId, quantity);
}

async function addToCart(productId, quantity = 1) {
  if (!currentUser) {
    showAlert('Please login to add items to cart', 'error');
    showLogin();
    return;
  }

  try {
    const response = await fetch(`${API_URL}/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentUser.token}`
      },
      body: JSON.stringify({ productId, quantity })
    });

    if (response.ok) {
      showAlert('Product added to cart!', 'success');
      updateCartCount();
    } else {
      showAlert('Error adding to cart', 'error');
    }
  } catch (err) {
    showAlert('An error occurred', 'error');
  }
}

// Cart
async function updateCartCount() {
  if (!currentUser) {
    cartCount = 0;
    document.getElementById('cart-count').textContent = cartCount;
    return;
  }

  try {
    const response = await fetch(`${API_URL}/cart`, {
      headers: { 'Authorization': `Bearer ${currentUser.token}` }
    });
    
    if (response.ok) {
      const items = await response.json();
      cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
      document.getElementById('cart-count').textContent = cartCount;
    }
  } catch (err) {
    console.error('Error updating cart count:', err);
  }
}

async function loadCart() {
  if (!currentUser) {
    showLogin();
    return;
  }

  try {
    const response = await fetch(`${API_URL}/cart`, {
      headers: { 'Authorization': `Bearer ${currentUser.token}` }
    });

    if (response.ok) {
      const items = await response.json();
      displayCart(items);
    }
  } catch (err) {
    showAlert('Error loading cart', 'error');
  }
}

function displayCart(items) {
  const cartItemsDiv = document.getElementById('cart-items');
  const summaryDiv = document.getElementById('cart-summary');
  const emptyDiv = document.getElementById('empty-cart');

  if (items.length === 0) {
    cartItemsDiv.innerHTML = '';
    summaryDiv.style.display = 'none';
    emptyDiv.style.display = 'block';
    return;
  }

  emptyDiv.style.display = 'none';
  cartItemsDiv.innerHTML = '';

  let subtotal = 0;

  items.forEach(item => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
      <div class="cart-item-image">📦</div>
      <div class="cart-item-details">
        <h3>${item.name}</h3>
        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
      </div>
      <div class="cart-item-quantity">
        <button onclick="updateQuantity('${item.product_id}', ${item.quantity - 1})">-</button>
        <input type="number" value="${item.quantity}" readonly>
        <button onclick="updateQuantity('${item.product_id}', ${item.quantity + 1})">+</button>
      </div>
      <div class="cart-item-total">$${itemTotal.toFixed(2)}</div>
      <div class="cart-item-remove">
        <button onclick="removeFromCart('${item.product_id}')">Remove</button>
      </div>
    `;
    
    cartItemsDiv.appendChild(cartItem);
  });

  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('total').textContent = `$${total.toFixed(2)}`;
  summaryDiv.style.display = 'block';
}

async function updateQuantity(productId, newQuantity) {
  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/cart/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentUser.token}`
      },
      body: JSON.stringify({ quantity: newQuantity })
    });

    if (response.ok) {
      loadCart();
      updateCartCount();
    }
  } catch (err) {
    showAlert('Error updating cart', 'error');
  }
}

async function removeFromCart(productId) {
  try {
    const response = await fetch(`${API_URL}/cart/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${currentUser.token}` }
    });

    if (response.ok) {
      loadCart();
      updateCartCount();
    }
  } catch (err) {
    showAlert('Error removing item from cart', 'error');
  }
}

// Orders
async function checkout() {
  if (!currentUser) {
    showLogin();
    return;
  }

  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentUser.token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      showAlert('Order placed successfully!', 'success');
      loadCart();
      updateCartCount();
      showOrders();
    } else {
      showAlert(data.error || 'Error creating order', 'error');
    }
  } catch (err) {
    showAlert('An error occurred', 'error');
  }
}

async function loadOrders() {
  if (!currentUser) {
    showLogin();
    return;
  }

  try {
    const response = await fetch(`${API_URL}/orders`, {
      headers: { 'Authorization': `Bearer ${currentUser.token}` }
    });

    if (response.ok) {
      const orders = await response.json();
      displayOrders(orders);
    }
  } catch (err) {
    showAlert('Error loading orders', 'error');
  }
}

function displayOrders(orders) {
  const ordersList = document.getElementById('orders-list');
  const noOrders = document.getElementById('no-orders');

  if (orders.length === 0) {
    ordersList.innerHTML = '';
    noOrders.style.display = 'block';
    return;
  }

  noOrders.style.display = 'none';
  ordersList.innerHTML = '';

  orders.forEach(order => {
    const date = new Date(order.created_at).toLocaleDateString();
    const card = document.createElement('div');
    card.className = 'order-card';
    card.onclick = () => showOrderDetails(order._id);
    
    card.innerHTML = `
      <div class="order-header">
        <div class="order-id">Order #${order._id}</div>
        <div class="order-status ${order.status}">${order.status.toUpperCase()}</div>
      </div>
      <div class="order-date">${date}</div>
      <div class="order-amount">Total: $${order.total_price.toFixed(2)}</div>
    `;
    
    ordersList.appendChild(card);
  });
}

async function showOrderDetails(orderId) {
  if (!currentUser) {
    showLogin();
    return;
  }

  try {
    const response = await fetch(`${API_URL}/orders/${encodeURIComponent(orderId)}`, {
      headers: { 'Authorization': `Bearer ${currentUser.token}` }
    });

    if (response.ok) {
      const order = await response.json();
      
      let itemsHTML = '';
      order.items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        itemsHTML += `
          <div class="cart-item">
            <div class="cart-item-image">📦</div>
            <div class="cart-item-details">
              <h3>Product ID: ${item.product_id}</h3>
              <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            </div>
            <div class="cart-item-quantity">
              <input type="number" value="${item.quantity}" readonly>
            </div>
            <div class="cart-item-total">$${itemTotal.toFixed(2)}</div>
          </div>
        `;
      });

      const detailDiv = document.getElementById('order-detail');
      detailDiv.innerHTML = `
        <h2>Order #${order.id}</h2>
        <div style="margin-bottom: 1.5rem;">
          <p><strong>Status:</strong> <span class="order-status ${order.status}">${order.status.toUpperCase()}</span></p>
          <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString()}</p>
        </div>
        <h3>Items</h3>
        <div>${itemsHTML}</div>
        <div class="cart-summary">
          <div class="summary-item total">
            <span>Total Amount:</span>
            <span>$${order.total_price.toFixed(2)}</span>
          </div>
        </div>
      `;

      hideAllSections();
      document.getElementById('order-details-section').style.display = 'block';
    }
  } catch (err) {
    showAlert('Error loading order details', 'error');
  }
}

// Navigation
function showProducts() {
  hideAllSections();
  document.getElementById('products-section').style.display = 'block';
  loadProducts();
}

function showCart() {
  if (!currentUser) {
    showAlert('Please login to view your cart', 'error');
    showLogin();
    return;
  }
  hideAllSections();
  document.getElementById('cart-section').style.display = 'block';
  loadCart();
}

function showOrders() {
  if (!currentUser) {
    showAlert('Please login to view your orders', 'error');
    showLogin();
    return;
  }
  hideAllSections();
  document.getElementById('orders-section').style.display = 'block';
  loadOrders();
}

function showLogin() {
  hideAllSections();
  document.getElementById('login-section').style.display = 'block';
}

function showRegister() {
  hideAllSections();
  document.getElementById('register-section').style.display = 'block';
}

function hideAllSections() {
  document.getElementById('products-section').style.display = 'none';
  document.getElementById('product-details-section').style.display = 'none';
  document.getElementById('cart-section').style.display = 'none';
  document.getElementById('orders-section').style.display = 'none';
  document.getElementById('order-details-section').style.display = 'none';
  document.getElementById('login-section').style.display = 'none';
  document.getElementById('register-section').style.display = 'none';
}

// Utility
function showAlert(message, type = 'success') {
  const container = document.querySelector('.container');
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  container.insertBefore(alert, container.firstChild);

  setTimeout(() => {
    alert.remove();
  }, 3000);
}
