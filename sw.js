// Hanya menyimpan bingkai aplikasi. Data dashboard tidak pernah disimpan di HP.
const SIMPANAN = 'dhj-2', BERKAS = ['./', 'icon.svg', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png', 'ikon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SIMPANAN).then((c) => c.addAll(BERKAS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('dhj-') && n !== SIMPANAN).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
