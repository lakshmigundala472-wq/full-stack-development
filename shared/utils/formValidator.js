/**
 * Frontend form validation utilities
 */

const FormValidator = {
  /**
   * Validate email format
   */
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { valid: false, error: 'Please enter a valid email address' };
    }
    return { valid: true };
  },

  /**
   * Validate password strength
   */
  validatePassword(password) {
    if (!password || password.length < 6) {
      return { valid: false, error: 'Password must be at least 6 characters long' };
    }
    // Optional: Add more strength requirements
    return { valid: true };
  },

  /**
   * Validate name
   */
  validateName(name) {
    if (!name || name.trim().length < 2) {
      return { valid: false, error: 'Name must be at least 2 characters' };
    }
    return { valid: true };
  },

  /**
   * Validate required field
   */
  validateRequired(value, fieldName = 'This field') {
    if (!value || value.trim().length === 0) {
      return { valid: false, error: `${fieldName} is required` };
    }
    return { valid: true };
  },

  /**
   * Validate number
   */
  validateNumber(value, min = 0, max = Infinity) {
    const num = Number(value);
    if (isNaN(num)) {
      return { valid: false, error: 'Please enter a valid number' };
    }
    if (num < min || num > max) {
      return { valid: false, error: `Please enter a number between ${min} and ${max}` };
    }
    return { valid: true };
  },

  /**
   * Show error message
   */
  showError(element, message) {
    element.classList.add('error');
    const errorEl = element.nextElementSibling;
    if (errorEl && errorEl.classList.contains('error-message')) {
      errorEl.textContent = message;
    } else {
      const errorDiv = document.createElement('div');
      errorDiv.className = 'error-message';
      errorDiv.textContent = message;
      element.after(errorDiv);
    }
  },

  /**
   * Clear error message
   */
  clearError(element) {
    element.classList.remove('error');
    const errorEl = element.nextElementSibling;
    if (errorEl && errorEl.classList.contains('error-message')) {
      errorEl.remove();
    }
  },

  /**
   * Validate form and show errors
   */
  validateForm(formElement, rules) {
    let isValid = true;
    
    for (const [fieldName, fieldRules] of Object.entries(rules)) {
      const element = formElement.querySelector(`[name="${fieldName}"]`);
      if (!element) continue;

      const value = element.value;
      
      for (const rule of fieldRules) {
        const result = rule(value);
        if (!result.valid) {
          this.showError(element, result.error);
          isValid = false;
          break;
        } else {
          this.clearError(element);
        }
      }
    }
    
    return isValid;
  }
};

// Real-time validation on input
document.addEventListener('DOMContentLoaded', () => {
  document.addEventListener('input', (e) => {
    if (e.target.classList.contains('validate')) {
      FormValidator.clearError(e.target);
    }
  });
});
