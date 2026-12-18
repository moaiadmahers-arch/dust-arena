const CACHE = "dust-v1";
const CORE = ["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function save(req, res){ if (res && (res.ok || res.type === "opaque")){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; }
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  if (new URL(r.url).origin === location.origin){
    e.respondWith(fetch(r).then(res => save(r, res)).catch(() => caches.match(r)));
  } else {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => save(r, res))));
  }
});
