// Hanya menyimpan bingkai aplikasi. Data dashboard tidak pernah disimpan di HP.
const SIMPANAN = 'dhj-1', BERKAS = ['./', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SIMPANAN).then((c) => c.addAll(BERKAS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
