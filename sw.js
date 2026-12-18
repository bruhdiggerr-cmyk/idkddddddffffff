/* shluxoz mod: serves downloaded assets from Cache Storage (offline / instant loads). */
const CACHE = "shluxoz-assets-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.includes("/assets/")) return;
  e.respondWith(
    caches.open(CACHE).then(c => c.match(url.pathname, { ignoreSearch: true })).then(hit => hit || fetch(req))
  );
});
