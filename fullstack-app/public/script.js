const state = {
  token: null,
  user: null,
  cart: []
};

const views = {
  shop: document.getElementById('shopView'),
  feed: document.getElementById('feedView'),
  profile: document.getElementById('profileView')
};

const elements = {
  productsGrid: document.getElementById('productsGrid'),
  productsPerLoad: document.getElementById('productsPerLoad'),
  cartItems: document.getElementById('cartItems'),
  cartTotal: document.getElementById('cartTotal'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  searchInput: document.getElementById('searchInput'),
  searchBtn: document.getElementById('searchBtn'),
  authBtn: document.getElementById('authBtn'),
  publishPostBtn: document.getElementById('publishPostBtn'),
  postContent: document.getElementById('postContent'),
  postComposer: document.getElementById('postComposer'),
  feedList: document.getElementById('feedList'),
  profileSummary: document.getElementById('profileSummary'),
  profilePanel: document.getElementById('profilePanel'),
  profileName: document.getElementById('profileName'),
  profileEmail: document.getElementById('profileEmail'),
  profileFollowers: document.getElementById('profileFollowers'),
  profileFollowing: document.getElementById('profileFollowing'),
  orderList: document.getElementById('orderList'),
  profilePosts: document.getElementById('profilePosts'),
  myPostsList: document.getElementById('myPostsList'),
  modal: document.getElementById('modal'),
  modalContent: document.getElementById('modalContent'),
  closeModal: document.getElementById('closeModal'),
  navButtons: document.querySelectorAll('.nav-button'),
  productCardTemplate: document.getElementById('productCardTemplate')
};

// feed per-load selector element (may be null on very small screens)
elements.feedPerLoad = document.getElementById('feedPerLoad');

async function api(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const response = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Service unavailable' }));
    throw new Error(error.error || 'Request failed.');
  }
  return response.json();
}

function showView(view) {
  Object.values(views).forEach(v => v.classList.remove('active'));
  views[view].classList.add('active');
  elements.navButtons.forEach(button => button.classList.toggle('active', button.dataset.view === view));
  if (view === 'shop') loadProducts();
  if (view === 'feed') loadFeed();
  if (view === 'profile') loadProfile();
}

function openModal(content) {
  elements.modalContent.innerHTML = '';
  elements.modalContent.appendChild(content);
  elements.modal.classList.remove('hidden');
}

function closeModal() {
  elements.modal.classList.add('hidden');
}

async function loadProducts(query = '') {
  if (window._productsLoading) return;
  window._productsLoading = true;
  const pageSize = window.productsPageSize || 6;
  const offset = window.productsOffset || 0;
  let resp;
  try {
    const parts = [];
    if (query) parts.push(`q=${encodeURIComponent(query)}`);
    parts.push(`limit=${pageSize}`);
    parts.push(`offset=${offset}`);
    const qs = parts.join('&');
    resp = await api(`/products?${qs}`);
  } catch (err) {
    showToast(err.message || 'Failed to load products');
    window._productsLoading = false;
    return;
  }
  const products = Array.isArray(resp) ? resp : (resp.items || []);
  const total = Array.isArray(resp) ? (resp.length || 0) : (resp.total || 0);
  if (!offset) elements.productsGrid.innerHTML = '';
  products.forEach(product => {
    const card = elements.productCardTemplate.content.cloneNode(true);
    card.querySelector('.product-image').src = product.image;
    card.querySelector('.product-logo').src = product.logo || product.image;
    card.querySelector('.product-logo').alt = `${product.name || 'Product'} logo`;
    card.querySelector('.product-title').textContent = product.name || 'Unknown Product';
    card.querySelector('.product-category').textContent = product.category || 'General';
    card.querySelector('.product-price').textContent = `$${Number(product.price || 0).toFixed(2)}`;
    card.querySelector('.product-description').textContent = product.description || 'No description available.';
    card.querySelector('.add-to-cart-btn').addEventListener('click', () => addToCart(product));
    elements.productsGrid.appendChild(card);
  });
  // update offset and control visibility
  window.productsOffset = offset + products.length;
  const loadMoreBtn = document.getElementById('loadMoreProducts');
  const totalCount = typeof total !== 'undefined' ? total : resp.total || 0;
  if (totalCount > (window.productsOffset || 0)) loadMoreBtn.classList.remove('hidden');
  else loadMoreBtn.classList.add('hidden');
  window._productsLoading = false;
}

// Infinite scroll: load more when near bottom on shop view
function initInfiniteScroll() {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const loadMoreBtn = document.getElementById('loadMoreProducts');
      if (!loadMoreBtn || loadMoreBtn.classList.contains('hidden')) return;
      const rect = loadMoreBtn.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 200) {
        loadProducts(elements.searchInput.value.trim());
      }
    });
  });
}

function updateCart() {
  elements.cartItems.innerHTML = '';
  let total = 0;
  state.cart.forEach(item => {
    total += item.price * item.quantity;
    const row = document.createElement('div');
    row.className = 'feed-card';
    row.innerHTML = `
      <strong>${item.name}</strong>
      <div>${item.quantity} × $${item.price.toFixed(2)}</div>
    `;
    elements.cartItems.appendChild(row);
  });
  elements.cartTotal.textContent = `$${total.toFixed(2)}`;
}

function addToCart(product) {
  const existing = state.cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else state.cart.push({ ...product, quantity: 1 });
  updateCart();
}

async function checkout() {
  if (!state.user) return showToast('Login to place orders.');
  if (!state.cart.length) return showToast('Your cart is empty.');
  const address = prompt('Enter shipping address:');
  if (!address) return;
  try {
    await api('/orders', 'POST', { items: state.cart, shippingAddress: address });
    state.cart = [];
    updateCart();
    showToast('Order placed successfully.');
    if (views.profile.classList.contains('active')) loadProfile();
  } catch (error) {
    showToast(error.message);
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.95);color:white;padding:12px 18px;border-radius:999px;box-shadow:0 12px 30px rgba(0,0,0,0.25);z-index:50;';
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

async function showAuthModal() {
  const panel = document.createElement('div');
  panel.className = 'composer';
  panel.innerHTML = `
    <h2>Login or Register</h2>
    <input id="authName" placeholder="Name (register only)" />
    <input id="authEmail" type="email" placeholder="Email" />
    <input id="authPassword" type="password" placeholder="Password" />
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <button id="loginAction" class="primary">Login</button>
      <button id="registerAction" class="primary">Register</button>
    </div>
  `;
  openModal(panel);
  panel.querySelector('#loginAction').addEventListener('click', async () => {
    const email = panel.querySelector('#authEmail').value.trim();
    const password = panel.querySelector('#authPassword').value.trim();
    try {
      const response = await api('/auth/login', 'POST', { email, password });
      state.token = response.token;
      state.user = response.user;
      closeModal();
      showToast('Logged in successfully.');
      updateAuthState();
      if (views.profile.classList.contains('active')) loadProfile();
    } catch (error) {
      showToast(error.message);
    }
  });
  panel.querySelector('#registerAction').addEventListener('click', async () => {
    const name = panel.querySelector('#authName').value.trim();
    const email = panel.querySelector('#authEmail').value.trim();
    const password = panel.querySelector('#authPassword').value.trim();
    try {
      const response = await api('/auth/register', 'POST', { name, email, password });
      state.token = response.token;
      state.user = response.user;
      closeModal();
      showToast('Registration successful.');
      updateAuthState();
      if (views.profile.classList.contains('active')) loadProfile();
    } catch (error) {
      showToast(error.message);
    }
  });
}

function updateAuthState() {
  elements.authBtn.textContent = state.user ? `Logout (${state.user.name})` : 'Login / Register';
  elements.postComposer.classList.toggle('hidden', !state.user);
  if (!state.user) {
    elements.profilePanel.classList.add('hidden');
    elements.profilePosts.classList.add('hidden');
    elements.profileSummary.textContent = 'Login to see your profile, orders and posts.';
  }
}

async function loadFeed() {
  if (!state.user) {
    elements.feedList.innerHTML = '<div class="feed-card"><em>Login to view and publish feed content.</em></div>';
    document.getElementById('loadMoreFeed').classList.add('hidden');
    return;
  }
  const pageSize = window.feedPageSize || 5;
  const offset = window.feedOffset || 0;
  const resp = await api(`/posts?limit=${pageSize}&offset=${offset}`);
  const posts = Array.isArray(resp) ? resp : (resp.items || []);
  const totalPosts = Array.isArray(resp) ? (resp.length || 0) : (resp.total || 0);
  if (!offset) elements.feedList.innerHTML = '';
  if (!posts.length && offset === 0) {
    elements.feedList.innerHTML = '<div class="feed-card"><em>No posts yet. Be the first to share!</em></div>';
    document.getElementById('loadMoreFeed').classList.add('hidden');
    return;
  }
  posts.forEach(post => {
    const card = document.createElement('article');
    card.className = 'feed-card';
    const followLabel = post.authorFollowed ? 'Following' : 'Follow';
    card.innerHTML = `
      <div class="feed-meta">
        <span><strong>${post.authorName}</strong></span>
        <span>${new Date(post.createdAt).toLocaleString()}</span>
      </div>
      <p>${post.content}</p>
      <div class="feed-actions">
        <button class="small-button like-btn">${post.likedByMe ? 'Unlike' : 'Like'} (${post.likes})</button>
        <button class="small-button comment-btn">Comment (${post.comments.length})</button>
        <button class="small-button follow-btn">${followLabel}</button>
      </div>
    `;
    card.querySelector('.like-btn').addEventListener('click', async () => {
      await api('/like', 'POST', { postId: post.id });
      loadFeed();
    });
    card.querySelector('.comment-btn').addEventListener('click', () => {
      const content = prompt('Add a comment:');
      if (!content) return;
      api('/comments', 'POST', { postId: post.id, content }).then(() => loadFeed()).catch(error => showToast(error.message));
    });
    card.querySelector('.follow-btn').addEventListener('click', async () => {
      await api('/follow', 'POST', { targetId: post.authorId });
      loadFeed();
    });
    elements.feedList.appendChild(card);
  });
  window.feedOffset = offset + posts.length;
  const loadMoreFeedBtn = document.getElementById('loadMoreFeed');
  const totalCount = typeof totalPosts !== 'undefined' ? totalPosts : resp.total || 0;
  if (totalCount > (window.feedOffset || 0)) loadMoreFeedBtn.classList.remove('hidden');
  else loadMoreFeedBtn.classList.add('hidden');
}

async function loadProfile() {
  if (!state.user) return;
  const profile = await api('/profile');
  elements.profilePanel.classList.remove('hidden');
  elements.profilePosts.classList.remove('hidden');
  elements.profileSummary.textContent = 'Your personal profile and order history.';
  elements.profileName.textContent = profile.name;
  elements.profileEmail.textContent = profile.email;
  elements.profileFollowers.textContent = profile.followers;
  elements.profileFollowing.textContent = profile.following;
  elements.orderList.innerHTML = profile.orders?.length ? profile.orders.map(order => {
    const item = document.createElement('div');
    item.className = 'feed-card';
    item.innerHTML = `<strong>Order #${order.id}</strong><div>${order.items.length} items</div><div>Total: $${order.total.toFixed(2)}</div><div>Status: ${order.status}</div>`;
    return item;
  }) : '<div class="feed-card"><em>No orders yet.</em></div>';
  elements.myPostsList.innerHTML = profile.posts.length ? profile.posts.map(post => {
    const item = document.createElement('div');
    item.className = 'feed-card';
    item.innerHTML = `<p>${post.content}</p><small>${new Date(post.createdAt).toLocaleString()} · ${post.likes} likes · ${post.comments.length} comments</small>`;
    return item;
  }) : '<div class="feed-card"><em>No recent posts yet.</em></div>';
}

async function publishPost() {
  const content = elements.postContent.value.trim();
  if (!content) return;
  await api('/posts', 'POST', { content });
  elements.postContent.value = '';
  showToast('Post published.');
  loadFeed();
}

function restoreSession() {
  const stored = localStorage.getItem('codealpha_session');
  if (!stored) return;
  try {
    const payload = JSON.parse(stored);
    state.token = payload.token;
    state.user = payload.user;
  } catch (error) {
    localStorage.removeItem('codealpha_session');
  }
}

function persistSession() {
  if (state.user && state.token) localStorage.setItem('codealpha_session', JSON.stringify({ token: state.token, user: state.user }));
  else localStorage.removeItem('codealpha_session');
}

elements.navButtons.forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
elements.searchBtn.addEventListener('click', () => {
  window.productsOffset = 0;
  showView('shop');
  loadProducts(elements.searchInput.value.trim());
});

// initialize per-load settings and handlers
function initPerLoadControls() {
  // defaults
  window.productsPageSize = Number(elements.productsPerLoad?.value) || 6;
  window.feedPageSize = Number(elements.feedPerLoad?.value) || 5;
  // attach change handlers
  if (elements.productsPerLoad) {
    elements.productsPerLoad.addEventListener('change', () => {
      window.productsPageSize = Number(elements.productsPerLoad.value) || 6;
      window.productsOffset = 0;
      loadProducts(elements.searchInput.value.trim());
    });
  }
  if (elements.feedPerLoad) {
    elements.feedPerLoad.addEventListener('change', () => {
      window.feedPageSize = Number(elements.feedPerLoad.value) || 5;
      window.feedOffset = 0;
      loadFeed();
    });
  }
}
elements.authBtn.addEventListener('click', () => {
  if (state.user) {
    state.user = null;
    state.token = null;
    persistSession();
    updateAuthState();
    showToast('Logged out.');
  } else {
    showAuthModal();
  }
});
elements.checkoutBtn.addEventListener('click', checkout);
elements.publishPostBtn.addEventListener('click', publishPost);
elements.closeModal.addEventListener('click', closeModal);

// Load more handlers
document.getElementById('loadMoreProducts').addEventListener('click', () => loadProducts(elements.searchInput.value.trim()));
document.getElementById('loadMoreFeed').addEventListener('click', () => loadFeed());

window.addEventListener('click', event => {
  if (event.target === elements.modal) closeModal();
});

window.addEventListener('load', () => {
  restoreSession();
  updateAuthState();
  if (state.user) persistSession();
  initPerLoadControls();
  showView('shop');
  initInfiniteScroll();
});

const originalApi = api;
api = async function(path, method = 'GET', body) {
  const result = await originalApi(path, method, body);
  persistSession();
  return result;
};
