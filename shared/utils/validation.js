/**
 * Input validation utilities
 */

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // At least 6 characters
  return password && password.length >= 6;
};

const validateRequired = (data, fields) => {
  const missing = fields.filter(field => !data[field]);
  if (missing.length > 0) {
    return {
      valid: false,
      error: `Missing required fields: ${missing.join(', ')}`
    };
  }
  return { valid: true };
};

const validateUser = (name, email, password) => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Name is required and cannot be empty.' };
  }
  if (!validateEmail(email)) {
    return { valid: false, error: 'Invalid email format.' };
  }
  if (!validatePassword(password)) {
    return { valid: false, error: 'Password must be at least 6 characters long.' };
  }
  return { valid: true };
};

const validatePostContent = (content) => {
  if (!content || content.trim().length === 0) {
    return { valid: false, error: 'Post content cannot be empty.' };
  }
  if (content.trim().length > 5000) {
    return { valid: false, error: 'Post content cannot exceed 5000 characters.' };
  }
  return { valid: true };
};

const validateComment = (content) => {
  if (!content || content.trim().length === 0) {
    return { valid: false, error: 'Comment cannot be empty.' };
  }
  if (content.trim().length > 1000) {
    return { valid: false, error: 'Comment cannot exceed 1000 characters.' };
  }
  return { valid: true };
};

module.exports = {
  validateEmail,
  validatePassword,
  validateRequired,
  validateUser,
  validatePostContent,
  validateComment
};
