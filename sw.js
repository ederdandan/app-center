'use strict';
const VERSION = 'ac-v39';
const SHELL = VERSION + '-shell';
const FILES = ['./', 'index.html', 'style.css?v=1.4.2', 'app.js?v=1.4.2', 'apps.json', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apps/imprimolde.png', 'icons/apps/nosso-pdf.png', 'icons/apps/pocketcut.png', 'icons/apps/nossa-arte.png', 'icons/apps/nosso-code.png', 'icons/apps/cifrapalco.png', 'icons/apps/toques-berimbau.svg', 'icons/apps/toonscale.png', 'icons/apps/conversando-catecismo.png', 'icons/apps/estudo-biblico.png', 'icons/apps/liturgia-do-dia.png', 'icons/apps/oracoes-catolicas.png', 'icons/apps/santo-terco.png', 'icons/apps/sagrada-familia.png', 'icons/apps/catequese-em-cancao.png', 'icons/apps/game-center.png', 'icons/apps/ovba.png', 'icons/apps/amigos-da-viola.png', 'icons/apps/pequenos-discipulos.png', 'icons/apps/dicionario-acordes.png', 'icons/apps/diapasao.png', 'icons/apps/tablatura.png', 'icons/apps/botton-studio.png', 'icons/apps/duo-learn.png', 'icons/apps/nosso-code-csharp.png', 'icons/apps/goatcounter-hub.svg', 'icons/apps/anime-duo.png', 'icons/apps/jogo-5-towers.png', 'icons/apps/jogo-battle-math.png', 'icons/apps/jogo-battle-wordle.png', 'icons/apps/jogo-dobro.png', 'icons/apps/jogo-enigma-rede.png', 'icons/apps/jogo-enigma.png', 'icons/apps/jogo-git-flow-game.png', 'icons/apps/jogo-lhama.png', 'icons/apps/jogo-ludo-new.png', 'icons/apps/jogo-ludo.png', 'icons/apps/jogo-mahjong-de-empurrar.png', 'icons/apps/jogo-murdoku.png', 'icons/apps/jogo-pacman.svg', 'icons/apps/jogo-palavra-cruzada.svg', 'icons/apps/jogo-pife.png', 'icons/apps/jogo-prisma-uno.svg', 'icons/apps/jogo-runaquest.png', 'icons/apps/jogo-snake.png', 'icons/apps/jogo-taco-chaos.svg', 'icons/apps/jogo-trinca-oculta.png', 'icons/apps/jogo-truco.png', 'icons/apps/jogo-estilo-rush.png'];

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
