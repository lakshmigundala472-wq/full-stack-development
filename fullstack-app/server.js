require('dotenv').config();
const express = require('express');
const path = require('path');

// Shared utilities
const dbUtil = require('../../shared/utils/db');
const authUtil = require('../../shared/utils/auth');
const validationUtil = require('../../shared/utils/validation');
const { generateId } = require('../../shared/utils/idGenerator');
const { handleResponse, handleError } = require('../../shared/utils/response');
const { ValidationError, NotFoundError, AuthenticationError, ConflictError } = require('../../shared/utils/errors');
const Logger = require('../../shared/utils/logger');
const rateLimit = require('../../shared/utils/rateLimit');

const app = express();
const dbPath = path.join(__dirname, 'data', 'db.json');
const publicPath = path.join(__dirname, 'public');
const JWT_SECRET = process.env.JWT_SECRET || 'codealpha_fullstack_secret';
const PORT = process.env.PORT || 3002;

// Initialize logger
const logger = new Logger({
  level: process.env.LOG_LEVEL || 'info',
  logDir: path.join(__dirname, 'logs')
});

app.use(express.json());
app.use(express.static(publicPath));

// Apply rate limiting (15 min window, 100 requests max)
app.use(rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW || 15,
  maxRequests: process.env.RATE_LIMIT_MAX_REQUESTS || 100
}));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.path}`, {
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });
  next();
});

// Initialize database
const initialData = {
  products: [
    { id: 1, name: 'CodeAlpha Laptop', category: 'Electronics', price: 1099, description: 'High-performance laptop for developers.', stock: 12, image: 'https://via.placeholder.com/320x240?text=Laptop', logo: 'https://via.placeholder.com/64?text=CA' },
    { id: 2, name: 'Smart Watch', category: 'Wearables', price: 199, description: 'Track tasks, health, and notifications.', stock: 28, image: 'https://via.placeholder.com/320x240?text=Smart+Watch', logo: 'https://via.placeholder.com/64?text=SW' },
    { id: 3, name: 'Wireless Headphones', category: 'Audio', price: 149, description: 'Noise-cancelling headphones for focus.', stock: 18, image: 'https://via.placeholder.com/320x240?text=Headphones', logo: 'https://via.placeholder.com/64?text=WH' }
  ],
  users: [],
  orders: [],
  posts: [],
  comments: []
};

dbUtil.setDbPath(dbPath);
dbUtil.ensureDb(initialData);

// Helper functions
function getCurrentUser(userId) {
  const db = dbUtil.loadDb();
  return db.users.find(user => user.id === Number(userId));
}

function createFallbackLogo(product) {
  if (product.logo) return product.logo;
  const initials = (product.name || '')
    .split(' ')
    .filter(Boolean)
    .map(token => token[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'CA';
  return `https://via.placeholder.com/64?text=${encodeURIComponent(initials)}`;
}

function sanitizeProduct(product) {
  return {
    ...product,
    logo: product.logo || createFallbackLogo(product),
    image: product.image || `https://via.placeholder.com/320x240?text=${encodeURIComponent(product.name || 'Product')}`
  };
}

// Apply authentication middleware for protected routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api/auth') || req.path.startsWith('/api/products')) {
    return next();
  }
  authUtil.authMiddleware(JWT_SECRET)(req, res, next);
});

app.get('/api/products', (req, res) => {
  try {
    const db = dbUtil.loadDb();
    const q = req.query.q?.toLowerCase() || '';
    const limit = Math.min(Number(req.query.limit) || 12, 100);
    const offset = Number(req.query.offset) || 0;
    
    const filtered = q
      ? db.products.filter(product =>
          product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q)
        )
      : db.products;
    
    const items = filtered.slice(offset, offset + limit).map(sanitizeProduct);
    handleResponse(res, { items, total: filtered.length, limit, offset });
  } catch (error) {
    handleError(res, error, error.statusCode || 500);
  }
});

app.get('/api/products/:id', (req, res) => {
  try {
    const db = dbUtil.loadDb();
    const product = db.products.find(item => item.id === Number(req.params.id));
    
    if (!product) {
      throw new NotFoundError('Product');
    }
    
    handleResponse(res, sanitizeProduct(product));
  } catch (error) {
    handleError(res, error, error.statusCode || 404);
  }
});

app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Validate input
    const validation = validationUtil.validateUser(name, email, password);
    if (!validation.valid) {
      throw new ValidationError(validation.error);
    }

    const db = dbUtil.loadDb();
    
    // Check if email already exists
    if (db.users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
      throw new ConflictError('Email already registered.');
    }

    const passwordHash = authUtil.hashPassword(password);
    const newUser = {
      id: generateId(db.users),
      name: name.trim(),
      email: email.toLowerCase(),
      passwordHash,
      followers: [],
      following: [],
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    dbUtil.saveDb(db);

    const token = authUtil.createToken(newUser, JWT_SECRET);
    handleResponse(res, {
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email }
    }, 'Registration successful.', 201);
  } catch (error) {
    handleError(res, error, error.statusCode || 400);
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    const validation = validationUtil.validateRequired({ email, password }, ['email', 'password']);
    if (!validation.valid) {
      throw new ValidationError(validation.error);
    }

    const db = dbUtil.loadDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user || !authUtil.comparePassword(password, user.passwordHash)) {
      throw new AuthenticationError('Invalid credentials.');
    }

    const token = authUtil.createToken(user, JWT_SECRET);
    handleResponse(res, {
      token,
      user: { id: user.id, name: user.name, email: user.email }
    }, 'Login successful.');
  } catch (error) {
    handleError(res, error, error.statusCode || 401);
  }
});

app.get('/api/profile', (req, res) => {
  try {
    const user = getCurrentUser(req.userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    const db = dbUtil.loadDb();
    const posts = db.posts.filter(post => post.authorId === user.id).map(post => ({
      ...post,
      likes: post.likes.length,
      comments: db.comments.filter(comment => comment.postId === post.id)
    }));
    const orders = db.orders.filter(order => order.userId === user.id);

    handleResponse(res, {
      id: user.id,
      name: user.name,
      email: user.email,
      followers: user.followers.length,
      following: user.following.length,
      posts,
      orders
    });
  } catch (error) {
    handleError(res, error, error.statusCode || 500);
  }
});

app.get('/api/posts', (req, res) => {
  try {
    const db = dbUtil.loadDb();
    const user = getCurrentUser(req.userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    const limit = Math.min(Number(req.query.limit) || 10, 100);
    const offset = Number(req.query.offset) || 0;

    const mapped = db.posts.map(post => {
      const author = db.users.find(u => u.id === post.authorId) || { name: 'Unknown' };
      return {
        ...post,
        authorName: author.name,
        likes: post.likes.length,
        comments: db.comments.filter(comment => comment.postId === post.id),
        likedByMe: post.likes.includes(user.id),
        authorFollowed: user.following.includes(post.authorId)
      };
    });

    const items = mapped.slice(offset, offset + limit);
    handleResponse(res, { items, total: mapped.length, limit, offset });
  } catch (error) {
    handleError(res, error, error.statusCode || 500);
  }
});

app.post('/api/posts', (req, res) => {
  try {
    const user = getCurrentUser(req.userId);
    if (!user) {
      throw new AuthenticationError();
    }

    const { content } = req.body;
    
    const validation = validationUtil.validatePostContent(content);
    if (!validation.valid) {
      throw new ValidationError(validation.error);
    }

    const db = dbUtil.loadDb();
    const newPost = {
      id: generateId(db.posts),
      authorId: user.id,
      content: content.trim(),
      likes: [],
      createdAt: new Date().toISOString()
    };

    db.posts.unshift(newPost);
    dbUtil.saveDb(db);

    handleResponse(res, newPost, 'Post created.', 201);
  } catch (error) {
    handleError(res, error, error.statusCode || 400);
  }
});

app.post('/api/comments', (req, res) => {
  try {
    const user = getCurrentUser(req.userId);
    if (!user) {
      throw new AuthenticationError();
    }

    const { postId, content } = req.body;
    
    const validation = validationUtil.validateComment(content);
    if (!validation.valid) {
      throw new ValidationError(validation.error);
    }

    if (!postId) {
      throw new ValidationError('Post ID is required.');
    }

    const db = dbUtil.loadDb();
    if (!db.posts.some(post => post.id === Number(postId))) {
      throw new NotFoundError('Post');
    }

    const newComment = {
      id: generateId(db.comments),
      postId: Number(postId),
      authorId: user.id,
      authorName: user.name,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    db.comments.push(newComment);
    dbUtil.saveDb(db);

    handleResponse(res, newComment, 'Comment added.', 201);
  } catch (error) {
    handleError(res, error, error.statusCode || 400);
  }
});

app.post('/api/like', (req, res) => {
  try {
    const user = getCurrentUser(req.userId);
    if (!user) {
      throw new AuthenticationError();
    }

    const { postId } = req.body;
    if (!postId) {
      throw new ValidationError('Post ID is required.');
    }

    const db = dbUtil.loadDb();
    const post = db.posts.find(post => post.id === Number(postId));
    if (!post) {
      throw new NotFoundError('Post');
    }

    const likedIndex = post.likes.indexOf(user.id);
    if (likedIndex >= 0) {
      post.likes.splice(likedIndex, 1);
    } else {
      post.likes.push(user.id);
    }

    dbUtil.saveDb(db);

    handleResponse(res, {
      likes: post.likes.length,
      likedByMe: post.likes.includes(user.id)
    }, 'Like updated.');
  } catch (error) {
    handleError(res, error, error.statusCode || 400);
  }
});

app.post('/api/follow', (req, res) => {
  try {
    const user = getCurrentUser(req.userId);
    if (!user) {
      throw new AuthenticationError();
    }

    const { targetId } = req.body;
    if (!targetId) {
      throw new ValidationError('Target user ID is required.');
    }

    const db = dbUtil.loadDb();
    const target = db.users.find(u => u.id === Number(targetId));
    if (!target) {
      throw new NotFoundError('User');
    }

    if (target.id === user.id) {
      throw new ValidationError('Cannot follow yourself.');
    }

    const followIndex = user.following.indexOf(target.id);
    if (followIndex >= 0) {
      user.following.splice(followIndex, 1);
      target.followers = target.followers.filter(id => id !== user.id);
      dbUtil.saveDb(db);
      handleResponse(res, null, 'Unfollowed user.');
    } else {
      user.following.push(target.id);
      target.followers.push(user.id);
      dbUtil.saveDb(db);
      handleResponse(res, null, 'Now following user.');
    }
  } catch (error) {
    handleError(res, error, error.statusCode || 400);
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new ValidationError('Cart items are required.');
    }

    if (!shippingAddress) {
      throw new ValidationError('Shipping address is required.');
    }

    const db = dbUtil.loadDb();
    const user = getCurrentUser(req.userId);
    
    if (!user) {
      throw new AuthenticationError('Invalid user.');
    }

    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (total <= 0) {
      throw new ValidationError('Order total must be greater than zero.');
    }

    const order = {
      id: generateId(db.orders),
      userId: user.id,
      items,
      shippingAddress,
      total,
      status: 'Processing',
      createdAt: new Date().toISOString()
    };

    db.orders.push(order);
    dbUtil.saveDb(db);

    handleResponse(res, order, 'Order placed successfully.', 201);
  } catch (error) {
    handleError(res, error, error.statusCode || 400);
  }
});

app.get('/api/orders', (req, res) => {
  try {
    const db = dbUtil.loadDb();
    const orders = db.orders.filter(order => order.userId === Number(req.userId));
    handleResponse(res, orders);
  } catch (error) {
    handleError(res, error, error.statusCode || 500);
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Global error handler
app.use((error, req, res, next) => {
  logger.error('Unhandled error', {
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method
  });
  handleError(res, error, 500);
});

app.listen(PORT, () => {
  logger.info(`CodeAlpha Fullstack app running on http://localhost:${PORT}`, {
    environment: process.env.NODE_ENV || 'development',
    port: PORT
  });
});
