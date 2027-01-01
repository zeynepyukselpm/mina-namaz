const CACHE_NAME = "mina-namaz-v3";
const ASSETS = [
  "/",
  "/index.html?v=3",
  "/styles.css?v=3",
  "/app.js?v=3",
  "/manifest.json?v=3",
  "/icon-192.png?v=3",
  "/icon-512.png?v=3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
