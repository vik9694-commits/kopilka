// Хранит файлы приложения на телефоне, чтобы копилка открывалась без интернета.
// При обновлении сайта поменяй номер версии — телефоны подтянут новые файлы.
const VERSION = 'kopilka-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'jost-cyrillic.woff2', 'jost-latin.woff2',
  'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Сначала сеть (чтобы видеть обновления), без сети — сохранённая копия.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
