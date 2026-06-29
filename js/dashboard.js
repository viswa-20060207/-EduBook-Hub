/* ==========================================================================
   EduBook Hub - Interactive Dashboard Controller & Dynamic Role Views
   ========================================================================== */

import { StorageManager, showToast } from './main.js';
import { handleLogout } from './auth.js';
import { db, collection, getDocs, query, where } from './firebase.js';

document.addEventListener('DOMContentLoaded', () => {
  initDashboard();
});

function initDashboard() {
  const currentUser = StorageManager.getCurrentUser() || {
    fullName: 'Alex Morgan',
    role: 'Student',
    department: 'Computer Science & Engineering',
    email: 'alex.morgan@edubook.edu',
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  };

  initTheme();
  initSidebar();
  renderUserProfile(currentUser);
  renderRoleDashboard(currentUser);
  initNavigation(currentUser);
}

function initTheme() {
  const savedTheme = localStorage.getItem('edubook_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  themeToggleBtns.forEach(btn => {
    btn.innerHTML = savedTheme === 'dark' ? '☀️' : '🌙';
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('edubook_theme', nextTheme);
      themeToggleBtns.forEach(b => b.innerHTML = nextTheme === 'dark' ? '☀️' : '🌙');
      showToast('Theme Changed', `Switched to ${nextTheme} mode.`, 'info');
    });
  });
}

function initSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const toggleBtn = document.getElementById('sidebar-toggle');
  
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
  }
}

function renderUserProfile(user) {
  const profileNameEl = document.getElementById('user-profile-name');
  const profileRoleEl = document.getElementById('user-profile-role');
  const avatarImgEl = document.getElementById('user-avatar-img');

  if (profileNameEl) profileNameEl.textContent = user.fullName;
  if (profileRoleEl) profileRoleEl.textContent = user.role;
  if (avatarImgEl) {
    avatarImgEl.src = user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=6366f1&color=fff`;
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
}

async function renderRoleDashboard(user) {
  const container = document.getElementById('dashboard-dynamic-content');
  if (!container) return;

  const role = user.role || 'Student';
  let statsHTML = '';
  let mainContentHTML = '';

  try {
    if (role === 'Student') {
      let borrowedCount = 0;
      let assignCount = 0;
      if (user.uid) {
        const q = query(collection(db, 'borrowRequests'), where('studentId', '==', user.uid));
        const snap = await getDocs(q);
        borrowedCount = snap.size;
      }
      const assignSnap = await getDocs(collection(db, 'assignments'));
      assignCount = assignSnap.size;

      statsHTML = `
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Books Requested</div>
            <div class="stat-value">${borrowedCount}</div>
            <div class="stat-trend positive">From Firebase Firestore</div>
          </div>
          <div class="stat-icon-wrapper">📚</div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Reading Progress</div>
            <div class="stat-value">78%</div>
            <div class="stat-trend positive">↑ 12% from last week</div>
          </div>
          <div class="stat-icon-wrapper">📖</div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Downloaded Notes</div>
            <div class="stat-value">24</div>
            <div class="stat-trend">Across 4 subjects</div>
          </div>
          <div class="stat-icon-wrapper">📝</div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Assignments Due</div>
            <div class="stat-value">${assignCount}</div>
            <div class="stat-trend negative">From Firebase Firestore</div>
          </div>
          <div class="stat-icon-wrapper">📋</div>
        </div>
      `;

      mainContentHTML = `
        <div class="dashboard-grid">
          <div class="left-column">
            <div class="section-card glass-panel">
              <div class="section-title">
                <span>Continue Reading</span>
                <a href="books.html" class="view-all-link">View All</a>
              </div>
              <div class="item-list">
                <div class="item-row">
                  <div class="item-meta">
                    <div class="item-badge-icon">📘</div>
                    <div>
                      <div class="item-title">Data Structures & Algorithms in Java</div>
                      <div class="item-sub">Chapter 4: Binary Search Trees • Page 142 of 380</div>
                    </div>
                  </div>
                  <button class="btn-primary" style="padding: 6px 14px; font-size: 0.8rem; width: auto;">Resume</button>
                </div>
              </div>
            </div>

            <!-- Student Achievements & Badges -->
            <div class="section-card glass-panel">
              <div class="section-title">Achievements & Certificates</div>
              <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                <div style="padding: 14px; border-radius: var(--radius-md); background: var(--bg-primary); text-align: center; flex: 1; min-width: 130px;">
                  <div style="font-size: 2rem;">🏆</div>
                  <div style="font-weight: 700; font-size: 0.85rem; margin-top: 4px;">Top Reader</div>
                  <div style="font-size: 0.75rem; color: var(--text-secondary);">Read 10+ Books</div>
                </div>
                <div style="padding: 14px; border-radius: var(--radius-md); background: var(--bg-primary); text-align: center; flex: 1; min-width: 130px;">
                  <div style="font-size: 2rem;">📜</div>
                  <div style="font-weight: 700; font-size: 0.85rem; margin-top: 4px;">JavaScript Master</div>
                  <div style="font-size: 0.75rem; color: var(--text-secondary);">Course Certified</div>
                </div>
              </div>
            </div>
          </div>

          <div class="right-column">
            <div class="section-card glass-panel">
              <div class="section-title">Academic Calendar</div>
              <div class="calendar-widget">
                <div class="calendar-header">
                  <span>June 2026</span>
                  <div>‹ ›</div>
                </div>
                <div class="calendar-days">
                  <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                </div>
                <div class="calendar-grid">
                  <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span>
                  <span>8</span><span>9</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span>
                  <span>15</span><span>16</span><span>17</span><span>18</span><span>19</span><span>20</span><span>21</span>
                  <span>22</span><span>23</span><span>24</span><span>25</span><span>26</span><span>27</span><span>28</span>
                  <span class="calendar-date active">29</span><span>30</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

    } else if (role === 'Staff') {
      const assignSnap = await getDocs(collection(db, 'assignments'));
      const assignCount = assignSnap.size;

      statsHTML = `
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Uploaded Notes</div>
            <div class="stat-value">38</div>
          </div>
          <div class="stat-icon-wrapper">📤</div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Active Assignments</div>
            <div class="stat-value">${assignCount}</div>
            <div class="stat-trend positive">From Firebase Firestore</div>
          </div>
          <div class="stat-icon-wrapper">📝</div>
        </div>
      `;
      mainContentHTML = `
        <div style="margin-bottom: 20px;">
          <button class="btn-primary" onclick="window.openModal('staff-assignment-modal')" style="width: auto; padding: 10px 20px;">+ Create Assignment</button>
        </div>
      `;
    } else if (role === 'Librarian') {
      const booksSnap = await getDocs(collection(db, 'books'));
      const booksCount = booksSnap.size;

      const reqSnap = await getDocs(collection(db, 'borrowRequests'));
      const reqCount = reqSnap.size;

      statsHTML = `
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Total Books</div>
            <div class="stat-value">${booksCount}</div>
            <div class="stat-trend positive">From Firebase Firestore</div>
          </div>
          <div class="stat-icon-wrapper">📚</div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-info">
            <div class="stat-label">Borrow Requests</div>
            <div class="stat-value">${reqCount}</div>
            <div class="stat-trend positive">From Firebase Firestore</div>
          </div>
          <div class="stat-icon-wrapper">🔄</div>
        </div>
      `;
      mainContentHTML = `
        <div style="margin-bottom: 20px; display: flex; gap: 12px;">
          <button class="btn-primary" onclick="window.openModal('admin-add-book-modal')" style="width: auto; padding: 10px 20px;">+ Add New Book</button>
        </div>
      `;
    }
  } catch (error) {
    console.error('Dashboard Error:', error);
    showToast('Error', 'Failed to load dashboard data from database.', 'error');
  }

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Welcome back, ${user.fullName ? user.fullName.split(' ')[0] : 'User'} 👋</h1>
        <p class="page-subtitle">${role} Portal • ${user.department || 'EduBook Central'}</p>
      </div>
    </div>
    <div class="stats-grid">${statsHTML}</div>
    ${mainContentHTML}
  `;
}

function initNavigation(user) {
  const menuItems = document.querySelectorAll('.menu-item');
  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const targetView = item.getAttribute('data-view');
      if (targetView === 'settings') {
        e.preventDefault();
        menuItems.forEach(m => m.classList.remove('active'));
        item.classList.add('active');
        renderSettingsView(user);
      }
    });
  });
}

function renderSettingsView(user) {
  const container = document.getElementById('dashboard-dynamic-content');
  if (!container) return;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Account & System Settings</h1>
        <p class="page-subtitle">Manage your profile, preferences, privacy, and security options.</p>
      </div>
    </div>

    <div class="glass-panel" style="padding: 28px;">
      <form id="settings-profile-form" class="auth-form" style="max-width: 650px;">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" class="form-control" value="${user.fullName}" style="padding-left: 16px;">
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" class="form-control" value="${user.email}" disabled style="padding-left: 16px; opacity: 0.7;">
          </div>
          <div class="form-group">
            <label class="form-label">Language Preference</label>
            <select class="form-control" style="padding-left: 16px;">
              <option>English (US)</option>
              <option>Spanish</option>
              <option>French</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Privacy Controls</label>
            <select class="form-control" style="padding-left: 16px;">
              <option>Public Profile</option>
              <option>Private / Only Faculty</option>
            </select>
          </div>
        </div>
        <div style="margin-top: 24px; display: flex; gap: 12px;">
          <button type="submit" class="btn-primary" style="width: 200px;">Save Settings</button>
          <button type="button" class="btn-primary" onclick="confirmDeleteAccount()" style="width: 160px; background: var(--danger);">Delete Account</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById('settings-profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Settings Saved', 'System preferences updated.', 'success');
  });
}

window.confirmDeleteAccount = function() {
  if (confirm("Are you sure you want to permanently delete your EduBook Hub account? This action cannot be undone.")) {
    showToast('Account Deleted', 'Account data removed.', 'warning');
    setTimeout(() => window.location.href = 'login.html', 1500);
  }
};

window.openModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
};
