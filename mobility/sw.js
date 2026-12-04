// Offline support for Mobility: cache the app files, serve from cache, refresh in the background.
// Bump VERSION whenever you upload changed files so phones pick up the new version.
const VERSION = "mobility-v13";
const FILES = [
  "./", "index.html", "mobility.css", "manifest.webmanifest",
  "js/app.js", "js/data.js", "js/plan.js", "js/store.js", "js/photos.js",
  "img/hamLen-2.jpg", "img/hamLen-3.jpg", "img/hamLen-5.jpg", "img/hamLen-6.jpg", "img/hipAbd-1.jpg", "img/hipAbd-2.jpg", "img/hipAbd-3.jpg", "img/hipAbd-4.jpg", "img/hipAbd-5.jpg", "img/hipAbd-6.jpg", "img/hipAdd-3.jpg", "img/hipAdd-4.jpg", "img/hipAdd-6.jpg", "img/hipER-1.jpg", "img/hipExt-2.jpg", "img/hipExt-3.jpg", "img/hipExt-4.jpg", "img/hipExt-5.jpg", "img/hipExt-6.jpg", "img/hipFlex-3.jpg", "img/hipFlex-4.jpg", "img/hipFlex-5.jpg", "img/hipFlex-6.jpg", "img/spExt-1.jpg", "img/spExt-3.jpg", "img/spExt-4.jpg", "img/spExt-6.jpg", "img/spFlex-1.jpg", "img/spFlex-2.jpg", "img/spFlex-3.jpg", "img/spLat-1.jpg", "img/spLat-2.jpg", "../styles.css", "../js/apps.js", "../js/controls.js", "../js/sync.js", "../js/photos.js", "../js/recover.js", "../js/engine.js", "../js/sound.js", "../js/workout.js", "../fonts/BebasNeue-Bold.otf",
  "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
];

self.addEventListener("install", (e) => {
  // cache: "reload" skips the browser's short-term cache, so an update never mixes old and new files
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("mobility-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const fresh = fetch(e.request)
        .then((res) => {
          if (res.ok) cache.put(e.request, res.clone());
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    }),
  );
});
