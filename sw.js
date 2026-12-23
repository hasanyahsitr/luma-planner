const prefix = "luma-planner-" + self.registration.scope + "-";
const cacheName = prefix + "f6c830eec5a705";
const files = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(files.map((url) => new Request(url, { cache: "reload" }))),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  url.search = "";
  if (
    e.request.method === "GET" &&
    files.some(
      (file) => new URL(file, self.registration.scope).href === url.href,
    )
  )
    e.respondWith(
      caches
        .open(cacheName)
        .then(
          async (cache) => (await cache.match(url.href)) || fetch(e.request),
        ),
    );
});
