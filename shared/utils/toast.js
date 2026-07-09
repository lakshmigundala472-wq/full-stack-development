/**
 * Frontend toast notification system
 */

class Toast {
  constructor(options = {}) {
    this.duration = options.duration || 3000;
    this.position = options.position || 'top-right';
  }

  show(message, type = 'info') {
    const container = this.getOrCreateContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-icon">${this.getIcon(type)}</span>
        <span class="toast-message">${this.escapeHtml(message)}</span>
        <button class="toast-close" aria-label="Close">&times;</button>
      </div>
    `;
    
    toast.querySelector('.toast-close').addEventListener('click', () => {
      this.remove(toast);
    });
    
    container.appendChild(toast);
    
    if (this.duration > 0) {
      setTimeout(() => this.remove(toast), this.duration);
    }
    
    return toast;
  }

  success(message) {
    return this.show(message, 'success');
  }

  error(message) {
    return this.show(message, 'error');
  }

  info(message) {
    return this.show(message, 'info');
  }

  warning(message) {
    return this.show(message, 'warning');
  }

  getIcon(type) {
    const icons = {
      success: '✓',
      error: '✕',
      info: 'ℹ',
      warning: '⚠'
    };
    return icons[type] || icons.info;
  }

  getOrCreateContainer() {
    let container = document.querySelector(`.toast-container-${this.position}`);
    if (!container) {
      container = document.createElement('div');
      container.className = `toast-container toast-container-${this.position}`;
      document.body.appendChild(container);
    }
    return container;
  }

  remove(toast) {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Global toast instance
window.toast = new Toast();
