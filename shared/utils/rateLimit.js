/**
 * Rate limiting middleware
 */

const rateLimit = (options = {}) => {
  const windowMs = (options.windowMs || 15) * 60 * 1000; // Convert to milliseconds
  const maxRequests = options.maxRequests || 100;
  const message = options.message || 'Too many requests, please try again later.';

  const store = new Map(); // IP -> { count, resetTime }

  const cleanup = () => {
    const now = Date.now();
    for (const [ip, data] of store.entries()) {
      if (now > data.resetTime) {
        store.delete(ip);
      }
    }
  };

  // Cleanup every minute
  setInterval(cleanup, 60000);

  return (req, res, next) => {
    const now = Date.now();
    const ip = req.ip || req.connection.remoteAddress;

    let record = store.get(ip);

    if (!record || now > record.resetTime) {
      // Reset record
      record = {
        count: 1,
        resetTime: now + windowMs
      };
    } else {
      record.count++;
    }

    store.set(ip, record);

    // Set rate limit headers
    res.set('X-RateLimit-Limit', maxRequests);
    res.set('X-RateLimit-Remaining', Math.max(0, maxRequests - record.count));
    res.set('X-RateLimit-Reset', new Date(record.resetTime).toISOString());

    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        statusCode: 429,
        error: message,
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      });
    }

    next();
  };
};

module.exports = rateLimit;
