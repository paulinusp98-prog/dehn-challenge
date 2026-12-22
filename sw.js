// Netz zuerst, Cache als Rückfall: Änderungen kommen sofort an, offline läuft die App weiter.
const CACHE = "dehn-v5";
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/base.css",
  "css/components.css",
  "css/tokens.css",
  "css/views.css",
  "js/app.js",
  "js/audio.js",
  "js/config.js",
  "js/figures.js",
  "js/figures-more.js",
  "js/state.js",
  "js/store.js",
  "js/week.js",
  "js/data/badges.js",
  "js/data/exercises.js",
  "js/data/routines.js",
  "js/ui/confetti.js",
  "js/ui/count-up.js",
  "js/ui/dom.js",
  "js/ui/icons.js",
  "js/ui/invite.js",
  "js/ui/rings.js",
  "js/ui/sheet.js",
  "js/ui/swipe.js",
  "js/ui/toast.js",
  "js/views/exercises.js",
  "js/views/history.js",
  "js/views/onboarding.js",
  "js/views/player.js",
  "js/views/profile.js",
  "js/views/today.js",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  if (!own && url.hostname !== "esm.sh") return; // Supabase nie zwischenspeichern

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = () => cache.match(req, { ignoreSearch: own });
    if (!own) {
      // Bibliothek von esm.sh: aus dem Cache, im Hintergrund auffrischen
      const hit = await cached();
      const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
      if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh;
    }
    try {
      const res = await fetch(req.url, { cache: "no-cache", signal: AbortSignal.timeout(4000) });
      if (res.ok) cache.put(url.origin + url.pathname, res.clone());
      return res;
    } catch (err) {
      const hit = await cached();
      if (hit) return hit;
      throw err;
    }
  })());
});
