/* Chureito Pagoda (Arakurayama Sengen Park, Fujiyoshida): the five-story pagoda, built 1963 as a peace memorial,
   seen from the observation deck above ~398 steps, with Fujiyoshida in the valley and Mt. Fuji behind. Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, line, mk, rng32, mixHex, hexRGB, clamp, dith, vnoise, tone} = C;
let ssn = 'winter';
/* ---------- Fuji, ranges, town ---------- */
const FX = 318, FTOP = 40, FBASE = 182, FHALF = 230;
const fujiY = x => { const d = Math.abs(x - FX); if (d > FHALF) return 999; const t = clamp((d - 6) / (FHALF - 6)); return FTOP + (FBASE - FTOP) * Math.pow(t, .62) + Math.sin(x * .21) * 1.2 * t; };
function fuji() {
  const glow = C.LT.warm * (C.LT.sunUp || C.LT.h < 7.5 ? 1 : .4) * (1 - C.LT.dark * .6);          // beni-Fuji: snow blushes pink low in the sun
  const litLeft = C.LT.sunUp ? C.LT.east : true;
  const rockLit = K(tone('#6c7298', '#7a6488', '#6c7298')), rockSh = K(tone('#4a5074', '#4e4266', '#4a5074'));
  let snowLit = mixHex('#f8f9fc', '#ffb6a2', glow * .75), snowSh = mixHex('#c4cce2', '#d49ab0', glow * .6);
  snowLit = mixHex(snowLit, '#8a94c4', C.LT.dark * .85); snowSh = mixHex(snowSh, '#4e5688', C.LT.dark * .85);
  const haze = C.LT.sky[6];
  for (let x = 0; x < W; x++) { const top = Math.round(fujiY(x)); if (top > H) continue;
    const d = Math.abs(x - FX), lit = (x < FX) === litLeft || d < 3, gully = d > 8 && vnoise(x, 9, 1.6) > .72;
    const snowLine = FTOP + 44 + 6 * Math.sin(x * .13) + 4 * Math.sin(x * .41) + (d < FHALF * .6 ? Math.max(0, (vnoise(x, 3, 2.2) - .42) * 46) : 0);
    for (let y = top; y < FBASE + 6; y++) {
      const isSnow = y < snowLine - 2 || (y < snowLine + 2 && dith(x, y, (snowLine + 2 - y) / 4));
      let c = isSnow ? (lit ? snowLit : snowSh) : (lit ? rockLit : rockSh);
      if (!isSnow && gully) c = mixHex(c, '#000000', .18);
      if (isSnow && gully && !lit) c = mixHex(c, '#8a92b8', .25);
      const hz = clamp((y - (FBASE - 56)) / 60); if (hz > 0 && dith(x, y, hz)) c = mixHex(c, haze, .55);
      R(x, y, 1, 1, c); } }
}
function ranges(r) {
  const far = tone('#8c9ab8', '#9a7a98', '#1d1c3e'), near = tone('#5e7090', '#6a5274', '#151431');
  for (let x = 0; x < W; x++) { const y1 = 162 + 9 * Math.sin(x * .018 + .5) + 4 * Math.sin(x * .07); R(x, y1, 1, H - y1, far); }
  for (let x = 0; x < W; x++) { const y2 = 176 + 7 * Math.sin(x * .025 + 2) + 3 * Math.sin(x * .11 + 1); R(x, y2, 1, H - y2, near);
    if (r() < .5) R(x, y2, 1, 1, mixHex(near, '#000000', .15)); }
}
const hillY = x => 146 + x * .3 + 6 * Math.sin(x * .05) + 3 * Math.sin(x * .17);
let twink = [], lamps = [];
function town(r) {
  const ground = K(tone('#5a6a5a', '#6a5a5a', '#5a6a5a')), road = K('#7a7a84');
  for (let x = 0; x < W; x++) { const top = 184 + 2 * Math.sin(x * .04); R(x, top, 1, H - top, ground); }
  const roofs = ['#4a5a7a', '#7a3a34', '#5a5a62', '#3e4a5e', '#6a6a72'], walls = ['#e8e2d4', '#d8d0c0', '#c8c4bc', '#b8b4ae'];
  const lit = .12 + .6 * C.LT.dark;
  const leaf = [K('#3e5240'), K('#4a5e46'), K('#34463a')];
  for (let row = 0; row < 15; row++) { const y = 186 + row * 5 + (r() * 2 | 0);
    for (let x = 150 + (r() * 8 | 0); x < W; x += 5 + (r() * 9 | 0)) {
      if (y > hillY(x) - 2) continue;
      if (vnoise(x, y, 18) < .38 || r() < .22) { R(x, y - 3, 3 + (r() * 3 | 0), 3, leaf[r() * 3 | 0]); continue; }      // trees and fields between lots
      const w = 3 + (r() * 5 | 0), tall = r() < .07, h = tall ? 8 : 3, wall = K(mixHex(walls[r() * 4 | 0], '#8a8a8a', .25));
      R(x, y - h, w, h, wall); R(x - 1, y - h - 1, w + 2, 2, K(roofs[r() * 5 | 0]));
      if (tall) for (let k = 0; k < 3; k++) { const on = r() < lit; R(x + 1, y - 6 + k * 2, w - 2, 1, on ? '#ffd27a' : K('#6a7088')); if (on && r() < .2) twink.push([x + 1, y - 6 + k * 2, w - 2, 1, r() * 9]); }
      else if (r() < lit) { R(x + 1, y - 2, 1, 1, '#ffcf70'); }
    } }
  for (let x = 140; x < W; x++) { const y = 230 - (x - 140) * .12 + 3 * Math.sin(x * .05); if (y < hillY(x) - 1) { R(x, y, 1, 1, road); if (x % 14 === 0) lamps.push([x, y - 1]); } }
  for (let x = 150; x < W; x++) { const y = 206 + Math.sin(x * .02) * 2; if (y < hillY(x) - 1) R(x, y, 1, 1, K('#3a3a44')); }   // Fujikyu line
}

/* ---------- hillside, trees, pagoda ---------- */
const PX = 142, PBASE = 202;
function hill(r) {
  const P = {winter: ['#2e3a2e', '#3a463a', '#4a4440', '#5a524a'], spring: ['#2e4a2e', '#3c5a34', '#4a6a3a', '#5a7444'], autumn: ['#3a3e2a', '#4a4a2e', '#5a4a30', '#6a5434']}[ssn];
  const img = C.g.getImageData(0, 0, W, H), px = img.data, cols = P.map(c => hexRGB(K(c)));
  for (let x = 0; x < W; x++) { const top = Math.round(hillY(x)); for (let y = Math.max(0, top); y < H; y++) {
    const n = vnoise(x, y, 7) * .65 + vnoise(x + 99, y, 2.5) * .35, k = clamp(Math.floor(n * 4 + (dith(x, y, .5) ? .35 : -.15)), 0, 3);
    const c = cols[k], o = (y * W + x) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; } }
  C.g.putImageData(img, 0, 0);
  for (let x = 0; x < W; x += 3) { const y = hillY(x); const b = 2 + (r() * 5 | 0); R(x, y - b, 3, b, K(P[1 + (r() * 2 | 0)])); }       // bumpy canopy edge
  // the 398 steps climbing to the pagoda
  for (let i = 0; i < 26; i++) { const sx = PX - 38 - i * 2.2, sy = PBASE + 6 + i * 2.6; R(sx, sy, 7, 1, K('#a8a49a')); R(sx, sy + 1, 7, 1, K('#6a665e')); }
  const tx0 = PX - 104, ty0 = PBASE + 52, ver = K('#d0402a'), verD = K('#8a2418'), blk = K('#2a2024');      // torii of Arakura Fuji Sengen Shrine
  R(tx0, ty0 - 16, 2, 16, ver); R(tx0 + 14, ty0 - 16, 2, 16, ver); R(tx0 + 2, ty0 - 16, 1, 16, verD);
  R(tx0 - 3, ty0 - 19, 22, 2, blk); R(tx0 - 4, ty0 - 20, 2, 1, blk); R(tx0 + 18, ty0 - 20, 2, 1, blk); R(tx0 - 1, ty0 - 13, 18, 2, ver);
}
function tree(x, y, size, r) {
  const trunk = K('#3a2c28');
  if (ssn === 'winter') {
    function br(x1, y1, a, len, d) { if (d === 0 || len < 1.5) return; const x2 = x1 + Math.cos(a) * len, y2 = y1 - Math.sin(a) * len; line(x1, y1, x2, y2, K('#4a3a36'), d >= 4 ? 2 : 1);
      if (d <= 2 && r() < .4) R(x2, y2 - 1, 1, 1, mixHex('#f4f6fb', '#7a84b4', C.LT.dark));
      br(x2, y2, a + .45 + r() * .2, len * .74, d - 1); br(x2, y2, a - .45 - r() * .2, len * .74, d - 1); }
    br(x, y, Math.PI / 2 + (r() - .5) * .2, size * .45, 5); return; }
  line(x, y, x, y - size * .5, trunk, 2);
  const PAL = ssn === 'spring' ? ['#f8d4e0', '#f2b4c8', '#e48aa8', '#fbe6ee'] : ['#e85a2c', '#d23c24', '#f08a3a', '#b02a20'];
  for (let i = 0; i < size * 3; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * size * .55, bx = x + Math.cos(a) * d * 1.3, by = y - size * .62 + Math.sin(a) * d * .8;
    R(bx, by, 2, 2, K(PAL[(by < y - size * .7 ? 3 : i % 3)])); }
}
function evergreen(x, y, h) { const c = K('#24382c'), c2 = K('#2e4834'); for (let k = 0; k < h; k++) { const w = Math.max(1, (k / h) * h * .5 | 0); R(x - w, y - h + k, w * 2 + 1, 1, k % 3 ? c : c2); }
  if (ssn === 'winter') for (let k = 2; k < h; k += 3) R(x - (k / h) * h * .5 + 1, y - h + k, 2, 1, mixHex('#eef2fa', '#6a74a4', C.LT.dark)); }
function pagoda() {
  const red = K('#c8442e'), redD = K('#8e2a22'), white = K('#e8dcc8'), roof = K('#352a2e'), roofL = K('#5a4a4e'), gold = K('#c8a04a');
  const rim = C.LT.warm > .3 && C.LT.dark < .75 ? '#ffb27a' : null, rimLeft = C.LT.sunUp ? C.LT.east : false;
  const stone = K('#9a958a'), stoneL = K('#c8c2b4'), stoneD = K('#6a665e'), snow = mixHex('#f6f8fc', '#7e88b8', C.LT.dark), snow2 = mixHex('#dfe4f0', '#646ea0', C.LT.dark);
  R(PX - 34, PBASE, 68, 5, stone); R(PX - 34, PBASE, 68, 1, stoneL); R(PX - 38, PBASE + 5, 76, 4, stoneD); R(PX - 38, PBASE + 5, 76, 1, stone);
  let y = PBASE;
  for (let i = 0; i < 5; i++) {
    const bw = 34 - i * 4, bh = i === 0 ? 17 : 13, rw = 72 - i * 8, rh = 7;
    y -= bh;
    R(PX - bw / 2, y, bw, bh, red); R(PX - bw / 2, y, 3, bh, redD); R(PX + bw / 2 - 2, y, 2, bh, mixHex(red, '#000000', .15));
    for (let p = PX - bw / 2 + 5; p < PX + bw / 2 - 3; p += 6) R(p, y + 2, 1, bh - 2, redD);                        // pillars
    R(PX - 3, y + 4, 6, bh - 4, K('#2a1a1a')); R(PX - 3, y + 4, 6, 1, K('#4a2a24'));                                       // doorway
    if (C.LT.dark > .6) { R(PX - 2, y + 6, 4, bh - 7, '#ffcf70'); R(PX - bw / 2 + 4, y + 5, 2, 2, '#ffb85e'); R(PX + bw / 2 - 6, y + 5, 2, 2, '#ffb85e'); }
    if (rim) R(rimLeft ? PX - bw / 2 : PX + bw / 2 - 1, y, 1, bh, rim);
    R(PX - bw / 2 - 2, y, bw + 4, 2, white); R(PX - bw / 2 - 2, y + 1, bw + 4, 1, K('#b0a490'));                             // balcony rail
    for (let k = 0; k < rh; k++) { const f = k / (rh - 1), w = Math.round(rw * (.42 + .58 * f)); R(PX - w / 2, y - rh + k, w, 1, k === 0 ? roofL : k === rh - 1 ? K('#1e181c') : roof); }
    for (let s = 0; s < 3; s++) { R(PX - rw / 2 - 1 - s, y - 2 - s, 1, 1, roof); R(PX + rw / 2 + s, y - 2 - s, 1, 1, roof); }    // upturned eaves
    R(PX - rw / 2 - 4, y - 5, 1, 1, roofL); R(PX + rw / 2 + 3, y - 5, 1, 1, roofL);
    R(PX - rw / 2 + 2, y - 1, rw - 4, 1, K('#120e12'));                                                                   // shadow under the eaves
    if (ssn === 'winter') { const sw = Math.round(rw * .5); R(PX - sw / 2, y - rh, sw, 1, snow); R(PX - rw * .38, y - rh + 1, rw * .76, 1, snow); R(PX - rw * .44, y - rh + 2, rw * .88, 1, snow2); }
    y -= rh;
  }
  R(PX - 2, y - 4, 4, 4, roof); R(PX - 1, y - 30, 2, 26, gold);
  for (let k = 0; k < 9; k++) R(PX - 4 + (k > 6 ? 1 : 0), y - 8 - k * 2.4, 8 - (k > 6 ? 2 : 0), 1, gold);
  R(PX - 2, y - 34, 4, 4, K('#e8c86a')); R(PX - 1, y - 36, 2, 2, K('#fff0b0'));
}
function frameBranch(r) {
  // a branch hanging into the top-left corner, like the classic photo
  const col = K('#3a2c2a');
  const pts = [[-4, 34], [40, 26], [78, 30], [110, 22], [138, 26]]; for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, i < 3 ? 3 : 2);
  for (let i = 0; i < 8; i++) { const [x0, y0] = pts[1 + (i % 3)]; line(x0, y0, x0 + 6 + r() * 16, y0 + 6 + r() * 14, col, 1); }
  if (ssn === 'winter') { pts.forEach(([x, y]) => R(x - 2, y - 2, 6, 1, mixHex('#f4f6fb', '#7a84b4', C.LT.dark))); return; }
  const PAL = ssn === 'spring' ? ['#f8d4e0', '#f2b4c8', '#e48aa8'] : ['#e85a2c', '#d23c24', '#f08a3a'];
  for (let i = 0; i < 260; i++) { const t = r(), x = -4 + t * 150, y = 30 - t * 6 + (r() - .3) * 26; if (y < 0) continue; R(x, y, 2, 2, K(PAL[i % 3])); }
}


function build(lt, season) {
  ssn = season; twink = []; lamps = [];
  const sky = C.sky({sunFrom: 60, sunTo: 420, sunLow: 190, sunHigh: 140, moon: [70, 34], horizon: 208, stars: 140});
  const clouds = C.clouds([[70,30,110,4],[200,18,90,3],[420,40,130,4],[150,62,80,3]], 17), [bc, bx] = mk(), [fc, fx] = mk();
  C.g = bx; fuji(); ranges(rng32(4)); town(rng32(8));
  C.g = fx; const r = rng32(12); hill(r);
  for (let i = 0; i < 9; i++) { const x = 10 + i * 26 + r() * 10; evergreen(x, hillY(x) + 4, 10 + r() * 8 | 0); }
  [[PX - 58, 6, 28], [PX + 56, 10, 26], [PX - 82, 12, 22], [PX + 80, 22, 20], [PX - 112, 6, 18], [PX + 116, 30, 18], [40, 46, 26], [200, 60, 24]].forEach(([x, dy, s]) => tree(x, hillY(x) + dy, s, r));
  pagoda();
  for (let i = 0; i < 5; i++) { const x = PX - 70 + i * 34 + r() * 12, y = hillY(x) + 14 + r() * 10; tree(x, y, 22 + r() * 6, r); }
  frameBranch(r);
  return {sky, clouds, back: bc, front: fc, twink, lamps};
}
function frame(t, S, st, step) {
  const main = C.g, night = C.LT.dark > .5;
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.003) % W), 0); C.birds(t, 3, 70);
  main.drawImage(S.back, 0, 0);
  const tx = (t * 0.02) % (W + 200) - 60, ty = Math.sin(tx * .02) * 2; R(tx, 203 + ty, 26, 3, K('#e8e4dc')); R(tx, 205 + ty, 26, 1, K('#3a6ac8')); if (night) R(tx + 2, 204 + ty, 22, 1, '#ffe29a');
  S.twink.forEach(([x, y, w, h, ph]) => { if (((t / 900 + ph) | 0) % 3 === 0) R(x, y, w, h, K('#6a7088')); });
  if (C.LT.dark > .45) S.lamps.forEach(([x, y]) => R(x, y, 1, 1, '#ffe2a0'));
  main.drawImage(S.front, 0, 0);
  if (S.season === 'winter' && !night) return;
  st.parts.forEach(p => { if (step) { p.y += p.v; p.x += Math.sin(t / 700 + p.s) * .3 + (S.season === 'winter' ? 0 : .25); if (p.y > H) { p.y = -4; p.x = Math.random() * W; } if (p.x > W) p.x = 0; }
    if (S.season === 'winter' && p.s > 1.2) return;
    const c = S.season === 'spring' ? (p.s > 3 ? '#f8d4e0' : '#f2b4c8') : S.season === 'autumn' ? (p.s > 3 ? '#e85a2c' : '#f08a3a') : '#dfe4f4';
    R(p.x, p.y, S.season === 'winter' ? 1 : 2, 1, c); });
}
Scenes.register('fuji', {
  name: 'Chureito Pagoda', jp: '忠霊塔', place: 'Fujiyoshida', build, frame, seasons: ['winter', 'spring', 'autumn'],
  init: () => ({parts: Array.from({length: 46}, () => ({x: Math.random() * W, y: Math.random() * H, v: .2 + Math.random() * .4, s: Math.random() * 6}))}),
  hot: [{x: 104, y: 80, w: 78, h: 128, name: 'Chureito Pagoda', q: 'chureito'}, {x: 200, y: 36, w: 280, h: 140, name: 'Mt. Fuji', q: 'fuji'}, {x: 170, y: 180, w: 310, h: 60, name: 'Fujiyoshida', q: 'fujiyoshida'}]
});
})();
