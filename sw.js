const CACHE_NAME = "mina-namaz-v12";
const ASSETS = [
  "./",
  "./?v=10",
  "./logo.svg?v=12",
  "./index.html?v=12",
  "./styles.css?v=12",
  "./app.js?v=12",
  "./manifest.json?v=12",
  "./icon-192.png?v=12",
  "./icon-512.png?v=12"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) =>
      Promise.all(ks.filter((k) => k.startsWith("mina-namaz-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
