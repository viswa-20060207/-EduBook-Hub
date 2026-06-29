/* ==========================================================================
   EduBook Hub - Progressive Web App Service Worker
   ========================================================================== */

const CACHE_NAME = 'edubook-hub-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/login.html',
  '/signup.html',
  '/forgot-password.html',
  '/dashboard.html',
  '/books.html',
  '/library.html',
  '/notes.html',
  '/learning.html',
  '/notifications.html',
  '/analytics.html',
  '/css/style.css',
  '/css/login.css',
  '/css/dashboard.css',
  '/css/responsive.css',
  '/js/firebase.js',
  '/js/main.js',
  '/js/auth.js',
  '/js/dashboard.js',
  '/js/modules.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});
