/* The build adds CACHE_NAME, STATIC_URLS and PUBLIC_PAGES above this file. */
const CACHE_PREFIX = 'atten-dance-static-';
const staticPaths = new Set(STATIC_URLS);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(STATIC_URLS.map(path => new Request(path, {
        cache: 'reload',
        credentials: 'omit',
        redirect: 'error',
      })));
    } catch (error) {
      await caches.delete(CACHE_NAME);
      throw error;
    }
  })());
});

async function olderCaches() {
  return (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = await olderCaches();
    // Keep the previous build's assets for open tabs that have not reloaded.
    await Promise.all(old.slice(0, -1).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'APPLY_UPDATE') event.waitUntil(self.skipWaiting());
});

async function loadPage(request, pathname) {
  try {
    return await fetch(request);
  } catch {
    const page = pathname.replace(/\/$/, '');
    try {
      const cache = await caches.open(CACHE_NAME);
      if (Object.hasOwn(PUBLIC_PAGES, page)) {
        const calculator = await cache.match(PUBLIC_PAGES[page]);
        if (calculator) return calculator;
      }
      const offline = await cache.match('/offline.html');
      if (offline) return offline;
    } catch {
      // Storage may be unavailable. The connection message still works.
    }
    return new Response('You are offline. Reconnect and reload.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function loadStatic(request, pathname) {
  try {
    const current = await caches.match(pathname, { cacheName: CACHE_NAME });
    if (current) return current;
    if (pathname.startsWith('/assets/')) {
      // Fingerprinted assets can safely be read from the previous version.
      for (const name of (await olderCaches()).reverse()) {
        const asset = await caches.match(pathname, { cacheName: name });
        if (asset) return asset;
      }
    }
  } catch {
    // Cache Storage failures should not interrupt online use.
  }
  return fetch(request);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin ||
      pathname === '/api' || pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(loadPage(request, pathname));
  } else if (staticPaths.has(pathname) || pathname.startsWith('/assets/')) {
    event.respondWith(loadStatic(request, pathname));
  }
});
