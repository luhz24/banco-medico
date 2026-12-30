// Banco Médico · service worker: guarda la app para usarla sin internet.
const CACHE = 'banco-medico-v22';
const IMG = 'banco-medico-imagenes';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMG).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Imágenes de los bancos (otras webs): se guardan la primera vez que se ven y luego se usan sin internet.
  if (url.origin !== location.origin && e.request.destination === 'image') {
    e.respondWith(caches.open(IMG).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }))));
    return;
  }
  // La app: red primero (para recibir actualizaciones); si no hay internet, usa la copia guardada.
  e.respondWith(fetch(e.request).then(r => { if (r.ok && url.origin === location.origin) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});
