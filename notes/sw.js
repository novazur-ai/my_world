/* MyWorld_1.75 : service worker de « Notes partagées » (scope /my_world/notes/), séparé de celui de My World.
   La mini-appli charge la page de My World (../index.html) en mode invité : toujours le réseau d'abord (à jour à chaque
   ouverture), la copie gardée sert hors connexion. */
const CACHE = "notes-partagees-1";
const SHELL = ["./", "manifest.webmanifest", "icons/nn-192.png", "../index.html", "../app-firebase.js", "../firebase-config.js",
  "../fonts/nunito-latin-400-normal.woff2", "../fonts/nunito-latin-600-normal.woff2", "../fonts/nunito-latin-700-normal.woff2", "../fonts/nunito-latin-800-normal.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "no-cache" })))).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf("notes-partagees-") === 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/googleapis\.com|firebaseio|identitytoolkit|securetoken|accounts\.google\.com|firebaseapp\.com|script\.google/.test(url.host)) return;
  if (url.host === "www.gstatic.com" || (url.origin === self.location.origin && /\/(fonts|icons|img|lib)\//.test(url.pathname))){
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return res; })));
    return;
  }
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(req, { cache: "no-cache" }).then((res) => {
    if (res.ok && !url.search){ const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match("./") : Response.error()))));
});
