const prefix = 'stock-journal-shell:' + self.registration.scope;
const cacheName = prefix + ':v2.27-vault-account-safety';
const shell = ['./', './index.html', './excel-backup.js', './vault-export.js?v=2.27', './dividend-link.js', './dividend-link.js?v=2.25', './cloud.js?v=2.27', './privacy.js', './privacy-lock.webp', './privacy-lock-base.webp', './privacy-lock-shackle.webp', './firebase-config.js', './install.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(() => self.skipWaiting()));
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
    if(new URL(event.request.url).searchParams.get('v')==='2.25'){const pinned=await cache.match(event.request);if(pinned)return pinned;}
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
