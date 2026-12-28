// Other apps on the same Pages domain share CacheStorage.
const CACHE_PREFIX = `hakoforge-shell:${self.location.pathname}:`;
const CACHE_NAME = CACHE_PREFIX + ("8cc1ced629f2e905");
const ASSETS = ["assets/Viewport3D-Bh8uDzjh.js","assets/cadScriptExport-Dfwizawn.js","assets/compartmentLayout-Bv349tXw.js","assets/export3mf-D0_FtVww.js","assets/exportStl-Cs2yqa7S.js","assets/geometryWorker-CJCx1BPw.js","assets/geometryWorkerClient-vZ1JzM3j.js","assets/index-23jUdBjv.js","assets/index-B2riYEkZ.css","assets/manifold-BE4c7gO-.wasm","assets/projectArchiveExport-CguvD_mY.js","assets/three.module-DX7OFo10.js"];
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
