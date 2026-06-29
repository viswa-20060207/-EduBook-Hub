/* ==========================================================================
   EduBook Hub - Firebase Configuration & Initialization (Extended)
   ========================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail, 
  signOut, 
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  GoogleAuthProvider,
  signInWithPopup
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

// Standard Firebase Configuration
// Standard Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDh1UqfSPJiz6M099YBRqqET3e5aHj4qyc",
  authDomain: "edubook-hub.firebaseapp.com",
  projectId: "edubook-hub",
  storageBucket: "edubook-hub.firebasestorage.app",
  messagingSenderId: "758201444940",
  appId: "1:758201444940:web:10a9b429bbe8cbe3a4a2e9",
  measurementId: "G-GJXVPB00VN"
};

let app, auth, db, storage;
let isDemoMode = false;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
} catch (error) {
  console.warn("Firebase initialization demo fallback active.", error);
  isDemoMode = true;
}

export { 
  app, 
  auth, 
  db, 
  storage, 
  isDemoMode,
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail, 
  signOut, 
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  ref,
  uploadBytes,
  getDownloadURL,
  GoogleAuthProvider,
  signInWithPopup
};
