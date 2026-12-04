/**
 * Nexus Platform - Layer 2 Japanese Language Nexus
 * Service Worker.
 * - HTML / RSC / version.json / sw.js: network-first (always pick up a new release), cache only as offline fallback.
 * - /_next/static/* (content-hashed filenames): cache-first.
 * - Bump CACHE_NAME whenever this file's caching strategy changes so stale caches are purged on activate.
 */

const CACHE_PREFIX = 'nexus-japanese-pwa-';
const CACHE_NAME = `${CACHE_PREFIX}v3.2.1`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(['./', './today/', './manifest.webmanifest']).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
            .map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function networkFirst(req) {
  return fetch(req)
    .then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => undefined);
      }
      return res;
    })
    .catch(() =>
      caches.match(req).then((cached) => cached || caches.match('./today/') || caches.match('./'))
    );
}

function cacheFirst(req) {
  return caches.match(req).then((cached) => {
    if (cached) return cached;
    return fetch(req).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => undefined);
      }
      return res;
    });
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sw.js')) return;

  if (url.pathname.includes('/_next/static/')) {
    event.respondWith(cacheFirst(req));
    return;
  }

  event.respondWith(networkFirst(req));
});
