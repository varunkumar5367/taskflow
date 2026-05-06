// TaskFlow Service Worker — Offline Support
const CACHE_NAME = 'taskflow-v1';
const ASSETS = [
  '/taskflow/',
  '/taskflow/index.html',
  '/taskflow/css/style.css',
  '/taskflow/js/app.js',
  '/taskflow/js/auth.js',
  '/taskflow/js/todos.js',
  '/taskflow/js/profile.js',
  '/taskflow/js/templates.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
];

// Install: cache all assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: remove old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: serve from cache, fall back to network
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
