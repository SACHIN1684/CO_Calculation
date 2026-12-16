const CACHE_NAME = "co-master-pwa-v16";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./blueprint-ui.css",
  "./blueprint-ui.js",
  "./EST_CO_Calc_WOL.html",
  "./EST_CO_Calc.html",
  "./EST_CO_Calc_WL.html",
  "./EST_CO_Calc_WL2.html",
  "./MST_CO_Calc_WoL.html",
  "./MST_CO_Calc.html",
  "./MST_CO_Calc_WL.html",
  "./MST_CO_Calc_WL2.html",
  "./Contact.html",
  "./voice-marks.js",
  "./pwa-register.js",
  "./jsQR.min.js",
  "./co-master-logo.png",
  "./Logo.png",
  "./logo2.png",
  "./CO-MASTER_User_Guidelines.pdf",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (
    url.pathname.endsWith("app-status.json") ||
    url.pathname.endsWith("admin.html") ||
    url.hostname === "raw.githubusercontent.com"
  ) {
    return;
  }
  if (url.origin !== self.location.origin) {
    // Allow external CDN libraries (e.g., SheetJS / FontAwesome) to cache opportunistically for offline use
    if (
      url.hostname.includes("cdnjs.cloudflare.com") ||
      url.hostname.includes("fonts.googleapis.com") ||
      url.hostname.includes("fonts.gstatic.com")
    ) {
      event.respondWith(
        caches.match(req).then((cached) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res && res.ok) {
                const copy = res.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
              }
              return res;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      );
    }
    return;
  }

  // Same-origin: network-first for HTML/JS so updates arrive immediately, falling back to cache offline
  if (
    req.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".css")
  ) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((cached) => {
            return cached || caches.match("./index.html");
          })
        )
    );
    return;
  }

  // Static images/PDF/manifest: cache-first with background refresh
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
