// ВАЖЛИВО: при кожному оновленні гри міняй версію нижче,
// щоб усі користувачі отримали нову версію
const VERSION = 'v1.0.0';
const CACHE = 'fishing-' + VERSION;

// Список файлів, які кешуються при встановленні.
// ⚠️ ДОДАЙ СЮДИ ВСІ СВОЇ .JS ТА .CSS ФАЙЛИ!
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './config.js',
  './fish.js',
  './game.js',
  './main.js',
  // сюди додай інші твої файли, наприклад:
  // './content.js',
  // './bonuses.js',
  // './achievements.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-180.png',
  './icons/icon-maskable-512.png'
];

// ===== INSTALL: кешуємо все =====
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// ===== ACTIVATE: видаляємо старі кеші =====
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// ===== FETCH: cache-first, з фолбеком на мережу =====
self.addEventListener('fetch', e => {
  // Не кешуємо POST, chrome-extension тощо
  if (e.request.method !== 'GET') return;
  if (!e.request.url.startsWith('http')) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;

      return fetch(e.request).then(resp => {
        // Кешуємо нові успішні відповіді (наприклад шрифти з CDN)
        if (resp && resp.ok && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => {
        // Офлайн: віддаємо index.html як фолбек
        if (e.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
