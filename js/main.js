/* ==========================================================================
   EduBook Hub - Main Utilities & UI Components
   ========================================================================== */

/**
 * Display a toast notification
 * @param {string} title 
 * @param {string} message 
 * @param {'success'|'error'|'warning'|'info'} type 
 */
export function showToast(title, message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠️',
    info: 'ℹ️'
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-icon">${icons[type] || 'ℹ️'}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/**
 * Demo State Storage helper (Fallback when live Firebase backend is unconfigured)
 */
export const StorageManager = {
  getUsers() {
    return JSON.parse(localStorage.getItem('edubook_demo_users') || '{}');
  },
  saveUser(uid, userData) {
    const users = this.getUsers();
    users[uid] = userData;
    localStorage.setItem('edubook_demo_users', JSON.stringify(users));
  },
  getUser(uid) {
    const users = this.getUsers();
    return users[uid] || null;
  },
  setCurrentUser(userData) {
    localStorage.setItem('edubook_current_user', JSON.stringify(userData));
  },
  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem('edubook_current_user') || 'null');
    } catch (e) {
      return null;
    }
  },
  clearCurrentUser() {
    localStorage.removeItem('edubook_current_user');
  }
};
