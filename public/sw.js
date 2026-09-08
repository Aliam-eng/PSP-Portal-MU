// Self-cleaning service worker.
//
// A previous version cached build assets (`/_next/static/`) cache-first, which
// served stale UI — especially in development, where chunks are not
// content-hashed. This worker now purges all caches, unregisters itself, and
// reloads open tabs so every client returns to plain network fetching.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      for (const client of clients) {
        try {
          client.navigate(client.url);
        } catch {
          /* best-effort reload */
        }
      }
    })()
  );
});

// Pass-through: never intercept or cache requests.
self.addEventListener("fetch", () => {});
