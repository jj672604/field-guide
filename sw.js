// Offline cache. build.py rewrites V whenever the data changes, so phones pick up new notes.
const V = 'fg-448972bf';
const SHELL = ['./', 'index.html', 'data.js', 'scene-core.js', 'scene-fuji.js', 'scene-tower.js', 'manifest.webmanifest', 'icon-fuji-180.png', 'icon-fuji-512.png'];
const FONTC = 'fg-fonts', PAGEC = 'fg-page';   // PAGEC: a backup copy the page saves itself, in case install was cut short   // fixed name: fonts survive app updates (they never change)
const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== FONTC && k !== PAGEC).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) {
    // stale-while-revalidate: answer from cache at once, refresh in the background
    e.respondWith(caches.open(V).then(async c => {
      const nav = req.mode === 'navigate', any = k => caches.match(k, {ignoreSearch: true});
      const hit = await c.match(req, {ignoreSearch: true}) || await any(req) || (nav && (await c.match('index.html') || await any('index.html')));   // this version first, then the backup copy
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })
        .catch(() => hit || new Response('Offline and not saved yet. Open the app once with signal.', {status: 503, headers: {'Content-Type': 'text/plain'}}));
      return hit || net;
    }));
  } else if (FONTS.test(req.url)) {
    e.respondWith(caches.open(FONTC).then(async c => (await c.match(req)) ||
      fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => new Response('', {status: 503}))));   // offline without the font: fall back to system fonts
  }
});
