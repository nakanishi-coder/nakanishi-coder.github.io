// Other apps on the same Pages domain share CacheStorage.
const CACHE_PREFIX = `hakoforge-shell:${self.location.pathname}:`;
const CACHE_NAME = `${CACHE_PREFIX}v1.0.1`;
const SHELL_URLS = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];
const INDEX_URL = new URL("./index.html", self.location.href);
const SHELL_PATHS = new Set(SHELL_URLS.map((url) => new URL(url, self.location.href).pathname));

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_URLS)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(INDEX_URL, { cacheName: CACHE_NAME })));
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (SHELL_PATHS.has(url.pathname)) {
    event.respondWith(caches.match(request, { cacheName: CACHE_NAME }).then((cached) => cached ?? fetch(request)));
  }
});
