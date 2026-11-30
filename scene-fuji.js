/* Chureito Pagoda (Arakurayama Sengen Park, Fujiyoshida), the classic view from the observation deck above the ~398 steps:
   the vermilion five-story pagoda (built 1963 as a peace memorial) big on the right, Mt. Fuji about 17 km away to the SSW,
   Fujiyoshida in the valley between, trees of the season in front. Looking SSW: the morning sun comes from the left and lights
   Fuji's face (pink at dawn, "beni-Fuji"); in the afternoon Fuji and the pagoda are backlit. Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, line, mk, rng32, mixHex, hexRGB, clamp, dith, vnoise, hash, tone} = C;
let ssn = 'winter';
const rgbC = new Map(), rgb = h => { let v = rgbC.get(h); if (!v) { v = hexRGB(h); rgbC.set(h, v); } return v; };

/* ---------- Mt. Fuji ---------- */
const FX = 168, FT = 58, FB = 182, FHW = 340;
const fujiTop = x => { const d = Math.abs(x - FX);
  if (d < 13) return FT + Math.round(vnoise(x, 1, 3) * 2);                                         // the crater rim: nearly flat, notched
  return FT + 2 + 122 * (1 - Math.pow(1 - Math.min(d - 13, FHW) / FHW, 1.9)) + Math.sin(x * .05) * 1.4 * Math.min(1, d / 90); };
function fuji(lt) {
  const morning = lt.sunUp ? lt.east : lt.h < 12, back = lt.sunUp && !lt.east;                       // after noon the sun is behind Fuji's right shoulder
  const beni = lt.warm * (morning ? 1 : .3) * (1 - lt.dark * .55);
  let snowL = mixHex(tone('#f7f9fd', '#ffe2c8', '#f7f9fd'), '#ffb4a4', beni * .8), snowS = mixHex(tone('#c6cfe4', '#cfb2c6', '#c6cfe4'), '#d49ab4', beni * .5);
  if (back) { snowL = mixHex(snowL, '#b8c4dc', .35); snowS = mixHex(snowS, '#8a96bc', .4); }
  snowL = mixHex(snowL, '#8e98c6', lt.dark * .86); snowS = mixHex(snowS, '#4c5486', lt.dark * .86);
  const rockL = K(tone('#6e6c84', '#7a6476', '#6e6c84')), rockS = K(tone('#4a4c68', '#4c4260', '#4a4c68'));
  const forL = K(tone('#3e5258', '#4a4a58', '#3e5258')), forS = K(tone('#2c3c48', '#34343e', '#2c3c48'));
  const haze = lt.sky[5], air = lt.sky[4];
  const pal = {}; const P = (a, b, f) => { const k = a + b + (f * 8 | 0); return pal[k] || (pal[k] = rgb(mixHex(a, b, (f * 8 | 0) / 8))); };
  C.paint(0, FT, W, FB + 8 - FT, (x, y) => {
    const top = fujiTop(x); if (y < top) return null;
    const e = (y - FT) / (FB - FT), ang = (x - FX) / (y - FT + 8), g = vnoise(ang * 26, 0, 1) * .6 + vnoise(ang * 80, 3, 1) * .4, g2 = vnoise(ang * 150, 5, 1);
    const lit = (x < FX) === morning;
    let s = .05 + .45 * clamp(.5 + (morning ? 1 : -1) * (x - FX) / 24) + (g - .5) * .35 + (back ? .2 : 0); s = clamp(s);
    const edge = .5 + .13 * (vnoise(ang * 26, 7, 1) - .5) * 2 + (g > .64 ? (g - .64) * 1.4 : 0) + (g2 > .85 ? .03 : 0);
    let c;
    if (e < .22 && g < .3 && g2 < .35 && e > .05) c = P(rockL, rockS, s);                             // wind-scoured rock on the steep upper faces
    else if (e < edge - .015 || (e < edge + .015 && dith(x, y, (edge + .015 - e) / .03))) c = P(snowL, snowS, s * .9);
    else if (e < .66) c = P(rockL, rockS, s);
    else c = P(forL, forS, clamp(s + (vnoise(x, y, 3) - .5) * .5));
    if (y === Math.round(top) && (lit || back)) c = rgb(back && !lit ? mixHex('#ffd9b0', haze, .3 + lt.dark * .6) : mixHex(snowL, '#ffffff', .4));   // bright skyline edge
    const hz = clamp(.1 + Math.pow(clamp((e - .3) / .7), 1.3) * .62);                                 // 17 km of air: haze thickens toward the foot
    if (dith(x, y, hz)) { const k = 'h' + c.join(); c = pal[k] || (pal[k] = rgb(mixHex(C.toHex(...c), hz > .45 ? haze : air, .5))); }
    return c; });
}
function hills() {
  // forested ridges to the left of Fuji (the Misaka range side) and the wooded foot of Fuji closing the valley
  const far = K(tone('#4a5a66', '#5a4e5e', '#4a5a66')), near = K(tone('#32443e', '#3e3a3e', '#2a3a36'));
  for (let x = 0; x < 120; x++) { const y = 150 + x * .22 + 6 * vnoise(x, 2, 14); R(x, y, 1, FB + 8 - y, mixHex(far, C.LT.sky[5], .25)); }
  for (let x = 0; x < 90; x++) { const y = 166 + x * .3 + 5 * vnoise(x, 5, 9); R(x, y, 1, 200 - y, near); if (hash(x, 1) < .4) R(x, y - 1, 1, 1, near); }
}

/* ---------- Fujiyoshida in the valley ---------- */
const VY = 180, rowY = k => VY + 56 * Math.pow(k / 20, 1.35);
let twink = [], lamps = [], cars = [], chimneys = [], bells = [];
function town(r) {
  const lt = C.LT, haze = lt.sky[5], fade = (c, f) => mixHex(c, haze, Math.pow(1 - f, 1.5) * (.6 - .35 * lt.dark));
  const ground = K(tone('#56604a', '#665a48', '#56604a')), field = K(tone('#7a7458', '#8a6e54', '#7a7458'));
  for (let y = VY - 2; y < 240; y++) { const f = clamp((y - VY) / 56); R(0, y, W, 1, fade(ground, f)); }
  const roofs = ['#4a5a78', '#7a3e36', '#5c5c66', '#3e4a5c', '#6e6e78', '#8a5a3a', '#2e3a4e', '#3e6a6a', '#9a4a3a', '#5a7a4a'], walls = ['#e6e0d2', '#d6cebe', '#c4c0b8', '#b8b2a8', '#e8dcc4', '#d8c8a8', '#c8d0d4', '#e0ccc0'];
  const lit = .1 + .62 * lt.dark;
  for (let k = 0; k <= 20; k++) { const y = rowY(k), f = k / 20, sc = .5 + f * 1.6;
    for (let x = -4 + (r() * 6 | 0); x < W; ) {
      const w = (3 + r() * 5) * sc | 0, n = vnoise(x, k * 7, 22);
      if (n < .3) { if (r() < .5) R(x, y - 2 * sc, w, 2 * sc, fade(field, f)); else for (let i = 0; i < w; i += 2) R(x + i, y - (2 + r() * 3) * sc, 2, (2 + r() * 3) * sc, fade(K(['#3a4a3c', '#46563e', '#34423a'][r() * 3 | 0]), f)); x += w + 1; continue; }
      const tall = r() < .05 + .04 * (1 - f), h = (tall ? 7 + r() * 9 : 2 + r() * 2) * sc, wall = fade(K(walls[r() * walls.length | 0]), f), roof = fade(K(roofs[r() * roofs.length | 0]), f);
      R(x, y - h, w, h, wall); R(x, y - h, 1, h, fade(K('#8a847a'), f));
      if (tall && r() < .25 && y < 222) chimneys.push([x + w * .5, y - h - 1, r() * 9]);                             // bathhouse and factory chimneys
      if (tall) { R(x - 1, y - h - 1, w + 2, 1 + sc * .6, roof);
        for (let yy = y - h + 2; yy < y - 1; yy += 2 * sc | 0 || 2) for (let xx = x + 1; xx < x + w - 1; xx += 2) { const on = r() < lit; R(xx, yy, 1, 1, on ? (r() < .7 ? '#ffd890' : '#e8f0ff') : fade(K('#6a7690'), f)); if (on && r() < .08) twink.push([xx, yy]); } }
      else { const rh = Math.max(1, 1.6 * sc | 0); R(x - 1, y - h - rh, w + 2, rh, roof); R(x - 1, y - h - rh, w + 2, 1, mixHex(roof, '#ffffff', .18));
        if (r() < lit * .7) { R(x + 1, y - h + 1, Math.max(1, sc | 0), Math.max(1, sc | 0), ['#ffcf78', '#ffcf78', '#ffe2a8', '#e8f0ff', '#ffb060'][r() * 5 | 0]); if (r() < .06) twink.push([x + 1, y - h + 1]); } }
      x += w + (r() < .3 ? 1 + (r() * 2 | 0) : 0); }
    if (k % 4 === 2) lamps.push(...Array.from({length: 10}, (_, i) => [((i * 53 + k * 31) % W), y - 1])); }
  // Kokudo 139 slanting through town, and the Fujikyu line
  cars = []; for (let y = VY; y < 238; y++) { const f = (y - VY) / 58, x = 40 + (y - VY) * 3.1; R(x, y, 2 + f * 3, 1, fade(K('#6a6a70'), f)); if (y % 3 === 0) cars.push([x, y]); }
  for (let x = 0; x < W; x++) { const y = 206 + x * .05 + Math.sin(x * .02) * 1.5; R(x, y, 1, 1, fade(K('#3a3a44'), .5)); }
}

/* ---------- foreground trees ---------- */
const PAL = {
  spring: ['#fbe6ee', '#f6c8d8', '#eaa0bc', '#c87896', '#8a5468'], autumn: ['#ffb04a', '#f0742c', '#d44a24', '#a8321e', '#6e2418']
};
function clump(x0, y0, rad, r, pal) {
  // a cloud of blossom or leaves: lit from the upper left, darker underneath, ragged edge
  const cols = pal.map(c => K(c));
  for (let y = y0 - rad; y < y0 + rad; y += 1) for (let x = x0 - rad * 1.3; x < x0 + rad * 1.3; x += 1) {
    const q = Math.hypot((x - x0) / 1.3, y - y0) / rad + (vnoise(x, y, 5) - .5) * .5; if (q > 1) continue;
    const l = clamp(((y - y0) / rad + (x - x0) / rad * .4) * .5 + .5 + (vnoise(x + 50, y, 3) - .5) * .5), k = Math.min(4, l * 4.6 | 0);
    R(x, y, 1, 1, cols[k]); if (k < 2 && hash(x * 2, y * 2) < .12) R(x, y, .5, .5, K(pal[0])); }
}
function bare(x, y, a, len, d, r, w) {
  if (d === 0 || len < 1.2) return; const x2 = x + Math.cos(a) * len, y2 = y - Math.sin(a) * len;
  line(x, y, x2, y2, K(d > 4 ? '#3a302c' : '#56484a'), Math.max(.5, Math.round(w * 2) / 2));
  if (d <= 2 && r() < .5) R(x2, y2 - .5, .5, .5, mixHex('#eef2fa', '#6a74a4', C.LT.dark));             // frost on the twig tips
  const n = d > 3 ? 2 : 2 + (r() < .4 ? 1 : 0);
  for (let i = 0; i < n; i++) bare(x2, y2, a + (i - (n - 1) / 2) * (.5 + r() * .3) + (r() - .5) * .2, len * (.7 + r() * .12), d - 1, r, w * .68);
}
function cedar(x, y, h) { const c = K('#22362c'), c2 = K('#2e4634'), hi = K('#3e5a40');
  for (let k = 0; k < h; k++) { const w = Math.max(1, (k / h) * h * .34 + (k % 4 === 0 ? 1 : 0) | 0); R(x - w, y - h + k, w * 2 + 1, 1, k % 4 ? c : c2); R(x - w, y - h + k, 1, 1, hi); }
  if (ssn === 'winter') for (let k = 3; k < h; k += 4) R(x - (k / h) * h * .34 + 1, y - h + k, 2, 1, mixHex('#eef2fa', '#6a74a4', C.LT.dark)); }
function trees(r, front) {
  if (!front) {                                                                     // the slope under the deck, falling toward the town
    for (let x = 0; x < W; x++) { const y = 226 + 10 * vnoise(x, 3, 30) - x * .02; R(x, y, 1, H - y, K(tone('#3a3e32', '#46402e', '#2e3430'))); }
    for (let i = 0; i < 26; i++) cedar(r() * W, 236 + r() * 12, 12 + r() * 12 | 0);
    return; }
  if (ssn === 'winter') {
    for (let i = 0; i < 7; i++) { const x = 6 + i * 44 + r() * 20; bare(x, 272, Math.PI / 2 + (r() - .5) * .3, 18 + r() * 10, 7, r, 4); }
    bare(-6, 120, .25, 36, 7, r, 4); bare(-4, 160, .45, 26, 6, r, 3);                                  // a branch reaching in from the left edge
    for (let x = 0; x < W; x += 2) { const y = 258 + 6 * vnoise(x, 9, 12); R(x, y, 2, H - y, K(tone('#5a4e40', '#6a5440', '#2a2830'))); if (hash(x, 2) < .3) R(x, y, 2, 1, mixHex('#e8ecf4', '#5a6494', C.LT.dark)); }
    return; }
  const pal = PAL[ssn];
  for (let i = 0; i < 12; i++) { const x = r() * 300, y = 236 + r() * 26; line(x, y + 30, x + (r() - .5) * 10, y, K('#3a2c28'), 2); clump(x, y, 12 + r() * 10, r, pal); }
  [[18, 150, 34], [-8, 196, 40], [60, 220, 30], [130, 250, 30], [240, 262, 26], [330, 268, 22]].forEach(([x, y, s]) => clump(x, y, s, r, pal));
  for (let i = 0; i < 160; i++) { const t = r(), x = -4 + t * 120, y = 100 + t * 30 + (r() - .5) * 40; R(x, y, 2, 2, K(pal[1 + (i % 3)])); }   // blossom spray from the edge
}

/* ---------- the pagoda ---------- */
const PX = 380, PB = 280;
// per tier, bottom first: body half-width, body height, roof half-span, roof depth seen from above (deeper low down: we look down on them)
const TIERS = [[31, 17, 78, 20], [29, 12, 73, 18], [27, 11, 69, 16], [25, 10, 65, 14], [23, 10, 61, 12]];
function pagoda(lt) {
  const morning = lt.sunUp ? lt.east : true, back = lt.sunUp && !lt.east;
  const red = K(back ? '#b0341f' : '#d2452a'), redL = K(back ? '#c84c32' : '#ee6c46'), redD = K('#82261a'), redDD = K('#4a1410');
  const roof = K('#3c4044'), roofL = K('#626a70'), roofD = K('#222428'), hip = K('#7a8288');
  const plaster = K('#ece2ce'), plasterD = K('#b0a28e'), gold = K('#d0aa50'), bronze = K('#2c2a28'), bronzeL = K('#605852');
  const rim = lt.warm > .25 && lt.dark < .75 ? (back ? '#ffcc94' : '#ffb27a') : null;
  const snow = mixHex('#f6f8fc', '#4e5684', lt.dark), snowS = mixHex('#cfd6e8', '#383f6c', lt.dark);
  const shadeSide = u => (morning ? u > .1 : u < -.1);
  let y = PB;
  TIERS.forEach(([bw, bh, rw, depth], i) => {
    const top = y - bh;
    // body: vermilion posts, white plaster panels, a central door
    R(PX - bw, top, bw * 2, bh, red);
    for (let k = -2; k <= 2; k++) R(PX + k * bw * .42 - 1, top, 2, bh, k ? redL : red);
    for (const k of [-1.25, 1.25]) { const px = PX + k * bw * .42 - 3; R(px, top + 3, 6, bh - 6, plaster); R(px, top + 3, 6, 1, plasterD); for (let yy = top + 5; yy < y - 4; yy += 2) R(px + 1, yy, 4, 1, plasterD); }
    R(PX - 5, top + 3, 10, bh - 3, redDD); R(PX - 1, top + 3, 1, bh - 3, redD); for (let yy = top + 6; yy < y - 1; yy += 3) { R(PX - 4, yy, 2, 1, gold); R(PX + 2, yy, 2, 1, gold); }
    if (lt.dark > .65) R(PX - 4, top + 4, 8, bh - 5, K('#ffcf70'));
    R(PX - bw - 3, y - 3, bw * 2 + 6, 2, red); R(PX - bw - 3, y - 3, bw * 2 + 6, 1, redL); for (let x = PX - bw - 3; x < PX + bw + 3; x += 3) R(x, y - 2, 1, 2, redD);   // balcony rail
    if (morning) { R(PX + bw * .3, top, bw * .7, bh, 'rgba(40,10,20,.22)'); if (rim) R(PX - bw, top, 1, bh, rim); }
    else { R(PX - bw, top, bw * .7, bh, 'rgba(40,10,20,.22)'); if (rim) R(PX + bw - 1, top, 1, bh, rim); }
    // bracket sets under the eaves: red blocks on plaster, then the red underside of the rafters
    const bt = top - 5; R(PX - bw - 8, bt, (bw + 8) * 2, 5, plaster); for (let x = PX - bw - 7; x < PX + bw + 8; x += 5) { R(x, bt, 3, 5, redD); R(x, bt + 2, 3, 1, red); }
    const ut = bt - 4;
    // the roof: underside, white rafter ends, then the tiled top surface rising to the next body; corners sweep up
    for (let x = PX - rw - 6; x <= PX + rw + 6; x++) {
      const u = (x - PX) / rw, au = Math.abs(u); if (au > 1.08) continue;
      const lift = Math.pow(Math.min(au, 1.08), 6) * 8 + (au > 1 ? (au - 1) * 30 : 0), ey = Math.round(ut - lift);
      const inner = Math.max(au, 0), ridgeW = (bw + 3) / rw;
      R(x, ey + 1, 1, Math.max(1, bt - ey - 1 + (au < (bw + 8) / rw ? 0 : 0)), au < (bw + 8) / rw ? redD : (x & 1 ? redD : redDD));  // underside
      R(x, ey, 1, 1, x % 3 ? plaster : plasterD);                                                                                     // rafter ends
      const sh = shadeSide(u);
      for (let k = 1; k <= depth; k++) { const f = k / depth, edge = 1 - (1 - ridgeW) * Math.pow(f, .75);                          // surface narrows as it climbs
        if (au > edge) break;
        const yy = ey - k + Math.round(lift * f * .55);
        let c = x & 1 ? roof : mixHex(roof, roofD, .4); if (k === 1) c = roofL; if (au > edge - 1.5 / rw) c = hip;                 // tile rows, the light eave edge, the hip ridges
        if (sh) c = mixHex(c, '#000000', .2);
        if (ssn === 'winter' && k > 2 && k > depth * .4 && vnoise(x, yy + i * 40, 3) > .58 + f * .12 && au < edge - 2 / rw) c = sh ? snowS : snow;
        R(x, yy, 1, 1, c); } }
    for (const s of [-1, 1]) { const tx = PX + s * (rw + 5); R(tx - 1, ut - 11, 3, 2, roofD); R(tx + s, ut - 13, 1, 2, roofD); bells.push([tx, ut - 8]); }   // corner tips and wind bells
    y = ut - depth + 1;
  });
  // the sorin spire: base, bowl, nine rings, the flame ornament and the jewel
  R(PX - 9, y - 4, 18, 5, roofD); R(PX - 6, y - 9, 12, 5, bronze); R(PX - 6, y - 9, 12, 1, bronzeL);
  let sy = y - 9; R(PX - 1, sy - 66, 2, 66, bronze);
  for (let k = 0; k < 9; k++) { const w = 15 - k * .7 | 0; sy -= 5; R(PX - w / 2, sy, w, 2, bronze); R(PX - w / 2, sy, w, 1, bronzeL); }
  sy -= 7; R(PX - 5, sy, 10, 6, bronze); R(PX - 4, sy - 3, 2, 3, bronzeL); R(PX + 2, sy - 3, 2, 3, bronze);
  sy -= 6; R(PX - 2, sy, 4, 3, bronze); R(PX - 1, sy - 3, 2, 3, bronzeL); R(PX, sy - 5, 1, 2, bronzeL);
}

/* fine texture on the pagoda, in half pixels: roof tile rows, grain in the red woodwork, plaster speckle */
function pagodaTexture() {
  C.texture(PX - 90, 10, 180, H - 10, (x, y, r, g, b) => {
    const grey = Math.abs(r - g) < 14 && Math.abs(g - b) < 16 && r < 140, red = r > g * 1.6 && r > 90, pale = r > 190 && g > 170;
    if (grey) return C.mul(r, g, b, (x * 2) & 1 ? 1.1 : .92);                                   // tile rows running down each roof
    if (red) return C.mul(r, g, b, 1 + (vnoise(x * 4, y * .5, 1.5) - .5) * .16);
    if (pale) return C.mul(r, g, b, 1 + (hash(x * 2, y * 2) - .5) * .05);
    return null; });
}
function build(lt, season) {
  ssn = season; twink = []; lamps = []; chimneys = []; bells = [];
  // Looking SSW: the sun crosses high and to the left, mostly out of frame
  const sky = C.sky({sunFrom: -420, sunTo: 760, sunLow: 182, sunHigh: 380, moon: [62, 30], horizon: FB, stars: 150});
  const clouds = C.clouds([[60, 26, 110, 3], [300, 16, 90, 3], [430, 40, 120, 3], [120, 50, 70, 2]], 17);
  const [bc, bx] = mk(), [fc, fx] = mk();
  C.g = bx; fuji(lt); hills(); town(rng32(8));
  C.g = fx; const r = rng32(12); trees(r, false); pagoda(lt); pagodaTexture(); trees(r, true);
  return {sky, clouds, back: bc, front: fc, twink, lamps, cars, chimneys, bells};
}
function frame(t, S, st, step) {
  const g = C.g, night = C.LT.dark > .5;
  g.drawImage(S.sky, 0, 0); g.drawImage(S.clouds, -((t * 0.003) % W), 0); C.birds(t, 3, 70);
  g.drawImage(S.back, 0, 0);
  g.globalAlpha = .22 + .1 * (1 - C.LT.dark); const band = C.tone('#eef2f8', '#f4c8c0', '#3a3c64');                  // a thin cloud band drifting across Fuji's foot
  for (let k = 0; k < 3; k++) { const x = ((t * .004 + k * 210) % (W + 260)) - 200; R(x, 150 + k * 6, 190 - k * 30, 3, band); R(x + 20, 153 + k * 6, 120, 1, band); } g.globalAlpha = 1;
  const tx = (t * 0.02) % (W + 200) - 100, ty = 206 + tx * .05; R(tx, ty - 3, 22, 3, K('#e8e4dc')); R(tx, ty - 2, 22, 1, K('#2a5ab8')); if (night) R(tx + 2, ty - 3, 18, 1, '#ffe29a');   // Fujikyu train
  if (night) { S.twink.forEach(([x, y], i) => { if (((t / 900 + i * .7) | 0) % 4 === 0) R(x, y, 1, 1, K('#4a5070')); }); S.lamps.forEach(([x, y]) => R(x, y, 1, 1, '#ffe2a0')); }
  if (!night && C.LT.dark < .3) { g.globalAlpha = .1; for (let k = 0; k < 3; k++) {                               // cloud shadows sliding across the town
    const cx = ((t * .006 + k * 230) % (W + 240)) - 120; for (let j = 0; j < 7; j++) R(cx + j * 9 - 30 + Math.sin(j * 2 + k) * 6, 182 + j * 3 + k * 6, 60 - Math.abs(j - 3) * 12, 3, '#1a1e38'); } g.globalAlpha = 1; }
  { const cap = .5 + .5 * Math.sin(t / 9000); if (cap > .55) { g.globalAlpha = (cap - .55) * .9;                       // a lenticular cap cloud forming over the summit now and then
    const c1 = C.tone('#f4f6fa', '#ffd8c8', '#5a5e88'); R(FX - 30, FT - 7, 60, 2, c1); R(FX - 38, FT - 5, 76, 2, c1); R(FX - 24, FT - 9, 48, 1.5, c1); g.globalAlpha = 1; } }
  S.chimneys.forEach(([x, y, ph]) => { for (let k = 0; k < 7; k++) { const q = (t / 3200 + ph + k / 7) % 1; g.globalAlpha = .3 * (1 - q);
    R(x + q * 10 + Math.sin(q * 5 + ph) * 1.5, y - q * 16, .8 + q * 3, .8 + q * 2, night ? '#5a5e80' : '#f0f0f4'); } g.globalAlpha = 1; });
  const t2 = W + 100 - ((t * 0.017) % (W + 200)), y2 = 206 + t2 * .05;                                               // the other Fujikyu train, heading back
  R(t2, y2 - 3, 20, 3, K('#d8d0c8')); R(t2, y2 - 1.5, 20, .5, K('#c8302a')); if (night) R(t2 + 2, y2 - 2.5, 16, .5, '#ffe29a');
  for (let i = 0; i < 12; i++) { const c = S.cars[((t / 45 | 0) + i * 7) % S.cars.length]; if (c) R(c[0] + (i % 2), c[1], 1, .5, night ? (i % 2 ? '#ff5040' : '#fff0c0') : K(['#e8e8ec', '#3a3a44', '#b83a30', '#c8c8d0'][i % 4])); }
  if (C.LT.dark > .6) for (let i = 0; i < 14; i++) { const x = C.hash(i, 3) * W, y = C.hash(i, 5) * 60; if (((t / 600 + i * 1.7) | 0) % 5 === 0) R(x, y, .5, .5, '#ffffff'); }   // a few stars twinkling
  if (C.LT.dark < .85) for (let i = 0; i < 2; i++) { const a = t / (5200 + i * 900) + i * 3, kx = 110 + i * 70 + Math.cos(a) * (34 - i * 8), ky = 104 + i * 14 + Math.sin(a) * 9;   // black kites circling over the valley
    const flap = Math.sin(t / 700 + i) > .85 ? -1 : 0, col = K('#2c2228'); R(kx - 3, ky + flap, 3, .5, col); R(kx, ky, 3, .5, col); R(kx - .5, ky - .5, 1, 1, col); R(kx - .5, ky + .5, 1, .5, col); }
  for (let i = 0; i < 4; i++) { const c = S.cars[((t / 60 | 0) + i * 9) % S.cars.length]; if (c) R(c[0], c[1], 1, 1, night ? '#fff0c0' : K('#c8c8d0')); }
  g.drawImage(S.front, 0, 0);
  S.bells.forEach(([x, y], i) => { const sw = Math.round(Math.sin(t / 380 + i * 1.3) * 1.5) / 2; R(x + sw, y, .5, 2, K('#d0aa50')); R(x + sw * 1.6 - .5, y + 2, 1.5, 1, K('#d0aa50')); });
  const sw = S.season;
  if (sw === 'winter' && !night && C.LT.dark < .2) return;
  st.parts.forEach(p => { if (step) { p.y += p.v; p.x += Math.sin(t / 700 + p.s) * .3 + (sw === 'winter' ? 0 : .3); if (p.y > H) { p.y = -4; p.x = Math.random() * W; } if (p.x > W) p.x = 0; }
    if (sw === 'winter' && p.s > 1.4) return;
    R(p.x, p.y, sw === 'winter' ? 1 : 2, 1, sw === 'spring' ? (p.s > 3 ? '#fbe6ee' : '#f2b4c8') : sw === 'autumn' ? (p.s > 3 ? '#f0742c' : '#ffb04a') : '#e2e6f4'); });
}
Scenes.register('fuji', {
  name: 'Chureito Pagoda', jp: '忠霊塔', place: 'Fujiyoshida', build, frame, focus: .64, seasons: ['winter', 'spring', 'autumn'],
  init: () => ({parts: Array.from({length: 50}, () => ({x: Math.random() * W, y: Math.random() * H, v: .2 + Math.random() * .4, s: Math.random() * 6}))}),
  area: 'fuji',
  hot: [{x: 300, y: 10, w: 150, h: 250, name: 'Chureito Pagoda', area: 'fuji', sec: 'chureito-pagoda'}, {x: 40, y: 50, w: 250, h: 120, name: 'Mt. Fuji', area: 'fuji', sec: 'at-a-glance'}, {x: 0, y: 178, w: 290, h: 50, name: 'Fujiyoshida', area: 'fuji', sec: 'places'}]
});
})();
