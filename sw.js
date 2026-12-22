// BWHS Service Worker — self-destruct / unregister only
// This worker exists only to unregister itself and clear caches so the site always loads fresh.
self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      // Clear every cache
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
      // Unregister this worker
      const regs = await self.registration.unregister();
      // Take control briefly so clients get the message
      await self.clients.claim();
      // Tell all clients to reload once
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(client => {
        client.postMessage({ type: 'SW_UNREGISTERED_RELOAD' });
      });
    })()
  );
});

// Never cache anything
self.addEventListener('fetch', event => {
  event.respondWith(fetch(event.request));
});
