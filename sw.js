const C = "twle-v16";

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(C)
      .then(c => c.addAll(["./", "./index.html"]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith("twle") && k !== C)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;

  if (r.method !== "GET" ||
      new URL(r.url).origin !== self.location.origin) return;

  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil(
          caches.open(C).then(cache => cache.put(r, copy))
        );
      }
      return res;
    }).catch(() =>
      caches.match(r, { ignoreSearch: true })
        .then(m => m || caches.match("./index.html"))
    )
  );
});
