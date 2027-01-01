const CACHE = 'app-v4';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './assets/main.js', './assets/f.woff2', './assets/i-192.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('app-v') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const save = (res) => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put(req, c))); } return res; };
  if (url.origin === location.origin) e.respondWith(fetch(req).then(save).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
  else if (FONT_HOSTS.includes(url.hostname)) e.respondWith(caches.match(req).then((r) => r || fetch(req).then(save)));
});
