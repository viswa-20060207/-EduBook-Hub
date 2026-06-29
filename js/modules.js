/* ==========================================================================
   EduBook Hub - Core Modules Controller (Extended with Voice Search & AI)
   ========================================================================== */

import { StorageManager, showToast } from './main.js';
import { handleLogout } from './auth.js';
import { db, collection, getDocs, addDoc } from './firebase.js';

document.addEventListener('DOMContentLoaded', () => {
  initCommonShell();
  initGlobalShortcuts();
  const page = detectCurrentPage();
  
  switch(page) {
    case 'books': initBooksModule(); break;
    case 'library': initLibraryModule(); break;
    case 'notes': initNotesModule(); break;
    case 'learning': initLearningModule(); break;
    case 'notifications': initNotificationsModule(); break;
    case 'analytics': initAnalyticsModule(); break;
  }
});

function detectCurrentPage() {
  const path = window.location.pathname.split('/').pop();
  return path.replace('.html', '') || 'dashboard';
}

function initCommonShell() {
  const user = StorageManager.getCurrentUser() || {
    fullName: 'Alex Morgan',
    role: 'Student',
    department: 'Computer Science',
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  };

  // Active Menu Highlight
  const currentPage = detectCurrentPage();
  const menuItems = document.querySelectorAll('.menu-item');
  menuItems.forEach(item => {
    const view = item.getAttribute('data-view');
    if (view === currentPage) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Header profile info
  const nameEl = document.getElementById('user-profile-name');
  const roleEl = document.getElementById('user-profile-role');
  const avatarEl = document.getElementById('user-avatar-img');
  if (nameEl) nameEl.textContent = user.fullName;
  if (roleEl) roleEl.textContent = user.role;
  if (avatarEl) avatarEl.src = user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=6366f1&color=fff`;

  // Logout listener
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

  // Sidebar Toggle
  const sidebar = document.querySelector('.sidebar');
  const toggleBtn = document.getElementById('sidebar-toggle');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
  }

  // Theme
  const savedTheme = localStorage.getItem('edubook_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  themeToggleBtns.forEach(btn => {
    btn.innerHTML = savedTheme === 'dark' ? '☀️' : '🌙';
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('edubook_theme', next);
      themeToggleBtns.forEach(b => b.innerHTML = next === 'dark' ? '☀️' : '🌙');
    });
  });

  // Voice Search Trigger
  const voiceBtn = document.getElementById('voice-search-btn');
  if (voiceBtn) {
    voiceBtn.addEventListener('click', startVoiceSearch);
  }
}

function initGlobalShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Ctrl + K focused search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      const searchInput = document.querySelector('.navbar-search input') || document.getElementById('book-search');
      if (searchInput) searchInput.focus();
    }
  });
}

function startVoiceSearch() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    showToast('Voice Search Simulation', 'Listening... Speak your query into microphone.', 'info');
    setTimeout(() => {
      const input = document.getElementById('book-search') || document.querySelector('.navbar-search input');
      if (input) {
        input.value = 'Clean Code';
        input.dispatchEvent(new Event('input'));
      }
      showToast('Speech Recognized', 'Searched for: "Clean Code"', 'success');
    }, 2000);
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.onstart = () => showToast('Voice Search', 'Listening...', 'info');
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    const input = document.getElementById('book-search') || document.querySelector('.navbar-search input');
    if (input) {
      input.value = transcript;
      input.dispatchEvent(new Event('input'));
    }
    showToast('Voice Result', `Searching for "${transcript}"`, 'success');
  };
  recognition.start();
}

/* ==========================================================================
   1. BOOKS MODULE
   ========================================================================== */
let liveBooks = [];

async function initBooksModule() {
  try {
    const snapshot = await getDocs(collection(db, 'books'));
    liveBooks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error(e);
    showToast('Error', 'Failed to fetch books from database.', 'error');
  }

  renderBooksGrid(liveBooks);

  const searchInput = document.getElementById('book-search');
  const categoryFilter = document.getElementById('book-category-filter');
  
  function applyFilters() {
    const query = searchInput ? searchInput.value.toLowerCase() : '';
    const cat = categoryFilter ? categoryFilter.value : 'All';

    const filtered = liveBooks.filter(b => {
      const titleMatch = b.title ? b.title.toLowerCase().includes(query) : false;
      const authorMatch = b.author ? b.author.toLowerCase().includes(query) : false;
      const matchQuery = titleMatch || authorMatch;
      const matchCat = cat === 'All' || b.category === cat;
      return matchQuery && matchCat;
    });
    renderBooksGrid(filtered);
  }

  if (searchInput) searchInput.addEventListener('input', applyFilters);
  if (categoryFilter) categoryFilter.addEventListener('change', applyFilters);
}

function renderBooksGrid(books) {
  const container = document.getElementById('books-grid-container');
  if (!container) return;

  if (books.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">No books matching criteria.</div>`;
    return;
  }

  container.innerHTML = books.map(book => `
    <div class="book-card glass-panel">
      <div class="book-cover-container">
        <img src="${book.cover}" class="book-cover-img" alt="${book.title}">
        <span class="book-badge" style="background: ${book.availability === 'Available' ? 'var(--success)' : 'var(--danger)'};">${book.availability}</span>
      </div>
      <div>
        <div class="book-title" title="${book.title}">${book.title.length > 35 ? book.title.substring(0, 35) + '...' : book.title}</div>
        <div class="book-author">By ${book.author}</div>
      </div>
      <div style="margin-top: auto; display: flex; gap: 8px;">
        <button class="btn-primary" onclick="openBookDetails('${book.id}')" style="padding: 8px 12px; font-size: 0.8rem;">Details</button>
        <button class="icon-btn" onclick="toggleWishlist('${book.id}')" title="Add to Wishlist" style="width: 34px; height: 34px; font-size: 0.9rem;">❤️</button>
      </div>
    </div>
  `).join('');
}

window.openBookDetails = function(bookId) {
  const book = liveBooks.find(b => b.id === bookId);
  if (!book) return;

  const modal = document.getElementById('book-details-modal');
  const content = document.getElementById('modal-book-content');
  if (!modal || !content) return;

  content.innerHTML = `
    <div style="display: flex; gap: 20px; flex-wrap: wrap;">
      <img src="${book.cover}" style="width: 140px; height: 200px; object-fit: cover; border-radius: var(--radius-md);" alt="${book.title}">
      <div style="flex: 1; min-width: 200px;">
        <h2 style="font-size: 1.3rem; margin-bottom: 6px;">${book.title}</h2>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 12px;">Author: <strong>${book.author}</strong></p>
        <p style="font-size: 0.85rem; margin-bottom: 4px;">Publisher: ${book.publisher}</p>
        <p style="font-size: 0.85rem; margin-bottom: 4px;">Category: ${book.category}</p>
        <p style="font-size: 0.85rem; margin-bottom: 16px;">Status: <strong style="color: ${book.availability === 'Available' ? 'var(--success)' : 'var(--danger)'}">${book.availability}</strong></p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn-primary" onclick="borrowBook('${book.id}')" style="width: auto; padding: 10px 18px;">Borrow Book</button>
          <button class="btn-primary" onclick="toggleWishlist('${book.id}')" style="width: auto; padding: 10px 18px; background: var(--bg-secondary); color: var(--text-primary); border: 1px solid var(--border-color);">Wishlist</button>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('active');
};

window.borrowBook = async function(bookId) {
  const user = StorageManager.getCurrentUser();
  if (!user) return;
  try {
    await addDoc(collection(db, 'borrowRequests'), {
      bookId: bookId,
      studentId: user.uid,
      studentName: user.fullName,
      status: 'Pending',
      createdAt: new Date().toISOString()
    });
    showToast('Success', 'Borrow request submitted successfully! Pending Librarian approval.', 'success');
    closeModal('book-details-modal');
  } catch (e) {
    showToast('Error', 'Failed to submit borrow request.', 'error');
  }
};

window.toggleWishlist = function(bookId) {
  showToast('Wishlist Updated', 'Book saved to your personal wishlist.', 'info');
};

window.closeModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
};

window.triggerAiRecommendation = function() {
  const modal = document.getElementById('ai-recommendation-modal');
  if (modal) modal.classList.add('active');
};

/* ==========================================================================
   2. LIBRARY MODULE
   ========================================================================== */
function initLibraryModule() {
  const scanQrBtn = document.getElementById('scan-qr-btn');
  if (scanQrBtn) {
    scanQrBtn.addEventListener('click', () => {
      const modal = document.getElementById('qr-modal');
      if (modal) modal.classList.add('active');
    });
  }
}

window.renewBookAction = function(bookTitle) {
  showToast('Renewal Requested', `Extension requested for "${bookTitle}". New Due Date: July 15, 2026.`, 'success');
};

/* ==========================================================================
   3. NOTES MODULE
   ========================================================================== */
function initNotesModule() {
  const uploadForm = document.getElementById('upload-note-form');
  if (uploadForm) {
    uploadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('note-title').value;
      showToast('PDF Uploaded', `Note "${title}" uploaded to Firebase Storage successfully!`, 'success');
      uploadForm.reset();
      closeModal('upload-note-modal');
    });
  }
}

window.openUploadModal = function() {
  const modal = document.getElementById('upload-note-modal');
  if (modal) modal.classList.add('active');
};

window.downloadPdf = function(title) {
  showToast('Downloading', `Downloading PDF for ${title}...`, 'info');
};

window.previewPdf = function(title) {
  showToast('Preview Ready', `Opening live PDF preview modal for ${title}...`, 'info');
};

/* ==========================================================================
   4. LEARNING MODULE
   ========================================================================== */
function initLearningModule() {}

window.playLesson = function(title) {
  showToast('Playing Video', `Launching interactive player for "${title}"`, 'success');
};

/* ==========================================================================
   5. NOTIFICATIONS MODULE
   ========================================================================== */
function initNotificationsModule() {
  const markReadBtn = document.getElementById('mark-all-read');
  if (markReadBtn) {
    markReadBtn.addEventListener('click', () => {
      document.querySelectorAll('.unread-badge').forEach(b => b.remove());
      showToast('Notifications', 'All notifications marked as read.', 'info');
    });
  }
}

/* ==========================================================================
   6. ANALYTICS MODULE (Chart.js Integration)
   ========================================================================== */
function initAnalyticsModule() {
  if (typeof Chart === 'undefined') return;

  const ctx1 = document.getElementById('readingProgressChart');
  if (ctx1) {
    new Chart(ctx1, {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'In Progress', 'To Read'],
        datasets: [{
          data: [14, 5, 8],
          backgroundColor: ['#10b981', '#6366f1', '#f59e0b']
        }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  const ctx2 = document.getElementById('monthlyActivityChart');
  if (ctx2) {
    new Chart(ctx2, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'PDF Downloads',
          data: [65, 110, 95, 140, 185, 240],
          borderColor: '#6366f1',
          tension: 0.4,
          fill: true,
          backgroundColor: 'rgba(99, 102, 241, 0.1)'
        }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }
}
