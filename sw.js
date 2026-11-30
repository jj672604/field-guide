// Offline cache. build.py rewrites V whenever the data changes, so phones pick up new notes.
const V = 'fg-1e77abf5';
const SHELL = ['./', 'index.html', 'data.js', 'scene-core.js', 'scene-fuji.js', 'scene-tower.js', 'manifest.webmanifest', 'icon-fuji-180.png', 'icon-fuji-512.png'];
const FONTC = 'fg-fonts';   // fixed name: fonts survive app updates (they never change)
const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== FONTC).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) {
    // stale-while-revalidate: answer from cache at once, refresh in the background
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(req, {ignoreSearch: true}) || (req.mode === 'navigate' && await c.match('index.html'));
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  } else if (FONTS.test(req.url)) {
    e.respondWith(caches.open(FONTC).then(async c => (await c.match(req)) ||
      fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; })));
  }
});
