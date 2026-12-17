/* Noctiloom Studio – service worker du jeu.
   Images WebP en cache local, réseau prioritaire pour le code et la page.
   Les jeux partagent le même domaine : chaque jeu a donc son propre nom de cache.
   À adapter par jeu : JEU (nom du dépôt). Changer VERSION force le nettoyage de l'ancien cache. */
const JEU = 'last-signal';
const VERSION = 'v1';
const PREFIXE = 'noctiloom-' + JEU + '-';
const CACHE = PREFIXE + VERSION;

// Installation : on active immédiatement la nouvelle version.
self.addEventListener('install', () => self.skipWaiting());

// Activation : on supprime uniquement les anciens caches de CE jeu.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(
        ks.filter((k) => k.startsWith(PREFIXE) && k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Les planches sont partagées entre plusieurs écrans. Changer VERSION lors du
// remplacement d'une image WebP à chemin identique.
const ASSETS = new URL('assets/', self.registration.scope).href;
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const image = req.url.startsWith(ASSETS) && new URL(req.url).pathname.endsWith('.webp');
  e.respondWith((async () => {
    const cache = await caches.open(CACHE).catch(() => null);
    if (!cache) return fetch(req);
    if (image) {
      const local = await cache.match(req);
      if (local) return local;
    }
    try {
      const response = await fetch(req);
      if (response.ok && (!image || response.headers.get('Content-Type')?.startsWith('image/'))) {
        e.waitUntil(cache.put(req, response.clone()).catch(() => {}));
      }
      return response;
    } catch (error) {
      const local = await cache.match(req);
      if (local) return local;
      if (req.mode === 'navigate') return cache.match('index.html');
      throw error;
    }
  })());
});
