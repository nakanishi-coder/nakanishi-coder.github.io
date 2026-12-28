// Other apps on the same Pages domain share CacheStorage.
const CACHE_PREFIX = `hakoforge-shell:${self.location.pathname}:`;
const CACHE_NAME = CACHE_PREFIX + ("1e9b9891052c5c03");
const ASSETS = ["assets/PrintSheet-B1cVs2Nn.js","assets/Viewport3D-CCCVwyhv.js","assets/cadScriptExport-C8Y4t3MX.js","assets/compartmentLayout-Bv349tXw.js","assets/export3mf-Cu8RQLKC.js","assets/exportStl-Cs2yqa7S.js","assets/geometryWorker-BPEkpCv2.js","assets/geometryWorkerClient-CfWIsxze.js","assets/index-BiwTiEq9.css","assets/index-D6e9Gz4R.js","assets/manifold-BE4c7gO-.wasm","assets/migrations-DW5JokRX.js","assets/projectArchiveExport-C7lIuEV1.js","assets/schema-BG2FQBKv.js","assets/three.module-DX7OFo10.js"];
const SHELL_URLS = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", ...ASSETS];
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
    const offline = () => caches.match(INDEX_URL, { cacheName: CACHE_NAME });
    event.respondWith(fetch(request).then(async response =>
      response.status >= 500 ? (await offline()) ?? response : response
    ).catch(offline));
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (SHELL_PATHS.has(url.pathname)) {
    event.respondWith(caches.match(url.href, { cacheName: CACHE_NAME }).catch(() => undefined).then(cached => cached ?? fetch(request)));
  }
});
