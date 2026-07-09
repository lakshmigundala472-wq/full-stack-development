/**
 * Authentication utilities
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { AuthenticationError } = require('./errors');

const createToken = (user, jwtSecret, expiresIn = '7d') => {
  try {
    return jwt.sign(
      { id: user.id, email: user.email },
      jwtSecret,
      { expiresIn }
    );
  } catch (error) {
    console.error('Error creating token:', error);
    throw new AuthenticationError('Failed to create authentication token.');
  }
};

const verifyToken = (token, jwtSecret) => {
  try {
    return jwt.verify(token, jwtSecret);
  } catch (error) {
    throw new AuthenticationError('Invalid or expired token.');
  }
};

const hashPassword = (password) => {
  try {
    return bcrypt.hashSync(password, 10);
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to process password.');
  }
};

const comparePassword = (password, hash) => {
  try {
    return bcrypt.compareSync(password, hash);
  } catch (error) {
    console.error('Error comparing password:', error);
    return false;
  }
};

const authMiddleware = (jwtSecret) => {
  return (req, res, next) => {
    try {
      const header = req.header('Authorization');
      
      if (!header || !header.startsWith('Bearer ')) {
        throw new AuthenticationError('Authorization header required.');
      }

      const token = header.replace('Bearer ', '');
      const payload = verifyToken(token, jwtSecret);
      
      req.userId = payload.id;
      req.userEmail = payload.email;
      next();
    } catch (error) {
      const { handleError } = require('./response');
      handleError(res, error, error.statusCode || 401);
    }
  };
};

module.exports = {
  createToken,
  verifyToken,
  hashPassword,
  comparePassword,
  authMiddleware
};
