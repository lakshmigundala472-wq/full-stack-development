const userKey = 'codealpha-social-user';
const tokenKey = 'codealpha-social-token';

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

function showAuthMessage(message, isError = false) {
  const element = document.getElementById('authMessage');
  if (!element) return;
  element.textContent = message;
  element.className = isError ? 'alert error' : 'alert';
}

async function renderFeed() {
  const feed = document.getElementById('feed');
  if (!feed) return;
  const token = getToken();
  if (!token) {
    feed.innerHTML = '<div class="alert">Please login to view the feed.</div>';
    return;
  }
  try {
    const posts = await fetchJson('/api/posts', { headers: { ...authHeaders() } });
    if (!posts.length) {
      feed.innerHTML = '<div class="alert">No posts yet. Be the first to share.</div>';
      return;
    }
    feed.innerHTML = posts.map(post => `
      <section class="card post">
        <div class="post-author">
          <div><strong>${post.authorName}</strong><br /><small>${new Date(post.createdAt).toLocaleString()}</small></div>
          <button data-action="follow" data-user="${post.authorId}">${post.authorFollowed ? 'Following' : 'Follow'}</button>
        </div>
        <p>${post.content}</p>
        <div class="post-actions">
          <button data-action="like" data-post="${post.id}">${post.likedByMe ? 'Unlike' : 'Like'} (${post.likes})</button>
        </div>
        <div class="comment-list">
          <h4>Comments</h4>
          ${post.comments.map(comment => `<div class="comment"><strong>${comment.authorName}</strong>: ${comment.content}</div>`).join('')}
          <form data-action="comment" data-post="${post.id}">
            <input name="content" placeholder="Write a comment..." required />
            <button type="submit">Comment</button>
          </form>
        </div>
      </section>
    `).join('');
    feed.querySelectorAll('button[data-action="like"]').forEach(button => button.addEventListener('click', async () => {
      const postId = button.dataset.post;
      try {
        await fetchJson('/api/like', { method: 'POST', headers: { ...authHeaders() }, body: JSON.stringify({ postId }) });
        renderFeed();
      } catch (error) {
        alert(error.message);
      }
    }));
    feed.querySelectorAll('button[data-action="follow"]').forEach(button => {
      button.addEventListener('click', async () => {
        const targetId = button.dataset.user;
        try {
          await fetchJson('/api/follow', { method: 'POST', headers: { ...authHeaders() }, body: JSON.stringify({ targetId }) });
          renderFeed();
        } catch (error) {
          alert(error.message);
        }
      });
    });
    feed.querySelectorAll('form[data-action="comment"]').forEach(form => {
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const postId = event.target.dataset.post;
        const content = event.target.content.value;
        try {
          await fetchJson('/api/comments', { method: 'POST', headers: { ...authHeaders() }, body: JSON.stringify({ postId, content }) });
          renderFeed();
        } catch (error) {
          alert(error.message);
        }
      });
    });
  } catch (error) {
    feed.innerHTML = `<div class="alert">${error.message}</div>`;
  }
}

async function initAuthPage() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      try {
        const form = event.target;
        const result = await fetchJson('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: form.email.value, password: form.password.value }) });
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
      try {
        const form = event.target;
        const result = await fetchJson('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: form.name.value, email: form.email.value, password: form.password.value }) });
        saveUser(result.user, result.token);
        updateUserLabel();
        showAuthMessage('Registration successful.');
      } catch (error) {
        showAuthMessage(error.message, true);
      }
    });
  }
}

async function renderProfilePage() {
  const profilePage = document.getElementById('profilePage');
  if (!profilePage) return;
  const token = getToken();
  if (!token) {
    profilePage.innerHTML = '<div class="alert">Please login to view your profile.</div>';
    return;
  }
  try {
    const profile = await fetchJson('/api/profile', { headers: { ...authHeaders() } });
    profilePage.innerHTML = `
      <section class="card">
        <h2>${profile.name}</h2>
        <p><strong>Followers:</strong> ${profile.followers}</p>
        <p><strong>Following:</strong> ${profile.following}</p>
      </section>
      <section class="card">
        <h2>Your Posts</h2>
        ${profile.posts.length ? profile.posts.map(post => `
          <article class="post">
            <div class="post-author"><strong>${profile.name}</strong> • ${new Date(post.createdAt).toLocaleString()}</div>
            <p>${post.content}</p>
            <div class="post-actions"><button disabled>Likes (${post.likes})</button></div>
            <div class="comment-list">${post.comments.map(comment => `<div class="comment"><strong>${comment.authorName}</strong>: ${comment.content}</div>`).join('')}</div>
          </article>
        `).join('') : '<div class="alert">No posts yet.</div>'}
      </section>
    `;
  } catch (error) {
    profilePage.innerHTML = `<div class="alert">${error.message}</div>`;
  }
}

async function handlePostForm() {
  const form = document.getElementById('postForm');
  if (!form) return;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const user = getUser();
    if (!user) {
      alert('Login first to post.');
      return;
    }
    try {
      const content = event.target.content.value;
      await fetchJson('/api/posts', { method: 'POST', headers: { ...authHeaders() }, body: JSON.stringify({ content }) });
      event.target.reset();
      renderFeed();
    } catch (error) {
      alert(error.message);
    }
  });
}

function initPage() {
  updateUserLabel();
  const path = window.location.pathname;
  if (path.endsWith('auth.html')) {
    initAuthPage();
  }
  if (path.endsWith('index.html') || path === '/' ) {
    handlePostForm();
    renderFeed();
  }
  if (path.endsWith('profile.html')) {
    renderProfilePage();
  }
}

initPage();
