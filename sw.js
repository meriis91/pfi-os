// PFI OS — guarda la app en el iPhone para que abra al instante y sin internet.
// Al cambiar la app, sube el número de VERSION para que el iPhone baje la nueva.
var VERSION = 'pfi-v1.5.0b';
var ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // Google: siempre directo
  // Primero lo guardado (instantáneo); por detrás se actualiza para la próxima vez
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(req, {ignoreSearch: true}).then(function (guardado) {
      var red = fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(function () { return guardado; });
      if (guardado) return guardado;
      if (req.mode === 'navigate') return c.match('./index.html').then(function (i) { return i || red; });
      return red;
    });
  }));
});
