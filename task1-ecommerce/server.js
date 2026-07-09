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
const JWT_SECRET = process.env.JWT_SECRET || 'codealpha_secret';
const PORT = process.env.PORT || 3000;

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
    { id: 1, name: 'CodeAlpha Laptop', price: 1099, description: 'Performance laptop for developers.', stock: 12, image: 'https://via.placeholder.com/320x240?text=Laptop' },
    { id: 2, name: 'Smart Watch', price: 199, description: 'Track your tasks and health.', stock: 28, image: 'https://via.placeholder.com/320x240?text=Smart+Watch' },
    { id: 3, name: 'Wireless Headphones', price: 149, description: 'Noise-cancelling headphones for focus.', stock: 18, image: 'https://via.placeholder.com/320x240?text=Headphones' }
  ],
  users: [],
  orders: []
};

dbUtil.setDbPath(dbPath);
dbUtil.ensureDb(initialData);

// Helper function to get current user
function getCurrentUser(userId) {
  const db = dbUtil.loadDb();
  return db.users.find(user => user.id === Number(userId));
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
    const filtered = q
      ? db.products.filter(product =>
          product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q)
        )
      : db.products;
    
    handleResponse(res, filtered);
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
    
    handleResponse(res, product);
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

app.get('/api/auth/profile', (req, res) => {
  try {
    const user = getCurrentUser(req.userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    handleResponse(res, {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    });
  } catch (error) {
    handleError(res, error, error.statusCode || 404);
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
  logger.info(`Task 1 E-commerce Store running on http://localhost:${PORT}`, {
    environment: process.env.NODE_ENV || 'development',
    port: PORT
  });
});
