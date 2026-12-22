'use strict';
const VERSION = 'ac-v4';
const SHELL = VERSION + '-shell';
const FILES = ['./', 'index.html', 'style.css?v=1.1.2', 'app.js?v=1.1.2', 'apps.json', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ac-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Rede primeiro para TUDO da mesma origem: página nova nunca mistura
// com script/CSS velhos do cache (foi o que travou a v1.1.1 no celular).
// Sem internet, usa a cópia guardada.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(SHELL).then((c) => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() => caches.match(e.request, {ignoreSearch: true})
        .then((r) => r || caches.match('index.html')))
  );
});
