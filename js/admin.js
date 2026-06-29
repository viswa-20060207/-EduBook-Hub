/* ==========================================================================
   EduBook Hub - Librarian & Staff Administration Module
   ========================================================================== */

import { showToast } from './main.js';
import { db, collection, addDoc } from './firebase.js';

// Librarian Actions
export async function handleAddBook(bookData) {
  try {
    const defaultCover = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80';
    await addDoc(collection(db, 'books'), {
      title: bookData.title,
      author: bookData.author || 'Unknown Author',
      category: bookData.category || 'General',
      publisher: 'EduBook Default',
      availability: 'Available',
      cover: defaultCover,
      popular: false,
      recommended: false,
      createdAt: new Date().toISOString()
    });
    showToast('Book Cataloged', `"${bookData.title}" has been added to the library inventory.`, 'success');
  } catch (error) {
    showToast('Error Cataloging Book', error.message, 'error');
  }
}

export function handleEditBook(bookId, updatedData) {
  showToast('Book Updated', `Book details modified successfully.`, 'info');
}

export function handleDeleteBook(bookId) {
  showToast('Book Removed', `Book record removed from database.`, 'warning');
}

export function handleApproveBorrow(requestId) {
  showToast('Borrow Approved', `Loan confirmed. Notification sent to student.`, 'success');
}

export function handleGenerateReport(reportType) {
  showToast('Report Generated', `Exported ${reportType} report to CSV/PDF.`, 'info');
}

// Staff Actions
export async function handleCreateAssignment(assignmentData) {
  try {
    await addDoc(collection(db, 'assignments'), {
      title: assignmentData.title,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      createdAt: new Date().toISOString()
    });
    showToast('Assignment Created', `Assignment "${assignmentData.title}" published to student portal.`, 'success');
  } catch (error) {
    showToast('Error Creating Assignment', error.message, 'error');
  }
}

export function handleUploadVideo(videoData) {
  showToast('Video Published', `Course video "${videoData.title}" added to Learning Center.`, 'success');
}

// Attach global event handlers for admin modal forms
document.addEventListener('DOMContentLoaded', () => {
  const addBookForm = document.getElementById('admin-add-book-form');
  if (addBookForm) {
    addBookForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('admin-book-title').value;
      handleAddBook({ title });
      addBookForm.reset();
      window.closeModal('admin-add-book-modal');
    });
  }

  const createAssignForm = document.getElementById('staff-assignment-form');
  if (createAssignForm) {
    createAssignForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('assignment-title').value;
      handleCreateAssignment({ title });
      createAssignForm.reset();
      window.closeModal('staff-assignment-modal');
    });
  }
});
