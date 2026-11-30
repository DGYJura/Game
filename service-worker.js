// ВАЖЛИВО: при кожному оновленні гри міняй VERSION нижче!
const VERSION = 'v1.0.1';
const CACHE = 'fishing-' + VERSION;

// ⚠️ УСІ файли, які потрібні для роботи гри офлайн.
// Якщо додаєш новий .js файл — ДОДАЙ СЮДИ!
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  // ---- скрипти ----
  './config.js',
  './i18n.js',
  './fish.js',
  './rig.js',
  './game.js',
  './main.js',
  './extras.js',
  './content.js',
  './v7.js',
  // ---- іконки ----
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-180.png',
  './icons/icon-maskable-512.png',
];

// ===== INSTALL =====
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// ===== ACTIVATE =====
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// ===== FETCH =====
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const url = new URL(e.request.url);
  if (!['http:', 'https:'].includes(url.protocol)) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;

      return fetch(e.request).then(resp => {
        // Кешуємо успішні відповіді (включно з Google Fonts CORS)
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE)
            .then(c => c.put(e.request, clone))
            .catch(() => {});
        }
        return resp;
      }).catch(() => {
        // Офлайн фолбеки
        if (e.request.mode === 'navigate') {
          return caches.match('./index.html')
            || new Response('Offline', { status: 503 });
        }
        return new Response('', { status: 503 });
      });
    })
  );
});
