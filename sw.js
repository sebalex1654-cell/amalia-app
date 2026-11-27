// Service Worker de Amalia: solo guarda la "cáscara" de la app (esta página, íconos y manifest).
// Nunca guarda en caché nada de Google (script.google.com, Sheets, APIs): eso siempre va en vivo.
const VERSION = 'amalia-pwa-v1';
const CASCARA = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CASCARA)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Todo lo que no sea de este sitio (Google, APIs) pasa directo, sin caché.
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return;
  // Red primero: si hay internet, siempre la versión más nueva; si no, la guardada.
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copia = r.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
