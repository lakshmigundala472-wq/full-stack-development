const userKey = 'codealpha-ecommerce-user';
const tokenKey = 'codealpha-ecommerce-token';
const cartKey = 'codealpha-ecommerce-cart';

function getUser() {
  return JSON.parse(localStorage.getItem(userKey) || 'null');
}

function getToken() {
  return localStorage.getItem(tokenKey);
}

function saveUser(user, token) {
  localStorage.setItem(userKey, JSON.stringify(user));
  localStorage.setItem(tokenKey, token);
}

function clearAuth() {
  localStorage.removeItem(userKey);
  localStorage.removeItem(tokenKey);
}

function getCart() {
  return JSON.parse(localStorage.getItem(cartKey) || '[]');
}

function saveCart(cart) {
  localStorage.setItem(cartKey, JSON.stringify(cart));
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Server error');
  }
  return payload;
}

function updateUserLabel() {
  const label = document.getElementById('userLabel');
  const logoutButton = document.getElementById('logoutButton');
  const user = getUser();
  if (label) {
    label.textContent = user ? `Signed in as ${user.name}` : 'Not signed in';
  }
  if (logoutButton) {
    logoutButton.style.display = user ? 'inline-block' : 'none';
    logoutButton.addEventListener('click', () => {
      clearAuth();
      window.location.reload();
    });
  }
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <img src="${product.image}" alt="${product.name}" />
    <h3>${product.name}</h3>
    <p>${product.description}</p>
    <p><strong>$${product.price}</strong></p>
    <div class="card-actions">
      <a href="product.html?id=${product.id}"><button>View Details</button></a>
    </div>
  `;
  return card;
}

async function renderProducts() {
  const list = document.getElementById('product-list');
  if (!list) return;
  const params = new URLSearchParams(window.location.search);
  const query = params.get('q') || '';
  if (query) document.querySelector('.search-form input').value = query;
  const products = await fetchJson(`/api/products?q=${encodeURIComponent(query)}`);
  list.innerHTML = products.length ? '' : '<div class="alert">No products found.</div>';
  products.forEach(product => list.appendChild(createProductCard(product)));
}

function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

async function addToCart(product, quantity) {
  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ ...product, quantity });
  }
  saveCart(cart);
  alert('Added to cart');
}

async function renderProductDetails() {
  const container = document.getElementById('product-detail');
  if (!container) return;
  const id = getQueryParam('id');
  if (!id) {
    container.innerHTML = '<p>Product ID missing.</p>';
    return;
  }
  const product = await fetchJson(`/api/products/${id}`);
  container.innerHTML = `
    <section class="card product-detail-card">
      <img src="${product.image}" alt="${product.name}" />
      <div>
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <p><strong>$${product.price}</strong></p>
        <div class="quantity-control">
          <label>Quantity<input id="quantityInput" type="number" min="1" value="1" /></label>
        </div>
        <button id="addCart">Add to Cart</button>
      </div>
    </section>
  `;
  document.getElementById('addCart').addEventListener('click', () => {
    const quantity = Number(document.getElementById('quantityInput').value);
    addToCart(product, quantity || 1);
  });
}

function renderCart() {
  const section = document.getElementById('cart-section');
  const checkoutSection = document.getElementById('checkout-section');
  if (!section || !checkoutSection) return;
  const cart = getCart();
  if (!cart.length) {
    section.innerHTML = '<div class="alert">Your cart is empty. Add items from the store.</div>';
    checkoutSection.innerHTML = '';
    return;
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  section.innerHTML = '<h2>Cart Items</h2>' + cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <h3>${item.name}</h3>
        <p>Quantity: ${item.quantity}</p>
        <p>Price: $${item.price}</p>
      </div>
      <div><p><strong>$${item.price * item.quantity}</strong></p></div>
    </div>
  `).join('');
  checkoutSection.innerHTML = `
    <h2>Checkout</h2>
    <p><strong>Total: $${total}</strong></p>
    <form id="checkoutForm" class="card">
      <label>Name<input name="name" required /></label>
      <label>Address<textarea name="address" rows="3" required></textarea></label>
      <button type="submit">Place Order</button>
    </form>
  `;
  document.getElementById('checkoutForm').addEventListener('submit', async event => {
    event.preventDefault();
    const user = getUser();
    if (!user) {
      alert('Please login before placing an order.');
      return;
    }
    const form = event.target;
    const formData = new FormData(form);
    const shippingAddress = formData.get('address');
    try {
      const order = await fetchJson('/api/orders', {
        method: 'POST',
        headers: { ...authHeaders() },
        body: JSON.stringify({ items: cart, shippingAddress })
      });
      saveCart([]);
      alert('Order successful!');
      renderCart();
    } catch (error) {
      alert(error.message);
    }
  });
}

async function renderOrders() {
  const section = document.getElementById('orders-section');
  if (!section) return;
  const token = getToken();
  if (!token) {
    section.innerHTML = '<div class="alert">Please login to view order history.</div>';
    return;
  }
  try {
    const orders = await fetchJson('/api/orders', { headers: { ...authHeaders() } });
    if (!orders.length) {
      section.innerHTML = '<div class="alert">No orders yet. Place your first order from the store.</div>';
      return;
    }
    section.innerHTML = orders.map(order => `
      <section class="card order-card">
        <h3>Order #${order.id}</h3>
        <p>Status: ${order.status}</p>
        <p>Total: $${order.total}</p>
        <p>Placed on: ${new Date(order.createdAt).toLocaleString()}</p>
        <div class="order-items">
          ${order.items.map(item => `<div><strong>${item.name}</strong> x ${item.quantity} — $${item.price * item.quantity}</div>`).join('')}
        </div>
      </section>
    `).join('');
  } catch (error) {
    section.innerHTML = `<div class="alert">${error.message}</div>`;
  }
}

function showAuthMessage(message, isError = false) {
  const element = document.getElementById('authMessage');
  if (!element) return;
  element.textContent = message;
  element.className = isError ? 'alert error' : 'alert';
}

function initAuthPage() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.target;
      try {
        const result = await fetchJson('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: form.email.value, password: form.password.value })
        });
        saveUser(result.user, result.token);
        updateUserLabel();
        showAuthMessage('Login successful.');
      } catch (error) {
        showAuthMessage(error.message, true);
      }
    });
  }
  if (registerForm) {
    registerForm.addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.target;
      try {
        const result = await fetchJson('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name: form.name.value, email: form.email.value, password: form.password.value })
        });
        saveUser(result.user, result.token);
        updateUserLabel();
        showAuthMessage('Registration successful.');
      } catch (error) {
        showAuthMessage(error.message, true);
      }
    });
  }
}

function initSearch() {
  const form = document.getElementById('searchForm');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const query = event.target.q.value.trim();
    window.location.search = query ? `?q=${encodeURIComponent(query)}` : '';
  });
}

function initPage() {
  updateUserLabel();
  initSearch();
  const path = window.location.pathname;
  if (path.endsWith('index.html') || path === '/' ) {
    renderProducts();
  }
  if (path.endsWith('product.html')) {
    renderProductDetails();
  }
  if (path.endsWith('cart.html')) {
    renderCart();
  }
  if (path.endsWith('auth.html')) {
    initAuthPage();
  }
  if (path.endsWith('orders.html')) {
    renderOrders();
  }
}

initPage();
