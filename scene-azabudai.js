/* Azabudai Hills: a residence high in the Mori JP Tower (the Aman Residences fill floors 54 to 64, roughly 260 m up).
   From up here you look DOWN on Tokyo: the horizon and Tokyo Bay sit at eye level, Tokyo Tower's Top Deck (250 m) is
   just below you, its Main Deck (150 m) and Zojoji temple in Shiba Park far below. Its Landmark Light glows warm orange
   in autumn and winter (white in summer) from sunset until midnight, then goes dark.
   Interior after the residences' brief: natural materials, muted earth tones, plus a winter kotatsu. Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, mk, rng32, mixHex, litP, dith, hash} = C;
const WX0 = 40, WX1 = 440, WY0 = 18, WY1 = 204, HZ = 96, TX = 334;        // window, horizon (eye level), tower x
const MULL = [WX0, 172, 306, WX1];
let twink, roads, quiet;
const towerLit = lt => lt.dark > .42 && (lt.h >= 15 || lt.h < 0.01);                     // sunset to midnight
const landmarkColor = () => { const d = new Date(), m = d.getMonth() + 1, day = d.getDate(); return (m === 7 && day >= 7) || m === 8 || m === 9 ? '#f2f4ff' : '#ff9a3a'; };

/* ---------- the view ---------- */
const rowY = k => HZ + 106 * Math.pow(k / 24, 1.55);                         // ground line of each city row, far -> near
function bay() {
  const sea = C.tone('#7a9cc0', '#d89a88', '#16223e'), seaL = C.tone('#a8c4dc', '#f4c0a0', '#24345a');
  R(220, HZ - 5, W - 220, 6, sea); for (let x = 220; x < W; x += 5) if (hash(x, 3) < .4) R(x, HZ - 4 + (hash(x, 4) * 3 | 0), 3, 1, seaL);
  R(220, HZ - 6, W - 220, 1, C.tone('#8a98b0', '#b08a9a', '#202848'));                                                // far shore
  for (let x = 222; x < W; x += 3) if (hash(x, 5) < litP() * .6) R(x, HZ - 7, 1, 1, '#ffe0a0');
  // a white suspension bridge across the bay: two towers, deck, main cable and side spans
  const bx0 = 386, bx1 = 462, deck = HZ - 3, white = C.LT.dark > .45 ? '#f4f2ea' : K('#e6e4dc');
  R(bx0, deck, bx1 - bx0, 1, white);
  for (const tx of [404, 444]) { R(tx, deck - 9, 2, 9, white); R(tx - 1, deck - 9, 4, 1, white); }
  for (let x = 404; x <= 445; x++) R(x, Math.round(deck - 9 + Math.sin((x - 404) / 41 * Math.PI) * 6), 1, 1, white);
  for (let x = bx0; x < 404; x++) R(x, deck - Math.round((x - bx0) / (404 - bx0) * 8), 1, 1, white);
  for (let x = 446; x < bx1; x++) R(x, deck - 9 + Math.round((x - 446) / (bx1 - 446) * 8), 1, 1, white);
  if (C.LT.dark > .45) for (let x = bx0; x < bx1; x += 4) R(x, deck, 1, 1, '#ffffff');
}
function city(r) {
  const tone = C.tone;
  const facades = [tone('#8c94a8', '#9a8494', '#1c1e36'), tone('#a4a0a0', '#a89088', '#22223a'), tone('#74809a', '#7e6e86', '#181a30'), tone('#b0aca4', '#b49a8a', '#26243c')];
  const roofs = [tone('#c4c8d0', '#d8b8a8', '#2c2e48'), tone('#9aa0aa', '#b0948e', '#24263e')];
  const park = tone('#5a6e4e', '#6e6a46', '#16241e'), parkD = tone('#44583e', '#5a583a', '#101c18');
  roads = [[60, .62], [150, .9], [232, 1.12], [410, -.8]];                                         // roads fanning toward you
  const haze = C.LT.sky[6], fade = (c, f) => mixHex(c, haze, Math.pow(1 - f, 1.6) * (.75 - .45 * C.LT.dark));
  for (let k = 1; k <= 24; k++) { const y = rowY(k), f = (y - HZ) / 106;                          // f: 0 far, 1 near
    for (let x = -4; x < W;) { const w = 3 + (r() * 6 + 10 * f) | 0, h = Math.max(1, (1 + r() * 4 + 22 * f * r()) | 0), rd = Math.max(1, 1 + 5 * f | 0);
      const inPark = y > 152 && Math.abs(x - TX + 6) < 46 + 26 * f && C.vnoise(x, y, 9) > .32;          // Shiba Park around the tower base, ragged edges
      if (roads.some(([x0, s]) => Math.abs(x - (x0 + (y - HZ) * s)) < 2 + 2 * f)) { x += 3 + 2 * f; continue; }
      if (inPark) { for (let i = 0; i < w; i += 3) { const th = 3 + 4 * f + (r() * 3 | 0); R(x + i, y - th, 3, th, r() < .5 ? park : parkD); R(x + i + 1, y - th, 1, 1, mixHex(park, '#d8e0a0', .25)); } x += w; continue; }
      const fc = fade(facades[r() * 4 | 0], f), top = y - h;
      R(x, top, w, h, fc); R(x, top - rd, w, rd, fade(roofs[r() * 2 | 0], f));                               // facade, then the roof seen from above
      if (C.LT.warm > .3 && C.LT.dark < .75) R(x + w - 1, top - rd, 1, h + rd, '#ffb27a');
      for (let yy = top + 1; yy < y - 1; yy += 2) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (r() < litP() * .8) { R(xx, yy, 1, 1, C.LT.dark > .3 ? (r() < .75 ? '#ffd890' : '#e4ecff') : fade('#9ab4d4', f)); if (r() < .02) twink.push([xx, yy]); }
      x += w + (r() < .25 ? 1 : 0); } }
  for (const [x, top, w, col] of [[70, 44, 20, '#6e7e9a'], [118, 66, 16, '#8a8c98']]) { const base = 204, fc = K(col);   // two nearer towers for scale
    R(x, top, w, base - top, fc); R(x, top, w, 2, K('#c4ccd8')); R(x + w - 2, top, 2, base - top, K(mixHex(col, '#000000', .3)));
    for (let y = top + 4; y < base; y += 3) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (r() < litP()) R(xx, y, 2, 1, '#e8eeff');
    quiet.push([x + w / 2 | 0, top - 1]); }
  // Zojoji: the main hall's big roof and the red Sanmon gate in front, in Shiba Park below the tower
  const roof = K('#3a4440'), roofL = K('#5a6662'), gold = K('#c8a24a'), red = K('#b8402e'), white = K('#e4dccc');
  for (let k = 0; k < 7; k++) { const w = 22 + k * 4; R(274 - w / 2, 178 + k, w, 1, k === 0 ? roofL : roof); } R(262, 177, 24, 1, gold);
  R(258, 185, 32, 6, white); for (let x = 260; x < 290; x += 4) R(x, 185, 1, 6, red);
  R(240, 193, 14, 1, roof); R(238, 192, 18, 1, roofL); R(242, 194, 10, 5, red); R(244, 195, 2, 4, K('#2a1a18')); R(248, 195, 2, 4, K('#2a1a18'));
}
function tokyoTower(lt) {
  // proportions from the real tower: antenna above eye level, Top Deck ~1 deg below, Main Deck ~10 deg below, base ~23 deg below
  const lit = towerLit(lt), lc = landmarkColor(), night = lt.dark > .45;
  const orange = lit ? lc : night ? K('#7a3a28') : K('#e2502a'), white = lit ? mixHex(lc, '#ffffff', .55) : night ? K('#8a8078') : K('#efebe4'), steel = lit ? mixHex(lc, '#6a2a10', .4) : K('#9a3a26');
  const half = y => y < 101 ? 2.5 : y < 140 ? 2.5 + (y - 101) * .11 : y < 147 ? 9 : 9 + Math.pow((y - 147) / 57, 1.7) * 26;
  R(TX, 64, 1, 26, white); R(TX - 1, 86, 3, 12, orange); R(TX - 1, 90, 3, 2, white);                                 // antenna
  for (let y = 98; y < 205; y++) { const hw = half(y), band = Math.floor((y - 98) / 9) % 2 ? white : orange;
    for (let x = Math.round(TX - hw); x <= Math.round(TX + hw); x++) {
      const edge = x <= TX - hw + 1 || x >= TX + hw - 1, lat = ((x + y) & 3) === 0 || ((x - y) & 3) === 0;
      if (y > 168 && Math.abs(x - TX) < (y - 168) * .62 && !edge) { if (((x + y) & 7) === 0) R(x, y, 1, 1, steel); continue; }   // the arch between the legs
      if (edge || lat) R(x, y, 1, 1, edge ? band : mixHex(band, steel, .35)); } }
  const deck = (y, hw, h) => { R(TX - hw, y, hw * 2 + 1, h, night ? K('#2a2224') : K('#d8d4cc')); for (let x = TX - hw + 1; x < TX + hw; x += 2) R(x, y + 1, 1, h - 2, night ? '#ffe6b0' : K('#7a8aa8'));
    R(TX - hw - 1, y - 1, hw * 2 + 3, 1, orange); R(TX - hw - 1, y + h, hw * 2 + 3, 1, orange); };
  deck(98, 4, 3); deck(139, 10, 4); deck(144, 9, 3);                                                                  // Top Deck, two-storey Main Deck
  if (lit) { const [gc, gx] = mk(), img = gx.createImageData(W, H), px = img.data, c = C.hexRGB(lc);                // Landmark Light halo
    for (let y = 60; y < 206; y++) for (let x = TX - 50; x < TX + 50; x++) { const d = Math.abs(x - TX) - half(y); if (d > 0 && d < 8 && dith(x, y, (1 - d / 8) * .6)) { const o = (y * W + x) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; } }
    gx.putImageData(img, 0, 0); C.g.globalAlpha = .42; C.g.drawImage(gc, 0, 0); C.g.globalAlpha = 1; }
}

/* ---------- the room ---------- */
function room(lt) {
  const d = lt.dark, lampOn = d > .3;
  const plaster = C.tone('#d6ccbc', '#c8ac94', '#2a2230'), oak = C.tone('#b08a5e', '#a07650', '#3c2c24'), oakD = mixHex(oak, '#000000', .28);
  // ceiling of oak slats with downlights
  R(0, 0, W, WY0, oak); for (let x = 0; x < W; x += 4) R(x, 0, 1, WY0, oakD); R(0, WY0 - 2, W, 2, oakD);
  for (const x of [110, 240, 370]) R(x, 4, 6, 2, lampOn ? '#fff0c8' : K('#e8e0d0'));
  // walls either side of the glass, a shoji panel on the left
  R(0, WY0, WX0, H, plaster); R(WX1, WY0, W - WX1, H, plaster);
  R(4, 40, 32, 162, K('#3e3026')); R(6, 42, 28, 158, lampOn ? '#f4dcb0' : C.tone('#efe8da', '#e8d4c0', '#4a3e3a'));
  for (let x = 6; x < 34; x += 7) R(x, 42, 1, 158, K('#5a4636')); for (let y = 42; y < 200; y += 9) R(6, y, 28, 1, K('#5a4636'));
  // the glass: bronze mullions and a thin sill
  for (const x of MULL) R(x - 2, WY0, 4, WY1 - WY0, K('#4a3a2e')); R(WX0 - 2, WY0 - 2, WX1 - WX0 + 4, 2, K('#4a3a2e')); R(WX0 - 2, WY1, WX1 - WX0 + 4, 3, K('#5a4636'));
  // floor: wide oak planks, with sun falling through the glass while it's up
  R(0, WY1 + 3, W, H - WY1 - 3, oak); for (let y = WY1 + 8; y < H; y += 8) R(0, y, W, 1, oakD); for (let y = WY1 + 3, k = 0; y < H; y += 8, k++) for (let x = (k % 3) * 52; x < W; x += 150) R(x, y, 1, 8, oakD);
  if (lt.sunUp) { const beam = mixHex(oak, '#fff2d0', .22 + .2 * lt.warm), sk = (lt.sun - .5) * 120;
    for (let p = 0; p < 3; p++) { const x0 = MULL[p] + 4, x1 = MULL[p + 1] - 4;
      for (let y = WY1 + 4; y < H; y++) { const t2 = (y - WY1) / (H - WY1); for (let x = x0 + sk * t2 | 0; x < x1 + sk * t2; x++) if (dith(x, y, .45 * (1 - t2 * .6))) R(x, y, 1, 1, beam); } } }
  // wool rug
  R(70, 228, 300, 34, C.tone('#cabca6', '#bca088', '#38302e')); R(74, 231, 292, 28, C.tone('#d6cab6', '#c8ae96', '#3e3632'));
  // low oak credenza: record player, ceramics, a camellia branch
  R(150, 196, 90, 16, K('#7a5a3e')); R(150, 196, 90, 2, K('#9a7a5a')); R(152, 210, 4, 4, K('#3a2a20')); R(234, 210, 4, 4, K('#3a2a20'));
  R(160, 190, 30, 6, K('#2a2624')); R(162, 191, 26, 4, K('#4a4642'));
  R(205, 186, 8, 10, K('#c8b8a0')); R(216, 189, 10, 7, K('#6a7a6a')); R(213, 176, 1, 12, K('#4a3a2e')); for (const [x, y] of [[210, 177], [214, 174], [212, 181], [216, 179]]) R(x, y, 2, 2, K('#d84a4a'));
  // a paper floor lantern, right
  R(404, 128, 22, 52, lampOn ? '#ffe6b8' : K('#efe6d6')); for (let y = 132; y < 180; y += 5) R(404, y, 22, 1, lampOn ? '#f0c890' : K('#d6ccbc'));
  R(406, 128, 18, 2, K('#c8b8a0')); R(413, 180, 4, 22, K('#3a2e26')); R(406, 200, 18, 3, K('#3a2e26'));
  // linen lounge chair with a throw
  const linen = C.tone('#a89a86', '#a08a76', '#3a3434'), linenD = mixHex(linen, '#000000', .25);
  R(330, 214, 64, 26, linen); R(330, 200, 64, 16, linenD); R(326, 206, 8, 34, linenD); R(390, 206, 8, 34, linenD); R(340, 212, 30, 22, C.tone('#7a5a4a', '#7a5444', '#2e2226'));
  // the kotatsu: low table over a quilted futon, mikan in a bowl, a cast-iron teapot and cups
  const quilt = C.tone('#8a4a3a', '#8a4434', '#3a2226'), quiltL = C.tone('#a86a52', '#a8644c', '#4a2e2e'), quiltD = mixHex(quilt, '#000000', .3);
  R(120, 230, 160, 30, quilt); for (let x = 124; x < 276; x += 10) for (let y = 232; y < 258; y += 8) R(x + ((y >> 3) % 2) * 5, y, 4, 4, quiltL); R(120, 258, 160, 4, quiltD);
  R(112, 222, 176, 10, K('#9a7650')); R(112, 222, 176, 2, K('#c09a70')); R(112, 231, 176, 2, K('#5a4030'));
  R(150, 214, 22, 8, K('#d8ccb6')); for (const [x, y] of [[152, 210], [158, 209], [164, 210], [155, 206], [161, 206]]) { R(x, y, 5, 5, K('#f08a24')); R(x + 1, y, 2, 1, K('#ffb060')); R(x + 2, y - 1, 1, 1, K('#4a7a3a')); }
  R(204, 210, 14, 12, K('#2a2a2e')); R(206, 208, 10, 2, K('#3a3a3e')); R(208, 206, 4, 2, K('#3a3a3e')); R(218, 213, 5, 2, K('#2a2a2e'));
  R(230, 216, 6, 6, K('#d8d0c0')); R(242, 216, 6, 6, K('#8aa08a'));
  R(96, 236, 22, 10, C.tone('#5a6a5a', '#5a6450', '#22282a')); R(282, 236, 22, 10, C.tone('#5a6a5a', '#5a6450', '#22282a'));          // zabuton
  return lampOn;
}
function lampGlow(cx, cy, rad, alpha) {
  const [gc, gx] = mk(), img = gx.createImageData(W, H), px = img.data;
  for (let y = Math.max(0, cy - rad); y < Math.min(H, cy + rad); y++) for (let x = Math.max(0, cx - rad * 1.3 | 0); x < Math.min(W, cx + rad * 1.3); x++) {
    const q = Math.hypot((x - cx) * .78, y - cy) / rad; if (q < 1 && dith(x, y, (1 - q) * (1 - q) * .5)) { const o = (y * W + x) * 4; px[o] = 255; px[o + 1] = 198; px[o + 2] = 124; px[o + 3] = 255; } }
  gx.putImageData(img, 0, 0); C.g.globalAlpha = alpha; C.g.drawImage(gc, 0, 0); C.g.globalAlpha = 1;
}
function build(lt) {
  twink = []; roads = []; quiet = [];
  const sky = C.sky({moon: [110, 40], horizon: HZ, stars: 60, sunFrom: 40, sunTo: 470, sunLow: 100, sunHigh: 66});
  const clouds = C.clouds([[110, 34, 110, 3], [300, 52, 120, 3], [440, 26, 90, 3], [220, 70, 80, 2]], 23);
  const [vc, vx] = mk(), [rc, rx] = mk();
  C.g = vx; bay(); city(rng32(71)); tokyoTower(lt);
  C.g = rx; const lamp = room(lt);
  if (lamp) lampGlow(415, 154, 70, .32 * lt.dark);
  return {sky, clouds, view: vc, room: rc, twink, roads, quiet};
}

/* ---------- animation ---------- */
function frame(t, S) {
  const main = C.g, night = C.LT.dark > .5;
  main.save(); main.beginPath(); main.rect(WX0, WY0, WX1 - WX0, WY1 - WY0); main.clip();
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.002) % W), 0); C.birds(t, 2, 60);
  if (night) for (let i = 0; i < 2; i++) { const p = ((t * 0.006 + i * 260) % 520) / 520, x = 480 - p * 300, y = 40 + p * 46;   // planes descending toward Haneda
    if (((t / 500 + i) | 0) % 2) R(x, y, 1, 1, '#ff5a5a'); R(x + 1, y, 1, 1, '#f4f6ff'); }
  main.drawImage(S.view, 0, 0);
  S.twink.forEach(([x, y], i) => { if (((t / 800 + i) | 0) % 5 === 0) R(x, y, 1, 1, '#2a3050'); });
  S.roads.forEach(([x0, s], i) => { for (let k = 0; k < 14; k++) { const p = ((t * 0.00012 * (1 + i * .2) + k / 14) % 1), y = HZ + 2 + p * p * 104, x = x0 + (y - HZ) * s;   // headlights in, tail lights out
    R(x - 1, y, 1, 1, '#fff4c8'); R(x + 1, y, 1, 1, '#ff4a3a'); } });
  if (((t / 900) | 0) % 2) { R(TX, 63, 1, 2, '#ff3b3b'); R(TX - 4, 97, 1, 1, '#ff3b3b'); R(TX + 4, 97, 1, 1, '#ff3b3b'); S.quiet.forEach(([x, y]) => R(x, y, 1, 1, '#ff3b3b')); }   // aviation lights
  if (night) { main.globalAlpha = .08; R(398, 120, 34, 70, '#ffd8a0'); main.globalAlpha = 1; }                                 // the lantern reflected in the glass
  main.restore();
  main.drawImage(S.room, 0, 0);
  const a = t / 300; R(172 + Math.round(Math.cos(a) * 3), 192 + Math.round(Math.sin(a)), 1, 1, '#d8c8a0');                     // record spinning
  for (let i = 0; i < 3; i++) { const k = ((t / 90) + i * 9) % 26; R(208 + Math.sin(t / 300 + i) * 2, 204 - k, 1, 1, 'rgba(255,255,255,' + (.5 - k / 60) + ')'); }   // steam from the teapot
  // the cat asleep on the kotatsu: breathing, the odd tail flick
  const cat = K('#d8884a'), catL = K('#f0a868'), breathe = Math.sin(t / 900) > 0 ? 1 : 0, tail = Math.sin(t / 1400) > .7;
  R(240, 222 - breathe, 26, 8 + breathe, cat); R(240, 222 - breathe, 26, 2, catL); R(262, 218, 8, 7, cat); R(263, 216, 2, 2, cat); R(268, 216, 2, 2, cat); R(266, 221, 3, 1, K('#3a2418'));
  for (let i = 0; i < 4; i++) R(244 + i * 5, 223 - breathe, 2, 1, mixHex(cat, '#7a3a18', .5));
  if (tail) { R(232, 222, 9, 2, cat); R(230, 219, 3, 4, cat); } else R(228, 227, 13, 2, cat);
}
Scenes.register('azabudai', {
  name: 'Azabudai Hills', jp: '麻布台', place: 'Tokyo', build, frame, init: () => ({}),
  hot: [{x: TX - 30, y: 62, w: 60, h: 142, name: 'Tokyo Tower', q: 'tokyo tower'}, {x: 236, y: 170, w: 60, h: 30, name: 'Zojoji', q: 'tokyo tower'}]
});
})();
