/* Guarda a página no celular para abrir sem internet.
   Com internet: busca a versão nova no site e atualiza a cópia guardada.
   Sem internet: abre a última cópia guardada. */
const CACHE = 'ch950-v1'; // ao publicar uma versão nova da página não precisa mudar nada aqui
const FILES = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const host = new URL(r.url).hostname;
  // fontes da marca (Google Fonts): guarda uma cópia para manter o visual sem internet
  if (host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(r).then((m) => m || fetch(r).then((res) => { c.put(r, res.clone()); return res; }))));
    return;
  }
  if (new URL(r.url).origin !== location.origin) return;
  const page = r.mode === 'navigate';
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(page ? './' : r, cp)); }
      return res;
    }).catch(() => caches.match(page ? './' : r, { ignoreSearch: true }).then((m) => m || caches.match('./')))
  );
});
