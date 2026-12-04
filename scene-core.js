/* Shared pixel-scene engine for the Field Guide heroes.
   Every scene is 480x270, lit by Tokyo's real clock (the Home Base idea): ~10 sky phases, sun, moon phase, stars,
   window lights and neon glow follow the hour. Scenes register a build() (static layers, redrawn per 15-min phase)
   and a frame() (animation on top). Usage: Scenes.mount(canvas, 'akiba', {onSpot, onPhase}). */
(function () {
const W = 480, H = 270, S = 2;                      // logical 480x270, drawn at 2x so textures can go down to half a pixel
const C = {W, H, S, g: null, LT: null};
// a context drawing in logical units; canvases made by C.mk draw back at their logical size
C.fix = ctx => { ctx.setTransform(S, 0, 0, S, 0, 0); ctx.imageSmoothingEnabled = false; const d = ctx.drawImage.bind(ctx);
  ctx.drawImage = (img, ...a) => !img._s ? d(img, ...a) : a.length === 2 ? d(img, a[0], a[1], img.width / S, img.height / S)
    : a.length === 8 ? d(img, a[0] * S, a[1] * S, a[2] * S, a[3] * S, a[4], a[5], a[6], a[7]) : d(img, ...a); return ctx; };
const kc = new Map();

/* ---------- drawing helpers ---------- */
C.rng32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
C.hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
C.toHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
C.mixHex = (a, b, f) => { const A = C.hexRGB(a), B = C.hexRGB(b); return C.toHex(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f); };
C.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// K: a dusk-lit design colour, pulled toward its night tint as the light goes
C.K = h => { const LT = C.LT; if (LT.dark < .02) return h; const key = h + LT.dark; let v = kc.get(key); if (v) return v;
  const [r, g, b] = C.hexRGB(h); v = C.mixHex(h, C.toHex(r * .38 + 5, g * .39 + 7, b * .48 + 27), LT.dark); kc.set(key, v); return v; };
C.tone = (day, warm, night) => C.mixHex(C.mixHex(day, warm, C.LT.warm), night, C.LT.dark);
C.litP = () => .16 + .56 * C.LT.dark;                               // share of windows lit
C.warmLit = () => C.LT.dark > .5 ? '#ffb85e' : '#ffd9a0';
const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
C.dith = (x, y, t) => C.dev ? B4[Math.floor(y * S) & 3][Math.floor(x * S) & 3] / 16 < t : B4[y & 3][x & 3] / 16 < t;   // device-fine inside paint()
C.hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
C.vnoise = (x, y, s) => { const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy, sm = v => v * v * (3 - 2 * v);
  const a = C.hash(gx, gy), b = C.hash(gx + 1, gy), c = C.hash(gx, gy + 1), d = C.hash(gx + 1, gy + 1), u = sm(fx), v = sm(fy);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
C.R = (x, y, w, h, c) => { C.g.fillStyle = c; const X = Math.round(x * S) / S, Y = Math.round(y * S) / S; C.g.fillRect(X, Y, Math.round((x + w) * S) / S - X, Math.round((y + h) * S) / S - Y); };
C.mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; c._s = 1; return [c, C.fix(c.getContext('2d'))]; };
C.line = (x0, y0, x1, y1, col, th = 1) => { const g = C.g; x0 = Math.round(x0 * S); y0 = Math.round(y0 * S); x1 = Math.round(x1 * S); y1 = Math.round(y1 * S);   // stepped in device pixels
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; g.fillStyle = col;
  for (;;) { g.fillRect(x0 / S, y0 / S, th, th); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
C.wire = (x1, y1, x2, y2, sag, col) => { let px = x1, py = y1; for (let i = 1; i <= 40; i++) { const t = i / 40, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t); C.line(px, py, x, y, col); px = x; py = y; } };
// fill pixels through one ImageData pass: fn(x, y) returns [r,g,b] or null
// fn gets logical coordinates in half-pixel steps, so painted textures are 2x finer than R() blocks
C.paint = (x0, y0, w, h, fn) => { const X = Math.round(x0 * S), Y = Math.round(y0 * S), dw = Math.round(w * S), dh = Math.round(h * S), img = C.g.getImageData(X, Y, dw, dh), px = img.data;
  C.dev = true; for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) { const c = fn((X + x) / S, (Y + y) / S); if (c) { const o = (y * dw + x) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; } }
  C.dev = false; C.g.putImageData(img, X, Y); };
// re-tint pixels already drawn: fn(x, y, r, g, b) returns [r, g, b] or null (half-pixel steps; for grain, weave, tile lines)
C.texture = (x0, y0, w, h, fn) => { const X = Math.max(0, Math.round(x0 * S)), Y = Math.max(0, Math.round(y0 * S)), dw = Math.min(W * S - X, Math.round(w * S)), dh = Math.min(H * S - Y, Math.round(h * S));
  if (dw <= 0 || dh <= 0) return; const img = C.g.getImageData(X, Y, dw, dh), px = img.data; C.dev = true;
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) { const o = (y * dw + x) * 4; if (!px[o + 3]) continue; const c = fn((X + x) / S, (Y + y) / S, px[o], px[o + 1], px[o + 2]); if (c) { px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; } }
  C.dev = false; C.g.putImageData(img, X, Y); };
C.mul = (r, g, b, f) => [r * f, g * f, b * f];
// a soft dithered light on its own layer: t(x, y) gives coverage 0..1 inside the box, blended at alpha
C.halo = (x0, y0, x1, y1, col, alpha, t) => { const [lc, lx] = C.mk(), prev = C.g, c = C.hexRGB(col); C.g = lx; x0 = Math.max(0, x0); y0 = Math.max(0, y0);
  C.paint(x0, y0, Math.min(W, x1) - x0, Math.min(H, y1) - y0, (x, y) => { const v = t(x, y); return v > 0 && C.dith(x, y, v) ? c : null; });
  C.g = prev; prev.globalAlpha = alpha; prev.drawImage(lc, 0, 0); prev.globalAlpha = 1; };

/* 1-bit pixel text from the phone's own Japanese fonts (works offline) */
const TX = document.createElement('canvas'), tx = TX.getContext('2d', {willReadFrequently: true}), gcache = {};
C.glyphs = (str, size, bold, vert) => {
  const key = [str, size, bold, vert].join('|'); if (gcache[key]) return gcache[key];
  const font = `${bold ? 'bold ' : ''}${size}px "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",sans-serif`;
  tx.font = font; const chars = [...str]; let w, h;
  if (vert) { w = size + 2; h = chars.length * (size + 1) + 2; } else { w = Math.ceil(tx.measureText(str).width) + 2; h = size + 4; }
  TX.width = w; TX.height = h; tx.font = font; tx.fillStyle = '#fff'; tx.textBaseline = 'top';
  if (vert) chars.forEach((ch, i) => tx.fillText(ch, 1, 1 + i * (size + 1))); else tx.fillText(str, 1, 1);
  const d = tx.getImageData(0, 0, w, h).data, out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 115) out.push([x, y]);
  return gcache[key] = {w, h, out};
};
C.T = (str, x, y, col, size = 10, bold = true, vert = false, outline) => {
  const g = C.g, gp = C.glyphs(str, size, bold, vert); x = Math.round(x); y = Math.round(y);
  if (outline) { g.fillStyle = outline; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => gp.out.forEach(([a, b]) => g.fillRect(x + a + dx, y + b + dy, 1, 1))); }
  g.fillStyle = col; gp.out.forEach(([a, b]) => g.fillRect(x + a, y + b, 1, 1)); return gp;
};

/* ---------- Tokyo clock -> lighting ---------- */
const SKY = {
  night:['#070816','#0b0d26','#121436','#1b1844','#26204f','#33285a','#45305f'], predawn:['#0d1030','#1a1b48','#2c2a5e','#47366e','#6a4478','#93587e','#b87080'],
  dawn:['#3a4a86','#5a62a0','#8a76ac','#c48aa6','#eea094','#f8b48a','#fcd09a'], morning:['#4a7cc8','#5a8ad0','#70a0da','#88b4e2','#a2c6e8','#bcd6ec','#d6e4ee'],
  noon:['#3f77d0','#4f86d8','#62a0e4','#7ab4ea','#94c4ee','#b0d4f0','#cce2f2'], afternoon:['#4a7ac8','#5c8ad0','#74a0d8','#90b4dc','#acc4dc','#c8d2d8','#e0dcd0'],
  golden:['#5a6aa8','#7a7cb0','#a28aa8','#d29a96','#f2aa7a','#fcc070','#ffd88a'], sunset:['#5a5f96','#7a6fa4','#b07aa6','#e88a92','#f7986a','#fcb56e','#ffd48a'],
  blue:['#1c2458','#2a3070','#3e3a82','#5a4290','#7a4c90','#a2568a','#c86a80'], evening:['#0a1238','#121a4c','#1c2060','#2c2468','#44286c','#6a3270','#a24a70']};
const DARK = {night:1, predawn:.85, dawn:.45, morning:.08, noon:0, afternoon:.04, golden:.22, sunset:.42, blue:.7, evening:.9};
const WARM = {night:0, predawn:.2, dawn:.75, morning:.1, noon:0, afternoon:.1, golden:.8, sunset:1, blue:.35, evening:.1};
// Tokyo in late December: sunrise about 6:50, sunset about 16:35
const KEYS = [[0,'night'],[5.2,'night'],[6.1,'predawn'],[6.9,'dawn'],[8.2,'morning'],[12,'noon'],[15,'afternoon'],[16.05,'golden'],[16.7,'sunset'],[17.25,'blue'],[18.1,'evening'],[19.5,'night'],[24,'night']];
const NAME = {night:'Night', predawn:'Before dawn', dawn:'Dawn', morning:'Morning', noon:'Midday', afternoon:'Afternoon', golden:'Golden hour', sunset:'Sunset', blue:'Blue hour', evening:'Evening'};
C.tokyoHour = () => { try { const p = {}; new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Tokyo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'}).formatToParts(new Date()).forEach(q => p[q.type] = +q.value); return (p.hour % 24) + p.minute / 60; }
  catch { const d = new Date(); return (d.getUTCHours() + 9) % 24 + d.getUTCMinutes() / 60; } };
C.lighting = h => {
  let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++;
  const [ha, a] = KEYS[i], [hb, b] = KEYS[i + 1], f = hb === ha ? 0 : C.clamp((h - ha) / (hb - ha)), sun = C.clamp((h - 6.4) / (16.9 - 6.4));
  return {h, name: NAME[f < .5 ? a : b], key: Math.round(h * 4) / 4, sky: SKY[a].map((c, k) => C.mixHex(c, SKY[b][k], f)),
    dark: DARK[a] + (DARK[b] - DARK[a]) * f, warm: WARM[a] + (WARM[b] - WARM[a]) * f,
    sunUp: h > 6.4 && h < 16.9, sun, east: sun < .5};
};
C.moonAge = () => { const a = (Date.now() / 86400000 - 10962.76) % 29.53; return (a + 29.53) % 29.53 / 29.53; };

/* ---------- shared sky and clouds. opts: sun path, moon spot, horizon y ---------- */
C.sky = ({sunFrom = 40, sunTo = 440, sunLow = 196, sunHigh = 150, moon = [410, 38], horizon = 208, stars = 120} = {}) => {
  const LT = C.LT, [c, x] = C.mk(); C.g = x; const P = LT.sky, n = P.length, d = LT.dark, RGB = P.map(C.hexRGB);
  const sx = sunFrom + (sunTo - sunFrom) * LT.sun, sy = sunLow - Math.sin(Math.PI * LT.sun) * sunHigh;
  const gx = LT.sunUp ? sx : 330, gy = LT.sunUp ? Math.min(sy, horizon - 20) : horizon - 20, pull = .6 + 2.6 * LT.warm + (LT.sunUp ? .4 : 0);
  C.paint(0, 0, W, H, (xx, y) => { const yy = Math.min(y, horizon), gl = Math.max(0, 1 - Math.hypot((xx - gx) * .6, yy - gy) / 270);
    let u = yy / horizon * (n - 1) + gl * gl * pull * (1 - d * .6); u = Math.min(u, n - 1.001); const i = Math.floor(u); return RGB[C.dith(xx, y, u - i) ? i + 1 : i]; });
  const r = C.rng32(5), ns = Math.round(stars * C.clamp((d - .55) / .45));
  for (let i = 0; i < ns; i++) C.R(r() * W | 0, r() * horizon * .6 | 0, 1, 1, r() < .2 ? '#fff8d8' : '#9aa0d0');
  if (LT.sunUp && sy < horizon) { const s = sy < 120 ? '#fff6dc' : '#ffe0a0', cx = sx | 0, cy = sy | 0;
    for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const q = dx * dx + dy * dy;
      if (q <= 25) C.R(cx + dx, cy + dy, 1, 1, s); else if (q < 196 && C.dith(cx + dx, cy + dy, (1 - Math.sqrt(q) / 14) * .5)) C.R(cx + dx, cy + dy, 1, 1, C.mixHex(s, P[3], .4)); } }
  if (d > .5) { const age = C.moonAge(), [mx, my] = moon;
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) { if (dx * dx + dy * dy > 64) continue;
      const t2 = Math.cos(age * 2 * Math.PI) * Math.sqrt(Math.max(0, 64 - dy * dy)), on = age < .5 ? dx > -t2 : dx < t2;
      C.R(mx + dx, my + dy, 1, 1, on ? '#f6efd0' : C.mixHex(P[0], '#2a2c50', .5)); } }
  return c;
};
C.clouds = (spots, seed = 11) => {
  const [c, x] = C.mk(W * 2); C.g = x; const r = C.rng32(seed);
  const hi = C.tone('#ffffff', '#ffc9a8', '#4c3d78'), mid = C.tone('#e6edf6', '#f49a92', '#34295c'), lo = C.tone('#c2cee2', '#b86d8a', '#221a44');
  const cloud = (cx, cy, len, h) => { for (let row = 0; row < h; row++) { const f = (row + .5) / h, half = len / 2 * Math.pow(Math.sin(Math.PI * f), .55) * (.85 + r() * .3);
      C.R(cx - half, cy + row * 2, half * 2, 2, row < h * .34 ? hi : row < h * .7 ? mid : lo); } };
  for (let k = 0; k < 2; k++) spots.forEach(([cx, cy, len, h]) => { cloud(cx + k * W, cy, len, h); for (let i = 0; i < 2; i++) C.R(cx + k * W - len / 2 - 16 + r() * 20, cy + h * 2 + 2 + i * 3, len * .7 * r() + 24, 1, hi); });
  return c;
};
// dithered halo around neon rectangles [x,y,w,h,col], blended once
C.glow = neons => { const LT = C.LT, rad = LT.dark > .5 ? 9 : 6, a = .12 + .45 * LT.dark;
  neons.forEach(([x, y, w, h, col]) => C.halo(x - rad, y - rad, x + w + rad, y + h + rad, col, a, (xx, yy) => {
    const dx = xx < x ? x - xx : xx > x + w ? xx - (x + w) : 0, dy = yy < y ? y - yy : yy > y + h ? yy - (y + h) : 0, d = Math.hypot(dx, dy);
    return d > 0 && d < rad ? (1 - d / rad) * .8 : 0; })); };
C.birds = (t, n = 4, y0 = 48) => { if (C.LT.dark > .85) return; const g = C.g, night = C.LT.dark > .5;
  for (let i = 0; i < n; i++) { const bx = ((t * 0.03 + i * 130) % (W + 40)) - 20, by = y0 + i * 18 + Math.sin(t / 400 + i) * 3, f = ((t / 150 + i) | 0) % 2;
    g.fillStyle = night ? '#8a86b0' : '#2a1c2e'; g.fillRect(bx | 0, by | 0, 3, 1); g.fillRect((bx | 0) - 1, (by | 0) + (f ? -1 : 1), 1, 1); g.fillRect((bx | 0) + 3, (by | 0) + (f ? -1 : 1), 1, 1); } };
C.person = (x, y, col, t, i) => { const bob = ((t / 140 + i) | 0) % 2; x |= 0;
  C.R(x, y + 3, 3, 6, C.K(col)); C.R(x, y, 3, 3, C.K('#e8b898')); C.R(x, y, 3, 1, C.K('#2a2028')); C.R(x, y + 9, 1, 2 + bob, C.K('#2a2438')); C.R(x + 2, y + 9, 1, 2 + (1 - bob), C.K('#2a2438')); };

/* ---------- registry and runner ---------- */
const scenes = {};
let raf = 0, override = null, season = null, cleanup = null;
const Scenes = window.Scenes = {
  core: C, W, H, list: scenes,
  register(id, def) { scenes[id] = def; },
  setHour(h) { override = h; }, setSeason(s) { season = s; },
  stop() { cancelAnimationFrame(raf); raf = 0; if (cleanup) { cleanup(); cleanup = null; } },
  mount(canvas, id, {onSpot, onPhase} = {}) {
    Scenes.stop();
    const def = scenes[id] || scenes[Object.keys(scenes)[0]]; canvas.width = W * C.S; canvas.height = H * C.S; const main = C.fix(canvas.getContext('2d'));
    let S = null, hov = null, lastPhase = '', state = def.init ? def.init() : {};
    const pt = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    const hit = ([x, y]) => (def.hot || []).find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
    canvas.onpointermove = e => { if (e.pointerType === 'mouse') { hov = hit(pt(e)); canvas.style.cursor = hov ? 'pointer' : 'default'; } };
    canvas.onpointerleave = () => { hov = null; };
    canvas.onclick = e => { const h = hit(pt(e)); if (h && onSpot) onSpot(h); };
    const frame = (t, step) => {
      const lt = C.lighting(override ?? C.tokyoHour()), ssn = season || def.season || 'winter', key = lt.key + ssn;
      if (!S || S.key !== key) { kc.clear(); C.LT = lt; const t0 = performance.now(); S = def.build(lt, ssn); S.key = key; S.lt = lt; S.season = ssn; Scenes.buildMs = Math.round(performance.now() - t0); }
      C.LT = S.lt; C.g = main; def.frame(t, S, state, step);
      if (hov) { const g = main; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.setLineDash([3, 2]); g.strokeRect(hov.x + .5, hov.y + .5, hov.w - 1, hov.h - 1); g.setLineDash([]);
        const gp = C.glyphs(hov.name, 9, true, false), lx = Math.min(Math.max(hov.x, 2), W - gp.w - 8), ly = Math.max(hov.y - 13, 2); C.R(lx, ly, gp.w + 6, 12, '#000000'); C.T(hov.name, lx + 3, ly + 1, '#ffffff', 9, true, false); }
      const ph = lt.name + lt.key + ssn; if (ph !== lastPhase) { lastPhase = ph; onPhase && onPhase(lt, def, ssn); }
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {                           // no motion: one still frame, refreshed each minute so the light follows the clock
      frame(0, false); const iv = setInterval(() => canvas.isConnected ? frame(0, false) : Scenes.stop(), 60000); cleanup = () => clearInterval(iv); return; }
    // battery: about 15 frames a second, nothing while the tab is hidden or the scene is scrolled off screen
    const GAP = 1000 / 15 - 4; let last = -1e9, seen = true;   // -4 ms: on a 60 Hz screen this lands on every 4th frame (15 fps), not every 5th
    const tick = t => { raf = 0; if (!canvas.isConnected) return Scenes.stop(); if (document.hidden || !seen) return;
      if (t - last >= GAP) { const step = last < 0 ? 1 : Math.min(6, (t - last) / 16.67); last = t; frame(t, step); }   // step: 60 fps frames' worth of movement since the last draw
      raf = requestAnimationFrame(tick); };
    const wake = () => { if (!raf && !document.hidden && seen && canvas.isConnected) { last = -1e9; raf = requestAnimationFrame(tick); } };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { seen = es[0].isIntersecting; wake(); }) : null;
    if (io) io.observe(canvas); document.addEventListener('visibilitychange', wake);
    cleanup = () => { if (io) io.disconnect(); document.removeEventListener('visibilitychange', wake); };
    raf = requestAnimationFrame(tick);
  }
};
})();
