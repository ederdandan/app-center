'use strict';
const VERSION = 'ac-v7';
const SHELL = VERSION + '-shell';
const FILES = ['./', 'index.html', 'style.css?v=1.3.0', 'app.js?v=1.3.0', 'apps.json', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apps/imprimolde.png', 'icons/apps/nosso-pdf.png', 'icons/apps/pocketcut.png', 'icons/apps/nossa-arte.png', 'icons/apps/nosso-code.png', 'icons/apps/cifrapalco.png', 'icons/apps/toques-berimbau.svg', 'icons/apps/toonscale.png', 'icons/apps/conversando-catecismo.png', 'icons/apps/estudo-biblico.png', 'icons/apps/liturgia-do-dia.png', 'icons/apps/santo-terco.png', 'icons/apps/sagrada-familia.png', 'icons/apps/catequese-em-cancao.png', 'icons/apps/game-center.png', 'icons/apps/ovba.png', 'icons/apps/amigos-da-viola.png', 'icons/apps/pequenos-discipulos.png', 'icons/apps/dicionario-acordes.png', 'icons/apps/diapasao.png', 'icons/apps/tablatura.png', 'icons/apps/botton-studio.png', 'icons/apps/duo-learn.png', 'icons/apps/nosso-code-csharp.png', 'icons/apps/goatcounter-hub.svg', 'icons/apps/anime-duo.png'];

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
