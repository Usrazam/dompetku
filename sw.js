// Service worker DompetKu: shell instan + pembaruan diam-diam di latar belakang.
var CACHE = 'dompetku-v14';
var FILE = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png', '/favicon-48.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILE.map(function (f) { return c.add(new Request(f, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  var halaman = req.mode === 'navigate', kunci = halaman ? '/' : req;
  var segar = fetch(halaman ? new Request('/', { cache: 'no-cache' }) : req, { cache: 'no-cache' }).then(function (r) {
    if (r && r.ok) { var salin = r.clone(); caches.open(CACHE).then(function (c) { c.put(kunci, salin); }); }
    return r;
  });
  e.respondWith(caches.match(kunci).then(function (c) {
    if (c) { e.waitUntil(segar.catch(function () {})); return c; }
    return segar.then(function (r) { return r && r.ok ? r : caches.match('/').then(function (x) { return x || r; }); })
      .catch(function () { return caches.match('/'); });
  }));
});
