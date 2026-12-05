// Garde l'appli (pas les vidéos, qui sont dans IndexedDB) disponible sans réseau.
// VERSION est réécrite par `fabrique.py telephone` à chaque génération.
const VERSION = "e879e4e251";
const FICHIERS = ["./", "./index.html", "./manifest.webmanifest", "./icone-180.png", "./icone-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return;
  // réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  e.respondWith(fetch(e.request).then(r => {
    const copie = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
