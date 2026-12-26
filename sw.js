// Offline and fast repeat visits. Pages, code and data: network first, so an update shows at once,
// with the saved copy when there is no connection. Pictures and fonts: saved copy first.
// Live counts (abacus) and online rooms always go to the network.
const CACHE = "oddo-v30"; // bump when pictures change: they are served from the saved copy first
const SHELL = ["./", "index.html", "manifest.webmanifest", "img/favicon.svg", "img/icons/icon-192.png", "css/fonts.css", "fonts/alexandria-arabic-wght-normal.woff2", "fonts/changa-arabic-wght-normal.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const saved = (req, res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };

async function networkFirst(req) {
  try { return saved(req, await fetch(req, { cache: "no-cache" })); } // always ask the server (a cheap 304 when unchanged)
  catch {
    const hit = await caches.match(req) || await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === "navigate") return caches.match("index.html");
    throw new Error("offline");
  }
}
async function cacheFirst(req) {
  const hit = await (await caches.open(CACHE)).match(req); // only this version's copies, never an older one's
  return hit || saved(req, await fetch(req, { cache: "no-cache" })); // not the browser's own, maybe older, copy
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(/\/(img|fonts|vendor)\//.test(url.pathname) ? cacheFirst(req) : networkFirst(req));
  } else if (/^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname)) {
    e.respondWith(cacheFirst(req));
  } // anything else (live counts, rooms): untouched
});
