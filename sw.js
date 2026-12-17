// BWHS Service Worker for instant loads
const CACHE_NAME = 'bwhs-v1-' + Date.now();
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/24-autoplay.html',
  '/stats.html',
  '/audience.html',
  '/live-portal.html',
  '/favicon-32x32.png',
  '/favicon-16x16.png',
  '/apple-touch-icon.png',
  '/site.webmanifest',
  '/synopsis-popup.js',
  '/bwhs-stats.js',
  '/smooth-player.js',
  '/continue-reminder.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  
  // Cache TMDB API responses
  if (url.hostname === 'api.themoviedb.org') {
    event.respondWith(
      caches.open('tmdb-cache').then(async cache => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        try {
          const fresh = await fetch(event.request);
          if (fresh.ok) cache.put(event.request, fresh.clone());
          return fresh;
        } catch {
          return cached || new Response('{}', { status: 503 });
        }
      })
    );
    return;
  }

  // Cache images from TMDB
  if (url.hostname === 'image.tmdb.org') {
    event.respondWith(
      caches.open('img-cache').then(async cache => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const fresh = await fetch(event.request);
        if (fresh.ok) cache.put(event.request, fresh.clone());
        return fresh;
      })
    );
    return;
  }

  // Static assets: cache first
  if (STATIC_ASSETS.some(a => url.pathname === a || url.pathname.endsWith(a))) {
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return res;
      }))
    );
    return;
  }

  // Default: network first for everything else (embeds etc.)
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
