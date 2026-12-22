const prefix = 'stock-journal-shell:' + self.registration.scope;
const cacheName = prefix + ':v2.24-trade-summary-nav';
const shell = ['./', './index.html', './excel-backup.js', './vault-export.js', './dividend-link.js', './cloud.js', './privacy.js', './privacy-lock.webp', './privacy-lock-base.webp', './privacy-lock-shackle.webp', './firebase-config.js', './install.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix + ':') && key !== cacheName).map(key => caches.delete(key)),
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const allowed = shell.map(path => new URL(path, self.registration.scope).href);
  if (!allowed.includes(event.request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      throw error;
    }
  })());
});
