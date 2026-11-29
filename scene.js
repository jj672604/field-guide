/* Akihabara hero scene. Ported from the vault prototype (10 Projects/Prototypes/Akihabara Scene.html)
   and lit by Tokyo's real clock the way Home Base lights its window: ~10 sky phases, sun and moon, stars,
   window lights and neon glow all follow the hour. 480x270 pixels, drawn once per phase, animated on top. */
(function () {
const W = 480, H = 270;
let g, LT;                       // current draw context, current lighting
const kc = new Map();

/* ---------- helpers ---------- */
function rng32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const toHex = (r, gg, b) => '#' + [r, gg, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, f) => { const A = hexRGB(a), B = hexRGB(b); return toHex(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// K: the original dusk-lit colour, pulled toward its night tint as the light goes
function K(h) { if (LT.dark < .02) return h; const key = h + LT.dark; let v = kc.get(key); if (v) return v;
  const [r, gg, b] = hexRGB(h); v = mixHex(h, toHex(r * .36 + 10, gg * .38 + 12, b * .5 + 36), LT.dark); kc.set(key, v); return v; }
const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dith = (x, y, t) => B4[y & 3][x & 3] / 16 < t;
function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function mk(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
function line(x0, y0, x1, y1, col, th = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; g.fillStyle = col;
  for (;;) { g.fillRect(x0, y0, th, th); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
function wire(x1, y1, x2, y2, sag, col) { let px = x1, py = y1; for (let i = 1; i <= 40; i++) { const t = i / 40, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t); line(px, py, x, y, col); px = x; py = y; } }

/* 1-bit pixel text from the phone's own Japanese fonts (works offline) */
const TX = document.createElement('canvas'), tx = TX.getContext('2d', {willReadFrequently: true}), gcache = {};
function glyphs(str, size, bold, vert) {
  const key = [str, size, bold, vert].join('|'); if (gcache[key]) return gcache[key];
  const font = `${bold ? 'bold ' : ''}${size}px "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",sans-serif`;
  tx.font = font; const chars = [...str]; let w, h;
  if (vert) { w = size + 2; h = chars.length * (size + 1) + 2; } else { w = Math.ceil(tx.measureText(str).width) + 2; h = size + 4; }
  TX.width = w; TX.height = h; tx.font = font; tx.fillStyle = '#fff'; tx.textBaseline = 'top';
  if (vert) chars.forEach((ch, i) => tx.fillText(ch, 1, 1 + i * (size + 1))); else tx.fillText(str, 1, 1);
  const d = tx.getImageData(0, 0, w, h).data, out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 115) out.push([x, y]);
  return gcache[key] = {w, h, out};
}
function T(str, x, y, col, size = 10, bold = true, vert = false, outline) {
  const gp = glyphs(str, size, bold, vert); x = Math.round(x); y = Math.round(y);
  if (outline) { g.fillStyle = outline; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => gp.out.forEach(([a, b]) => g.fillRect(x + a + dx, y + b + dy, 1, 1))); }
  g.fillStyle = col; gp.out.forEach(([a, b]) => g.fillRect(x + a, y + b, 1, 1)); return gp;
}

/* ---------- Tokyo clock -> lighting ---------- */
const SKY = {
  night:     ['#070816','#0b0d26','#121436','#1b1844','#26204f','#33285a','#45305f'],
  predawn:   ['#0d1030','#1a1b48','#2c2a5e','#47366e','#6a4478','#93587e','#b87080'],
  dawn:      ['#3a4a86','#5a62a0','#8a76ac','#c48aa6','#eea094','#f8b48a','#fcd09a'],
  morning:   ['#4a7cc8','#5a8ad0','#70a0da','#88b4e2','#a2c6e8','#bcd6ec','#d6e4ee'],
  noon:      ['#3f77d0','#4f86d8','#62a0e4','#7ab4ea','#94c4ee','#b0d4f0','#cce2f2'],
  afternoon: ['#4a7ac8','#5c8ad0','#74a0d8','#90b4dc','#acc4dc','#c8d2d8','#e0dcd0'],
  golden:    ['#5a6aa8','#7a7cb0','#a28aa8','#d29a96','#f2aa7a','#fcc070','#ffd88a'],
  sunset:    ['#5a5f96','#7a6fa4','#b07aa6','#e88a92','#f7986a','#fcb56e','#ffd48a'],
  blue:      ['#1c2458','#2a3070','#3e3a82','#5a4290','#7a4c90','#a2568a','#c86a80'],
  evening:   ['#0a1238','#121a4c','#1c2060','#2c2468','#44286c','#6a3270','#a24a70']
};
const DARK = {night: 1, predawn: .85, dawn: .45, morning: .08, noon: 0, afternoon: .04, golden: .22, sunset: .42, blue: .7, evening: .9};
const WARM = {night: 0, predawn: .2, dawn: .75, morning: .1, noon: 0, afternoon: .1, golden: .8, sunset: 1, blue: .35, evening: .1};
// Tokyo in late December: sunrise about 6:50, sunset about 16:35
const KEYS = [[0,'night'],[5.2,'night'],[6.1,'predawn'],[6.9,'dawn'],[8.2,'morning'],[12,'noon'],[15,'afternoon'],[16.05,'golden'],[16.7,'sunset'],[17.25,'blue'],[18.1,'evening'],[19.5,'night'],[24,'night']];
const PHASE_NAME = {night: 'Night', predawn: 'Before dawn', dawn: 'Dawn', morning: 'Morning', noon: 'Midday', afternoon: 'Afternoon', golden: 'Golden hour', sunset: 'Sunset', blue: 'Blue hour', evening: 'Evening'};
function tokyoHour() {
  try { const p = {}; new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Tokyo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'}).formatToParts(new Date()).forEach(q => p[q.type] = +q.value); return (p.hour % 24) + p.minute / 60; }
  catch { const d = new Date(); return (d.getUTCHours() + 9) % 24 + d.getUTCMinutes() / 60; }
}
function lighting(h) {
  let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++;
  const [ha, a] = KEYS[i], [hb, b] = KEYS[i + 1], f = hb === ha ? 0 : clamp((h - ha) / (hb - ha));
  const sun = clamp((h - 6.4) / (16.9 - 6.4));
  return {
    h, name: PHASE_NAME[f < .5 ? a : b], key: Math.round(h * 4) / 4,
    sky: SKY[a].map((c, k) => mixHex(c, SKY[b][k], f)),
    dark: DARK[a] + (DARK[b] - DARK[a]) * f, warm: WARM[a] + (WARM[b] - WARM[a]) * f,
    sunUp: h > 6.4 && h < 16.9, sx: 40 + 400 * sun, sy: 196 - Math.sin(Math.PI * sun) * 150
  };
}
function moonAge() { const a = (Date.now() / 86400000 - 10962.76) % 29.53; return (a + 29.53) % 29.53 / 29.53; }

/* ---------- sky, sun, moon, clouds ---------- */
function skyLayer() {
  const [c, x] = mk(); g = x; const P = LT.sky, n = P.length, d = LT.dark;
  const sx = LT.sunUp ? LT.sx : 330, sy = LT.sunUp ? Math.min(LT.sy, 188) : 188, pull = .6 + 2.6 * LT.warm + (LT.sunUp ? .4 : 0);
  const img = g.createImageData(W, 208), px = img.data, RGB = P.map(hexRGB);
  for (let y = 0; y < 208; y++) for (let xx = 0; xx < W; xx++) {
    const gl = Math.max(0, 1 - Math.hypot((xx - sx) * .6, y - sy) / 270);
    let u = y / 208 * (n - 1) + gl * gl * pull * (1 - d * .6); u = Math.min(u, n - 1.001); const i = Math.floor(u);
    const c = RGB[dith(xx, y, u - i) ? i + 1 : i], o = (y * W + xx) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  R(0, 208, W, H - 208, P[n - 1]);
  const r = rng32(5), stars = Math.round(110 * clamp((d - .55) / .45));
  for (let i = 0; i < stars; i++) { const xx = r() * W | 0, yy = r() * 130 | 0; R(xx, yy, 1, 1, r() < .2 ? '#fff8d8' : '#9aa0d0'); }
  if (LT.sunUp && LT.sy < 200) {                       // sun disc with a dithered halo
    const s = LT.sy < 120 ? '#fff6dc' : '#ffe0a0', cx = LT.sx | 0, cy = LT.sy | 0;
    for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const q = dx * dx + dy * dy;
      if (q <= 25) R(cx + dx, cy + dy, 1, 1, s); else if (q < 196 && dith(cx + dx, cy + dy, (1 - Math.sqrt(q) / 14) * .5)) R(cx + dx, cy + dy, 1, 1, mixHex(s, P[3], .4)); }
  }
  if (d > .5) {                                        // moon with its real phase
    const age = moonAge(), lit = '#f6efd0', mx = 410, my = 38;
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) { if (dx * dx + dy * dy > 64) continue;
      const tx2 = Math.cos(age * 2 * Math.PI) * Math.sqrt(Math.max(0, 64 - dy * dy)), on = age < .5 ? dx > -tx2 : dx < tx2;
      R(mx + dx, my + dy, 1, 1, on ? lit : mixHex(P[0], '#2a2c50', .5)); }
  }
  return c;
}
function cloudLayer() {
  const [c] = mk(W * 2); g = c.getContext('2d'); const r = rng32(11);
  const pick = (day, warm, night) => mixHex(mixHex(day, warm, LT.warm), night, LT.dark);
  const hi = pick('#ffffff', '#ffc9a8', '#4c3d78'), mid = pick('#e6edf6', '#f49a92', '#34295c'), lo = pick('#c2cee2', '#b86d8a', '#221a44');
  function cloud(cx, cy, len, h) { for (let row = 0; row < h; row++) { const f = (row + .5) / h, half = len / 2 * Math.pow(Math.sin(Math.PI * f), .55) * (.85 + r() * .3);
      R(cx - half, cy + row * 2, half * 2, 2, row < h * .34 ? hi : row < h * .7 ? mid : lo); } }
  for (let k = 0; k < 2; k++) { const o = k * W;
    [[60,36,120,6],[210,62,150,5],[360,28,110,5],[430,84,90,4],[140,100,130,4],[300,112,120,4]].forEach(([cx, cy, len, h]) => { cloud(cx + o, cy, len, h);
      for (let i = 0; i < 3; i++) R(cx + o - len / 2 - 20 + r() * 20, cy + h * 2 + 2 + i * 3, len * .8 * r() + 30, 1, hi); }); }
  return c;
}

/* ---------- buildings ---------- */
const PALS = [{m:'#c8664a',l:'#e48a62',d:'#8e4448'},{m:'#d9b79a',l:'#f2d3b2',d:'#a98577'},{m:'#4a5b7a',l:'#6a7ea0',d:'#2e3858'},
  {m:'#9a8aa8',l:'#b9a8c4',d:'#6c5c80'},{m:'#e0884a',l:'#f6a864',d:'#a85a3e'},{m:'#8a5a6a',l:'#aa7a88',d:'#5a3848'}];
const VTXT = ['ラーメン','カラオケ','ゲーム','パチンコ','居酒屋','書店','電気','メイド','免税','喫茶'];
const NEON = ['#ff4a5a','#4af0ff','#ffe14a','#ff6ad5','#6aff9a','#ffa13a'];
let twink, blink, neons, bulbRow;
const litP = () => .16 + .56 * LT.dark;
const warmLit = () => LT.dark > .5 ? '#ffb85e' : '#ffd9a0';
function windowsGrid(x, y, w, h, pal, r, o = {}) {
  const cw = o.cw || 7, ch = o.ch || 9, ww = o.ww || 4, wh = o.wh || 5, LIT = litP();
  const cols = Math.floor((w - 4) / cw), rows = Math.floor((h - 4) / ch), ox = x + Math.floor((w - cols * cw) / 2) + 1, oy = y + 3;
  for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
    const wx = ox + c * cw, wy = oy + rr * ch, lit = r() < LIT;
    if (lit) { R(wx, wy, ww, wh, r() < .5 ? '#ffd27a' : '#ffb85e'); R(wx, wy + wh, ww, 1, K(pal.d)); if (r() < .06) twink.push([wx, wy, ww, wh, r() * 9]); }
    else { const refl = r() < .3 * LT.warm, sky = LT.dark < .3 && !refl && r() < .35;
      R(wx, wy, ww, wh, refl ? '#c98070' : sky ? '#8aa4c8' : K('#3a4264')); R(wx, wy, ww, 1, refl ? '#e8a088' : sky ? '#b0c4de' : K('#4e5880')); }
    if (r() < .07) R(wx, wy + wh + 1, ww + 1, 2, K('#9a9aae'));
  }
}
function vSign(x, y, h, txt, col, r) {
  R(x - 1, y - 1, 11, h + 2, K('#1c1424')); R(x, y, 9, h, col); R(x, y, 9, 1, '#ffffff'); R(x, y + h - 1, 9, 1, '#ffffff');
  T(txt, x + 1, y + 2, r() < .5 ? '#ffffff' : '#1c1424', 8, true, true); neons.push([x, y, 9, h, col]);
}
function rooftop(x, y, w, pal, r) {
  const k = r();
  if (k < .3) { R(x + 4, y - 8, 10, 8, K('#6a6a80')); R(x + 3, y - 9, 12, 2, K('#8a8aa0')); R(x + 6, y - 3, 1, 3, K('#3a3a50')); }
  else if (k < .6) { const ax = x + w / 2 | 0; R(ax, y - 18, 1, 18, K('#3a3450')); R(ax - 3, y - 14, 7, 1, K('#3a3450')); R(ax - 2, y - 9, 5, 1, K('#3a3450')); blink.push([ax, y - 19]); }
  else if (k < .8) { R(x + 3, y - 5, w - 6, 4, K('#7a7a90')); R(x + 5, y - 8, 6, 3, K('#9a9ab0')); }
  else { const bw = Math.min(w - 4, 30); R(x + 2, y - 14, bw, 11, K('#2a2438')); R(x + 3, y - 13, bw - 2, 9, NEON[r() * 6 | 0]); T(VTXT[r() * VTXT.length | 0], x + 4, y - 14, '#ffffff', 8, true, false); R(x + 4, y - 3, 1, 3, K('#3a3450')); R(x + bw - 2, y - 3, 1, 3, K('#3a3450')); neons.push([x + 3, y - 13, bw - 2, 9, '#ffa13a']); }
}
function building(x, top, w, bottom, pal, r) {
  const h = bottom - top;
  R(x, top, w, h, K(pal.m)); R(x, top, 2, h, K(pal.l)); R(x + w - 2, top, 2, h, K(pal.d)); R(x, top, w, 3, K(pal.l)); R(x, top + 3, w, 1, K(pal.d));
  if (LT.warm > .3 && LT.dark < .75) { R(x + w - 1, top, 1, h, '#ffb27a'); R(x, top, w, 1, '#ffc896'); }
  for (let yy = top + 8; yy < bottom; yy += 9) if (r() < .5) R(x + 2, yy + 7, w - 4, 1, K(pal.d));
  windowsGrid(x + 2, top + 5, w - 4, h - 6, pal, r);
  rooftop(x, top, w, pal, r);
  if (r() < .45) { const hh = 28 + r() * 30 | 0; vSign(x + w - 5, top + 14 + r() * 10 | 0, hh, VTXT[r() * VTXT.length | 0], NEON[r() * 6 | 0], r); }
}
function farSkyline(r) {
  const tone = (day, warm, night) => mixHex(mixHex(day, warm, LT.warm), night, LT.dark);
  const A = tone('#98a4bc', '#8a739f', '#1b1840'), rim = tone('#b6c0d4', '#b196b6', '#2e2a60'), dk = tone('#7c88a2', '#6e5c88', '#13112f');
  let x = -6; while (x < W) { const w = 14 + r() * 26 | 0, h = 50 + r() * 80 | 0, top = 190 - h;
    R(x, top, w, h, A); R(x, top, w, 2, rim); R(x + w - 2, top, 2, h, dk);
    if (h > 100) { R(x + 3, top - 8, w - 6, 8, A); R(x + 3, top - 8, w - 6, 1, rim); const ax = x + w / 2 | 0; R(ax, top - 20, 1, 12, A); blink.push([ax, top - 21]); }
    for (let yy = top + 5; yy < 186; yy += 5) for (let xx = x + 3; xx < x + w - 3; xx += 4) if (r() < .12 + .38 * LT.dark) R(xx, yy, 1, 2, '#ffd8a0');
    x += w - 2; }
}
function midSkyline(r) { let x = -10; while (x < W + 10) { const w = 30 + r() * 28 | 0, h = 64 + r() * 72 | 0, pal = PALS[(r() * PALS.length) | 0]; building(x, 186 - h, w, 188, pal, r); x += w - 1; } }

/* ---------- viaduct and train ---------- */
function viaduct(r) {
  const brick = K('#8a4a44'), brickD = K('#4a2a34');
  R(0, 176, W, 52, brick);
  for (let y = 181; y < 228; y += 4) { R(0, y, W, 1, brickD); for (let x = ((y / 4) | 0) % 2 * 6; x < W; x += 12) R(x, y, 1, 4, brickD); }
  R(0, 176, W, 5, K('#a85e50')); R(0, 176, W, 1, K('#e0907a')); R(0, 181, W, 4, K('#3a2230'));
  for (let x = 4; x < W; x += 62) { R(x, 142, 2, 34, K('#2a2238')); R(x - 6, 142, 14, 1, K('#2a2238')); }
  wire(0, 143, W, 143, 1, K('#2a2238'));
  const shopTxt = ['串焼き','ラーメン','酒','立ち飲み','うどん','焼鳥'];
  for (let i = 0; i < 12; i++) { const x0 = 10 + i * 42, cx = x0 + 15;
    for (let y = 186; y < 228; y++) { const half = y < 201 ? Math.sqrt(Math.max(0, 225 - (201 - y) * (201 - y))) : 15; R(cx - half, y, half * 2, 1, K('#1c1424')); }
    R(x0 + 3, 208, 24, 20, K('#3a2230')); R(x0 + 3, 208, 24, 2, K('#5a3040')); R(x0 + 4, 216, 22, 3, K('#8a5a3a'));
    if (r() < .7) { R(x0 + 7, 200, 5, 7, '#ff4a3a'); R(x0 + 8, 201, 3, 1, '#ffc07a'); }
    const ncol = NEON[r() * 6 | 0]; R(x0 + 12, 198, 15, 8, K('#2a1a2a')); T(shopTxt[i % shopTxt.length], x0 + 13, 197, ncol, 8, true, false); neons.push([x0 + 12, 198, 15, 8, ncol]);
    R(x0 + 4, 210, 6, 6, warmLit()); R(x0 + 19, 211, 6, 5, warmLit()); neons.push([x0 + 4, 210, 6, 6, '#ffb85e']);
    R(cx - 15, 201, 1, 27, K('#6a3a3a')); R(cx + 14, 201, 1, 27, K('#6a3a3a'));
  }
}
function trainSprite() {
  const cars = 6, cw = 62, [c] = mk(cars * cw, 26); g = c.getContext('2d'); const r = rng32(21), win = LT.dark > .5 ? '#ffe29a' : '#ffeab0';
  for (let i = 0; i < cars; i++) { const ox = i * cw + 1;
    R(ox, 2, cw - 2, 20, K('#d6dae6')); R(ox, 2, cw - 2, 2, K('#eef0f8')); R(ox, 2, cw - 2, 1, '#ffffff');
    R(ox, 15, cw - 2, 4, '#ff8a2a'); R(ox, 15, cw - 2, 1, '#ffb05a'); R(ox, 19, cw - 2, 3, K('#8a90a8'));
    for (let w = 0; w < 5; w++) { const wx = ox + 4 + w * 12; R(wx, 6, 9, 7, win); R(wx, 6, 9, 1, K('#f6d890'));
      for (let p = 0; p < 3; p++) if (r() < .45) R(wx + 1 + p * 3, 9 + (r() < .3 ? 0 : 1), 2, 4 - (r() < .3 ? 0 : 1), K('#3a3040')); }
    R(ox + cw / 2 - 3, 5, 1, 15, K('#9aa0b4')); R(ox + cw / 2 + 2, 5, 1, 15, K('#9aa0b4'));
    R(ox + 6, 22, 10, 4, K('#2a2a3a')); R(ox + cw - 18, 22, 10, 4, K('#2a2a3a'));
    if (i % 2 === 0) R(ox + cw / 2 - 6, 0, 12, 2, K('#3a3a50'));
  }
  R(0, 2, 2, 20, K('#c0c4d4')); R(cars * cw - 2, 2, 2, 20, K('#c0c4d4'));
  return c;
}

/* ---------- foreground ---------- */
function leftTower(r) {
  const x = -4, w = 92, top = 16, pal = {m: '#d8b394', l: '#f0d0b0', d: '#a8806c'};
  R(x, top, w, H - top, K(pal.m)); R(x, top, w, 4, K(pal.l)); R(x, top + 4, w, 2, K(pal.d)); R(x + w - 3, top, 3, H - top, K(pal.d)); R(x + w - 5, top, 2, H - top, K(pal.l));
  for (let y = top + 30; y < 190; y += 14) { R(x + 4, y, 56, 8, K('#33405e'));
    for (let c = 0; c < 14; c++) { const lit = r() < litP(); R(x + 5 + c * 4, y + 1, 3, 6, lit ? '#ffd27a' : (r() < .4 * LT.warm ? '#d08a78' : LT.dark < .3 && r() < .3 ? '#9ab0cc' : K('#46567e'))); if (lit && r() < .1) twink.push([x + 5 + c * 4, y + 1, 3, 6, r() * 9]); }
    R(x + 4, y + 8, 56, 2, K('#8a6a5c')); R(x + 4, y + 10, 56, 1, K('#6a4a44')); }
  for (let c = 0; c < 4; c++) R(x + 4 + c * 18, top + 6, 2, H - top, K('#c09a80'));
  R(x + 8, top - 12, 64, 12, K('#2a2438')); R(x + 9, top - 11, 62, 10, '#ff9a2a'); T('ゲーム・フィギュア', x + 11, top - 12, '#2a1428', 9, true, false); neons.push([x + 9, top - 11, 62, 10, '#ffa13a']);
  R(x + 20, top - 26, 1, 14, K('#3a3450')); blink.push([x + 20, top - 27]);
  R(63, 40, 18, 102, K('#241830')); R(64, 41, 16, 100, '#ff7a1a'); R(66, 43, 12, 96, K('#2a1428')); T('電気街', 67, 46, '#ffd04a', 11, true, true); T('免税', 67, 90, '#ffffff', 11, true, true); T('24H', 66, 118, '#6aff9a', 8, true, false);
  neons.push([64, 41, 16, 100, '#ff8a2a']);
  R(36, 50, 22, 60, K('#241830')); R(37, 51, 20, 58, '#2a8a9a'); T('ドン', 39, 53, '#ffffff', 10, true, true); T('安売', 39, 78, '#ffe14a', 10, true, true); neons.push([37, 51, 20, 58, '#4af0ff']);
  R(x, 190, w, 50, K('#4a3a4a')); R(x, 190, w, 3, K('#8a6a5c'));
  [['BOOKS','#ffd84a','#2a1428',0],['カラオケ','#ff4a6a','#ffffff',14],['ゲーム','#ffffff','#2a1428',28]].forEach(([t, bg, fg, dy]) => { R(2, 196 + dy, 50, 12, K('#241830')); R(3, 197 + dy, 48, 10, bg); T(t, 5, 196 + dy, fg, 9, true, false); neons.push([3, 197 + dy, 48, 10, bg]); });
  R(56, 196, 30, 40, K('#241830')); R(57, 197, 28, 38, warmLit()); R(57, 197, 28, 3, '#ff6ad5'); for (let k = 0; k < 4; k++) R(60 + k * 6, 210 + (k % 2) * 8, 4, 10, K('#ff8a5a')); neons.push([57, 197, 28, 38, '#ffb85e']);
  R(x, 232, w, 8, K('#3a2c3a'));
}
function rightTower(r) {
  const x = 368, w = 116, top = 44;
  R(x, top, w, H - top, K('#c4482e')); R(x, top, 3, H - top, K('#ee7a58')); R(x + w - 4, top, 4, H - top, K('#7a2a2a'));
  for (let y = top + 26; y < 190; y += 12) for (let xx = x + 4; xx < x + w - 6; xx += 14) { R(xx, y, 13, 11, K('#b43a2a')); R(xx, y, 13, 1, K('#e0674a')); R(xx, y, 1, 11, K('#e0674a')); R(xx + 12, y, 1, 11, K('#7a2a2a')); R(xx, y + 10, 13, 1, K('#7a2a2a'));
    if (r() < .1 + .3 * LT.dark) R(xx + 3, y + 3, 7, 5, '#ffd27a'); }
  R(x, top, w, 26, K('#e85a28')); R(x, top, w, 2, K('#ffb07a')); R(x, top + 24, w, 2, K('#7a2a2a'));
  T('ゲームタワー', x + 8, top + 4, '#ffffff', 14, true, false, K('#7a2a1a')); neons.push([x + 4, top + 3, w - 8, 16, '#ffe14a']);
  for (let i = 0; i < 19; i++) bulbRow.push([x + 6 + i * 5.8, top + 22]);
  R(x + 12, top - 6, 18, 6, K('#8a8aa0')); R(x + 40, top - 12, 2, 12, K('#3a3450')); R(x + 34, top - 9, 14, 1, K('#3a3450')); blink.push([x + 41, top - 13]);
  R(x + 70, top - 8, 26, 8, K('#7a7a90')); R(x + 72, top - 11, 8, 3, K('#9a9ab0'));
  R(x + 10, top + 34, 66, 52, K('#1a1424')); R(x + 11, top + 35, 64, 50, '#12204a');
  R(x + 84, top + 34, 24, 70, K('#1c1424')); R(x + 85, top + 35, 22, 68, K('#f4f0e8')); T('秋葉原', x + 90, top + 38, '#c4301e', 14, true, true); neons.push([x + 85, top + 35, 22, 68, '#ffe8c0']);
  R(x, 190, w, 50, K('#4a2a3a')); R(x, 190, w, 4, K('#ffb070')); R(x, 194, w, 2, K('#7a2a2a'));
  R(x + 4, 198, 52, 12, K('#241830')); R(x + 5, 199, 50, 10, '#ff6ad5'); T('カラオケ', x + 8, 198, '#ffffff', 10, true, false); neons.push([x + 5, 199, 50, 10, '#ff6ad5']);
  R(x + 62, 198, 46, 12, K('#241830')); R(x + 63, 199, 44, 10, '#4af0ff'); T('PRIZE', x + 70, 199, '#12204a', 9, true, false); neons.push([x + 63, 199, 44, 10, '#4af0ff']);
  for (let k = 0; k < 5; k++) { R(x + 6 + k * 20, 214, 16, 22, K('#241830')); R(x + 7 + k * 20, 215, 14, 20, k % 2 ? '#a46aff' : '#ff6ab5'); R(x + 10 + k * 20, 220, 8, 10, K('#ffd2f0')); neons.push([x + 7 + k * 20, 215, 14, 20, k % 2 ? '#a46aff' : '#ff6ab5']); }
  R(x, 236, w, 4, K('#3a2c3a'));
}
function street() {
  R(0, 228, W, 8, K('#6e5a6e')); R(0, 228, W, 1, K('#9a849a')); for (let x = 0; x < W; x += 12) R(x, 230, 1, 6, K('#5a465a')); R(0, 235, W, 1, K('#3a2c3a'));
  const a = hexRGB(K('#463e56')), b = hexRGB(K('#3a3448')), img = g.createImageData(W, H - 236), px = img.data;
  for (let y = 236; y < H; y++) for (let x = 0; x < W; x++) { const c = ((x * 7 + y * 13) % 23 === 0) ? a : b, o = ((y - 236) * W + x) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; }
  g.putImageData(img, 0, 236);
  R(0, 236, W, 1, K('#2a2438'));
  for (let x = 4; x < W; x += 26) R(x, 253, 14, 1, K('#c9c0a8'));
  for (let x = 172; x < 252; x += 10) R(x, 240, 6, 28, K('#e8e0d0'));
  [[96, 214, '#e8483a'], [106, 214, '#3a78d8'], [116, 214, '#f4f0e8']].forEach(([vx, vy, c]) => { R(vx, vy, 9, 16, K('#2a2438')); R(vx + 1, vy + 1, 7, 10, c); R(vx + 1, vy + 12, 7, 2, K('#1a1424')); R(vx + 2, vy + 13, 3, 1, '#ffe14a'); neons.push([vx + 1, vy + 1, 7, 10, c]); });
}
function pole(x) {
  R(x, 98, 3, 138, K('#2a1c2e')); R(x - 10, 104, 23, 2, K('#2a1c2e')); R(x - 7, 110, 17, 2, K('#2a1c2e')); R(x + 3, 122, 8, 13, K('#4a4a5a')); R(x + 3, 122, 8, 1, K('#7a7a8a'));
  [[-10, 103], [-6, 103], [11, 103], [-7, 109], [8, 109]].forEach(([dx, dy]) => R(x + dx, dy, 2, 2, K('#9a8aa8')));
  return [[x - 10, 104], [x - 6, 104], [x + 11, 104], [x - 7, 110], [x + 8, 110]];
}
function tree(r) {
  const col = K('#241828');
  function br(x, y, a, len, d) { if (d === 0 || len < 2) return; const x2 = x + Math.cos(a) * len, y2 = y - Math.sin(a) * len; line(x, y, x2, y2, col, d >= 5 ? 3 : d >= 3 ? 2 : 1);
    const sp = .35 + r() * .35; br(x2, y2, a + sp, len * (.72 + r() * .1), d - 1); br(x2, y2, a - sp, len * (.72 + r() * .1), d - 1); if (d > 3 && r() < .5) br(x2, y2, a + (r() - .5) * .3, len * .6, d - 2); }
  br(350, 236, Math.PI / 2, 26, 7);
}
function glowPass() {
  const rad = LT.dark > .5 ? 9 : 6, [gc, gx] = mk(), img = gx.createImageData(W, H), px = img.data;
  neons.forEach(([x, y, w, h, col]) => { const c = hexRGB(col);
    for (let yy = Math.max(0, y - rad); yy < Math.min(H, y + h + rad); yy++) for (let xx = Math.max(0, x - rad); xx < Math.min(W, x + w + rad); xx++) {
      const dx = xx < x ? x - xx : xx >= x + w ? xx - (x + w - 1) : 0, dy = yy < y ? y - yy : yy >= y + h ? yy - (y + h - 1) : 0, d = Math.hypot(dx, dy);
      if (d > 0 && d < rad && dith(xx, yy, (1 - d / rad) * .8)) { const o = (yy * W + xx) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; } } });
  gx.putImageData(img, 0, 0);
  g.globalAlpha = .12 + .45 * LT.dark; g.drawImage(gc, 0, 0); g.globalAlpha = 1;
}

function build(lt) {
  LT = lt; twink = []; blink = []; neons = []; bulbRow = [];
  const sky = skyLayer(), clouds = cloudLayer(), bk = mk(), fr = mk();
  g = bk[1]; const r = rng32(3); farSkyline(r); midSkyline(r); viaduct(r);
  const train = trainSprite();
  g = fr[1]; const r2 = rng32(9); leftTower(r2); rightTower(r2); street(); tree(r2);
  const p1 = pole(118), p2 = pole(318), col = K('#241a2c');
  p1.forEach(([x, y], i) => wire(x, y, p2[i][0], p2[i][1], 5 + i, col));
  wire(p1[0][0], p1[0][1], 84, 112, 4, col); wire(p1[1][0], p1[1][1], 84, 120, 5, col); wire(p2[2][0], p2[2][1], 368, 112, 4, col); wire(p2[4][0], p2[4][1], 368, 124, 5, col);
  glowPass();
  return {lt, sky, clouds, back: bk[0], front: fr[0], train, twink, blink, bulbs: bulbRow};
}

/* ---------- animation ---------- */
const HOT = [
  {x: 368, y: 44, w: 112, h: 196, name: 'Game Tower', q: 'akihabara'},
  {x: 0, y: 18, w: 88, h: 222, name: 'Electric Town', q: 'akihabara'},
  {x: 94, y: 188, w: 270, h: 40, name: 'Under the tracks', type: 'food'},
  {x: 0, y: 140, w: 480, h: 40, name: 'Chuo-Sobu Line', q: 'suica'}
];
const people = [{x: 30, v: .012, c: '#3a5a8a'}, {x: 140, v: -.01, c: '#8a3a4a'}, {x: 260, v: .015, c: '#3a3a3a'}, {x: 400, v: -.013, c: '#5a7a4a'}, {x: 210, v: .009, c: '#a07a3a'}];
const cars = [{x: 480, v: -.055, y: 244, c: '#e8e0d0', w: 30}, {x: -60, v: .04, y: 258, c: '#3a5a9a', w: 24}];
let S = null, main = null, raf = 0, last = 0, hov = null, override = null;

function frame(t, step) {
  const lt = lighting(override ?? tokyoHour());
  if (!S || S.lt.key !== lt.key) { const t0 = performance.now(); S = build(lt); window.Scene.buildMs = Math.round(performance.now() - t0); }
  LT = S.lt; g = main; const night = LT.dark > .5;
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.004) % W), 0);
  if (LT.dark < .85) for (let i = 0; i < 4; i++) { const bx = ((t * 0.03 + i * 130) % (W + 40)) - 20, by = 48 + i * 18 + Math.sin(t / 400 + i) * 3, f = ((t / 150 + i) | 0) % 2;
    g.fillStyle = night ? '#8a86b0' : '#2a1c2e'; g.fillRect(bx | 0, by | 0, 3, 1); g.fillRect((bx | 0) - 1, (by | 0) + (f ? -1 : 1), 1, 1); g.fillRect((bx | 0) + 3, (by | 0) + (f ? -1 : 1), 1, 1); }
  main.drawImage(S.back, 0, 0);
  S.blink.forEach(([x, y], i) => { if (((t / 700 + i) | 0) % 2) R(x, y, 2, 2, '#ff3b3b'); });
  const tl = S.train.width; main.drawImage(S.train, Math.round(((t * 0.045) % (W + tl + 260)) - tl), 151);
  main.drawImage(S.front, 0, 0);
  S.twink.forEach(([x, y, w, h, ph]) => { if (((t / 900 + ph) | 0) % 3 === 0) R(x, y, w, h, night ? '#1c2040' : '#3a4264'); });
  S.bulbs.forEach(([x, y], i) => { const on = ((i + (t / 180 | 0)) % 3) === 0; R(x, y, 3, 3, on ? '#fff6b8' : '#ffb040'); });
  const sx = 378, sy = 79, sw = 64, sh = 50, ph = t / 1000;          // the big screen
  R(sx, sy, sw, sh, '#12204a');
  for (let i = -8; i < sw + sh; i += 8) for (let k = 0; k < sh; k += 2) { const xx = i + k - ((ph * 14) % 8 | 0); if (xx >= 0 && xx < sw) R(sx + xx, sy + k, 3, 1, '#1e3a7a'); }
  R(sx, sy + sh - 8, sw, 8, '#3a2a6a'); for (let i = 0; i < sw; i += 4) R(sx + i, sy + sh - 8, 2, 2, '#5a4a9a');
  const hx = sx + 8 + ((ph * 18) % (sw - 20)), hy = sy + sh - 20 - Math.abs(Math.sin(ph * 6)) * 14 | 0;
  R(hx, hy, 8, 8, '#4af0ff'); R(hx + 1, hy + 1, 2, 2, '#12204a'); R(hx + 5, hy + 1, 2, 2, '#12204a'); R(hx + 2, hy + 5, 4, 1, '#12204a'); R(hx - 1, hy + 8, 3, 3, '#ffe14a'); R(hx + 6, hy + 8, 3, 3, '#ffe14a');
  const cx = sx + sw - 8 - ((ph * 10) % (sw - 12)); R(cx | 0, sy + 8, 6, 6, '#ff4a8a'); R((cx | 0) + 2, sy + 10, 2, 2, '#ffe14a');
  g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); T('ゲーム', sx + ((sw * 2 - (ph * 30) % (sw * 2 + 30)) - 30 | 0), sy + 4, '#ffffff', 9, true); g.restore();
  people.forEach((p, i) => { if (step) { p.x += p.v * 16; if (p.x > W + 8) p.x = -8; if (p.x < -8) p.x = W + 8; }
    const bob = ((t / 140 + i) | 0) % 2, x = p.x | 0, y = 222;
    R(x, y + 3, 3, 6, K(p.c)); R(x, y, 3, 3, K('#e8b898')); R(x, y + 9, 1, 2 + bob, K('#2a2438')); R(x + 2, y + 9, 1, 2 + (1 - bob), K('#2a2438')); });
  cars.forEach(c => { if (step) { c.x += c.v * 16; if (c.x < -70) c.x = W + 40; if (c.x > W + 70) c.x = -40; } const x = c.x | 0, y = c.y;
    R(x, y, c.w, 10, K(c.c)); R(x + 4, y - 6, c.w - 10, 7, K(c.c)); R(x + 6, y - 5, c.w - 14, 5, K('#2a3a58')); R(x + 3, y + 9, 6, 3, K('#1a1420')); R(x + c.w - 9, y + 9, 6, 3, K('#1a1420'));
    R(c.v < 0 ? x : x + c.w - 2, y + 3, 2, 3, '#fff6c0'); R(c.v < 0 ? x + c.w - 2 : x, y + 3, 2, 3, '#ff3a3a');
    if (night) { g.globalAlpha = .35; R(c.v < 0 ? x - 8 : x + c.w, y + 3, 8, 3, '#fff6c0'); g.globalAlpha = 1; } });
  if (hov) { g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.setLineDash([3, 2]); g.strokeRect(hov.x + .5, hov.y + .5, hov.w - 1, hov.h - 1); g.setLineDash([]);
    const gp = glyphs(hov.name, 9, true, false), lx = Math.min(Math.max(hov.x, 2), W - gp.w - 8), ly = Math.max(hov.y - 13, 2); R(lx, ly, gp.w + 6, 12, '#000000'); T(hov.name, lx + 3, ly + 1, '#ffffff', 9, true, false); }
  return lt;
}

function mount(canvas, {onSpot, onPhase} = {}) {
  stop(); main = canvas.getContext('2d'); main.imageSmoothingEnabled = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pt = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  const hit = ([x, y]) => HOT.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
  canvas.onpointermove = e => { if (e.pointerType === 'mouse') { hov = hit(pt(e)); canvas.style.cursor = hov ? 'pointer' : 'default'; } };
  canvas.onpointerleave = () => { hov = null; };
  canvas.onclick = e => { const h = hit(pt(e)); if (h && onSpot) onSpot(h); };
  let lastName = '';
  const tick = t => {
    if (!canvas.isConnected) return stop();
    if (!document.hidden) { const lt = frame(t, true); if (lt.name + lt.key !== lastName) { lastName = lt.name + lt.key; onPhase && onPhase(lt); } }
    raf = requestAnimationFrame(tick);
  };
  if (still) { const lt = frame(0, false); onPhase && onPhase(lt); } else raf = requestAnimationFrame(tick);
}
function stop() { cancelAnimationFrame(raf); raf = 0; }

window.Scene = {mount, stop, lighting, tokyoHour, setHour: h => { override = h; S = null; }, W, H};
})();
