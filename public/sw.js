/* Increment the shell version when application code or bundled assets change.
   Content updates alone do not require a new version. */
const SHELL = "daily-keepsake-shell-v5";
const DATA = "daily-keepsake-data-v1";
const ASSETS = ["./", "./index.html", "./selection.js", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./seal.webp", "./fonts/Nunito_700Bold.ttf",
  "./fonts/Caveat_700Bold.ttf", "./fonts/Fraunces_700Bold.ttf", "./fonts/Poppins_700Bold.ttf",
  "./fonts/PlayfairDisplay_700Bold.ttf", "./fonts/CormorantGaramond_700Bold.ttf"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await cache.addAll(ASSETS.map(path => new Request(path, {cache:"reload"})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("daily-keepsake-shell-") && key !== SHELL) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope);
  const path = url.pathname.slice(scope.pathname.length);
  // The app validates the catalog and commits it only after all photos are cached.
  if (path === "content.json" || path === "backgrounds.json") return;
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL);
      return (await cache.match("./index.html")) || fetch(req);
    })());
    return;
  }
  if (path.startsWith("photos/") || path.startsWith("backgrounds/")) {
    event.respondWith((async () => {
      const cache = await caches.open(DATA);
      const saved = await cache.match(req);
      if (saved) return saved;
      const response = await fetch(req);
      if (response.ok && (response.headers.get("content-type") || "").startsWith("image/")) {
        try { await cache.put(req, response.clone()); } catch (_) {}
      }
      return response;
    })());
    return;
  }
  if (ASSETS.includes("./" + path)) {
    event.respondWith((async () => (await (await caches.open(SHELL)).match(req)) || fetch(req))());
  }
});
