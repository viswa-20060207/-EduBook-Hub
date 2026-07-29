# 📚 EduBook Hub

**[Live Demo](https://edu-book-hub.vercel.app/)**

**EduBook Hub** is a modern, full-stack Digital Library and Learning Management System (LMS) designed to streamline educational resources for students, staff, and librarians. It features a premium glassmorphism UI and is fully integrated with Firebase for a seamless, serverless backend experience.

---

## ✨ Features

*   **🔒 Secure Authentication:** Powered by Firebase Auth, supporting both Email/Password and Google Sign-In.
*   **👥 Role-Based Dashboards:** Unique, dynamic views tailored for:
    *   **Students:** Track reading progress, request books, and view upcoming assignments.
    *   **Staff:** Create assignments, upload study notes, and manage class resources.
    *   **Librarians:** Add new books to the catalog, manage total inventory, and approve borrow requests.
*   **☁️ Real-time Database:** Uses Firebase Firestore to fetch and update library catalogs, borrow requests, and assignments dynamically.
*   **🌓 Modern UI/UX:** Built with a custom, lightweight CSS framework utilizing CSS variables, glassmorphism panels, and a fully functional Light/Dark mode toggle.
*   **📊 Analytics:** Integrated with Chart.js to visualize reading progress and activity.

---

## 🛠️ Tech Stack

*   **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6 Modules)
*   **Backend / Database:** Firebase (Authentication, Cloud Firestore)
*   **Libraries:** Chart.js (Analytics)

---

## 🚀 Getting Started

To run this project locally on your machine:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/edubook-hub.git
    cd edubook-hub
    ```

2.  **Start a local server:**
    Since this project uses ES6 Modules (`type="module"`), it must be run via a local web server (opening the file directly will cause CORS errors).
    
    Using Node.js:
    ```bash
    npx http-server
    ```
    *(Alternatively, use the "Live Server" extension in VS Code).*

3.  **Open in Browser:**
    Navigate to `http://localhost:8080` (or the port provided by your server).

---

## ⚙️ Firebase Setup
If you are forking this project and want to use your own database:
1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password & Google Sign-In).
3. Enable **Firestore Database**.
4. Replace the `firebaseConfig` object in `js/firebase.js` with your own project credentials.
