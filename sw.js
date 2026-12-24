// Network first, so updates appear at once; the saved copy is used only when offline.
const CACHE = "cs-budget-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const own = url.origin === location.origin, sdk = url.href.startsWith("https://www.gstatic.com/firebasejs/");
  if (e.request.method !== "GET" || !(own || sdk)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, own ? {cache:"no-cache"} : {});
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const saved = await cache.match(e.request);
      if (saved) return saved;
      throw err;
    }
  })());
});
