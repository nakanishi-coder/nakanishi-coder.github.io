// Other apps on the same Pages domain share CacheStorage.
const CACHE_PREFIX = `hakoforge-shell:${self.location.pathname}:`;
const CACHE_NAME = CACHE_PREFIX + ("44c6791f0328eb66");
const ASSETS = ["assets/PrintSheet-WGiWa-d_.js","assets/Viewport3D-SY5_n1hX.js","assets/cadScriptExport-inXZQfqn.js","assets/compartmentLayout-Bv349tXw.js","assets/export3mf-Bk1GdkRw.js","assets/exportStl-Cs2yqa7S.js","assets/geometryWorker--PKzCZtb.js","assets/geometryWorkerClient-Derg3N9O.js","assets/index-Bi9fFkWb.css","assets/index-Ds6fT-eS.js","assets/manifold-BE4c7gO-.wasm","assets/migrations-DW5JokRX.js","assets/projectArchiveExport-Bdp0oj35.js","assets/schema-BG2FQBKv.js","assets/three.module-DX7OFo10.js"];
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
