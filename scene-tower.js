/* Tokyo Tower with Mt. Fuji behind it, from a high-floor apartment in Shiodome, about 1.7 km ENE of the tower and ~150 m up.
   On that line the tower sits at a bearing of ~252.5 deg and Fuji (101 km away) at ~250.6 deg, so Fuji's snowy top shows over
   the Tanzawa ridge just behind the tower's left side, and in late December the sun sets a little further left (~241 deg).
   Everything is drawn to true angles (13 px per degree) except the distant mountains, drawn about 2x like a long lens.
   The tower's Main Deck (150 m) is at eye level. Azabudai Hills' Mori JP Tower and Roppongi Hills stand to its right,
   Zojoji's main hall in Shiba Park below-left. Landmark Light: warm orange in autumn and winter (white in summer),
   sunset until midnight. Interior: natural materials and a winter kotatsu. Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, mk, rng32, mixHex, litP, dith, hash, vnoise, clamp, tone} = C;
const WX0 = 40, WX1 = 440, WY0 = 18, WY1 = 204, HZ = 110;                   // window, horizon (eye level)
const MULL = [WX0, 173, 307, WX1];
const bx = b => 250 + (b - 252.5) * 13;                                    // compass bearing -> screen x
const TX = bx(252.5), TTOP = 28, TTD = 66, TMD = 110, TBASE = 175;         // tower: antenna tip, Top Deck 250 m, Main Deck 150 m, foot
const FXX = bx(250.6), FPK = HZ - 40;                                      // Fuji summit
let twink, roads, quiet;
const towerLit = lt => lt.dark > .42 && (lt.h >= 15 || lt.h < 0.01);                     // sunset to midnight
const landmarkColor = () => { const d = new Date(), m = d.getMonth() + 1, day = d.getDate(); return (m === 7 && day >= 7) || m === 8 || m === 9 ? '#f2f4ff' : '#ff9a3a'; };

/* ---------- the far view: ridges and Fuji ---------- */
const ridgeY = x => HZ - 4 - 9 * vnoise(x, 2, 26) - 6 * vnoise(x, 7, 9) - (x > 150 && x < 300 ? 5 * Math.sin((x - 150) / 150 * Math.PI) : 0) + (Math.abs(x - FXX) < 30 ? 3 : 0);
function mountains(lt) {
  const morning = lt.sunUp ? lt.east : lt.h < 12, haze = lt.sky[6], back = lt.sunUp && !lt.east;
  // Fuji: lit pink-white in the morning, a blue silhouette against the sunset
  const beni = lt.warm * (morning ? 1 : 0) * (1 - lt.dark * .5);
  let snowL = mixHex('#f2f5fb', '#ffc0b0', beni * .8), snowS = mixHex('#c8d0e6', '#d4a4b8', beni * .5);
  if (back) { const k = .15 + .7 * lt.warm; snowL = mixHex(snowL, '#7a86b4', k); snowS = mixHex(snowS, '#5e6a98', k); }      // backlit: Fuji turns to a blue silhouette
  snowL = mixHex(snowL, '#5a6494', lt.dark * .88); snowS = mixHex(snowS, '#444c7c', lt.dark * .85);
  const rock = mixHex(K('#5a6080'), haze, .45);
  for (let x = FXX - 70; x < FXX + 70; x++) { const d = Math.abs(x - FXX), top = Math.round(FPK + (d < 4 ? 0 : (d - 4) * .55 + Math.pow(Math.max(0, d - 30), 1.3) * .08));
    for (let y = top; y < HZ; y++) { const e = (y - FPK) / 30, g = vnoise((x - FXX) / (y - FPK + 4) * 40, 0, 1), lit = (x < FXX) === morning;
      let c = e < .62 + (g - .5) * .3 ? (lit ? snowL : snowS) : rock; if (g > .7 && e > .3) c = mixHex(c, rock, .5);
      if (dith(x, y, clamp(.15 + e * .4))) c = mixHex(c, haze, .5); R(x, y, 1, 1, c); } }
  // Tanzawa in front of Fuji, Hakone to the left, then the plain fading to the horizon
  const far = tone('#7e8cae', '#a0849a', '#1e1f40'), near = tone('#66749a', '#806a86', '#181936');
  for (let x = 0; x < W; x++) { const y = ridgeY(x); R(x, y, 1, HZ + 4 - y, mixHex(far, haze, .3)); const y2 = HZ - 2 - 4 * vnoise(x, 11, 14); R(x, y2, 1, HZ + 4 - y2, near); }
  for (let x = 0; x < W; x++) if (back && lt.warm > .4) { const y = Math.round(ridgeY(x)); R(x, y, 1, 1, mixHex('#ffd2a0', haze, .3)); }      // sunset rim on the ridgeline
}

/* ---------- the city ---------- */
const rowY = k => HZ + 4 + 96 * Math.pow(k / 24, 1.6);
function city(r) {
  const facades = [tone('#8c94a8', '#9a8494', '#1c1e36'), tone('#a4a0a0', '#a89088', '#22223a'), tone('#74809a', '#7e6e86', '#181a30'), tone('#b0aca4', '#b49a8a', '#26243c')];
  const roofs = [tone('#c4c8d0', '#d8b8a8', '#2c2e48'), tone('#9aa0aa', '#b0948e', '#24263e')];
  const park = tone('#55684a', '#686444', '#14221c'), parkD = tone('#41543c', '#565438', '#0e1a16');
  roads = [[40, -1.3], [178, -.35], [300, .6], [470, 1.6]];                                      // avenues running toward you
  const haze = C.LT.sky[6], fade = (c, f) => mixHex(c, haze, Math.pow(1 - f, 1.6) * (.78 - .45 * C.LT.dark));
  for (let k = 1; k <= 24; k++) { const y = rowY(k), f = Math.min(1, (y - HZ) / 100);
    for (let x = -4; x < W;) { const w = 3 + (r() * 6 + 12 * f) | 0, h = Math.max(1, (1 + r() * 4 + 30 * f * r()) | 0), rd = Math.max(1, 1 + 4 * f | 0);
      const inPark = y > 160 && y < 196 && x > 96 && x < 270 && vnoise(x, y, 10) > .36;               // Shiba Park around the tower's foot and Zojoji
      if (roads.some(([x0, s]) => Math.abs(x - (x0 + (y - HZ) * s)) < 1.5 + 2.5 * f)) { x += 3 + 2 * f; continue; }
      if (inPark) { for (let i = 0; i < w; i += 3) { const th = 3 + 5 * f + (r() * 3 | 0); R(x + i, y - th, 3, th, r() < .5 ? park : parkD); R(x + i + 1, y - th, 1, 1, mixHex(park, '#d8e0a0', .22)); } x += w; continue; }
      const fc = fade(mixHex(facades[r() * 4 | 0], '#2a2a3a', f * .3 * (1 - C.LT.dark)), f), top = y - h;
      R(x, top, w, h, fc); R(x, top - rd, w, rd, fade(roofs[r() * 2 | 0], f));
      if (C.LT.warm > .3 && C.LT.dark < .75 && C.LT.sunUp) R(x, top - rd, 1, h + rd, '#ffb27a');               // low sun from the left
      for (let yy = top + 1; yy < y - 1; yy += 2) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (r() < litP() * .8) { R(xx, yy, 1, 1, C.LT.dark > .3 ? (r() < .75 ? '#ffd890' : '#e4ecff') : fade('#9ab4d4', f)); if (r() < .02) twink.push([xx, yy]); }
      x += w + (r() < .25 ? 1 : 0); } }
}
function skyscraper(x, top, base, w, col, glass, r) {
  const fc = K(col), sh = K(mixHex(col, '#000000', .35));
  R(x, top, w, base - top, fc); R(x + w - 3, top, 3, base - top, sh); R(x, top, 1, base - top, K(mixHex(col, '#ffffff', .2)));
  for (let y = top + 3; y < base; y += 3) for (let xx = x + 2; xx < x + w - 3; xx += 2) R(xx, y, 1, 1, r() < litP() ? (C.LT.dark > .3 ? '#ffe6b0' : K(glass)) : K(mixHex(col, '#000000', .15)));
  if (C.LT.sunUp && C.LT.warm > .3) R(x, top, 2, base - top, '#ffb27a');
  quiet.push([x + w / 2 | 0, top - 1]);
}
function landmarks(r) {
  // Azabudai Hills Mori JP Tower (330 m, 2 km off) and Roppongi Hills Mori Tower (238 m, 3 km), right of Tokyo Tower
  skyscraper(bx(263) - 7, 89, 160, 15, '#5e6476', '#9ab0c8', r);
  const mx = bx(259) - 11; skyscraper(mx, 47, 170, 22, '#7a8496', '#a8c0d8', r); R(mx + 2, 44, 18, 3, K('#8a94a6')); R(mx + 5, 42, 12, 2, K('#9aa4b4'));
  // Zojoji's main hall in Shiba Park, and the red Sanmon gate nearer
  const roof = K('#3c4642'), roofL = K('#5e6a66'), gold = K('#c8a24a'), red = K('#b8402e'), white = K('#e4dccc');
  for (let k = 0; k < 8; k++) { const w = 22 + k * 5; R(bx(242.5) - w / 2, 179 + k, w, 1, k === 0 ? roofL : roof); } R(bx(242.5) - 13, 178, 26, 1, gold);
  R(bx(242.5) - 20, 187, 40, 6, white); for (let x = bx(242.5) - 18; x < bx(242.5) + 20; x += 4) R(x, 187, 1, 6, red);
  const gx = bx(244); R(gx - 9, 195, 18, 1, roof); R(gx - 10, 194, 20, 1, roofL); R(gx - 7, 196, 14, 6, red); R(gx - 5, 197, 2, 5, K('#2a1a18')); R(gx + 3, 197, 2, 5, K('#2a1a18'));
}
function tokyoTower(lt) {
  const lit = towerLit(lt), lc = landmarkColor(), night = lt.dark > .45;
  const orange = lit ? lc : night ? K('#7a3a28') : K('#e2502a'), white = lit ? mixHex(lc, '#ffffff', .55) : night ? K('#8a8078') : K('#efebe4'), steel = lit ? mixHex(lc, '#6a2a10', .4) : K('#9a3a26');
  // half-width by height: antenna, Top Deck, the tapering shaft, Main Deck, then the legs splaying to the 80 m base
  const half = y => y < TTD ? .5 : y < TTD + 2 ? 3 : y < TMD - 4 ? 3 + (y - TTD - 2) / (TMD - TTD - 6) * 5 : y < TMD + 5 ? 9 : 8 + Math.pow((y - TMD - 5) / (TBASE - TMD - 5), 1.8) * 10;
  R(TX, TTOP, 1, 16, white); R(TX - 1, TTOP + 16, 3, TTD - TTOP - 16, orange); for (let y = TTOP + 20; y < TTD; y += 8) R(TX - 1, y, 3, 3, white);   // antenna
  for (let y = TTD; y < TBASE; y++) { const hw = half(y), band = Math.floor((y - TTD) / 8) % 2 ? white : orange;
    for (let x = Math.round(TX - hw); x <= Math.round(TX + hw); x++) {
      const edge = x <= TX - hw + .6 || x >= TX + hw - .6, lat = ((x + y) & 3) === 0 || ((x - y) & 3) === 0;
      if (y > TBASE - 24 && Math.abs(x - TX) < (y - (TBASE - 24)) * .55 && !edge) continue;                             // the arch between the legs
      if (edge || lat) R(x, y, 1, 1, edge ? band : mixHex(band, steel, .35)); } }
  const deck = (y, hw, h) => { R(TX - hw, y, hw * 2 + 1, h, night ? K('#2a2224') : K('#d8d4cc')); for (let x = TX - hw + 1; x < TX + hw; x += 2) R(x, y + 1, 1, h - 2, night ? '#ffe6b0' : K('#7a8aa8'));
    R(TX - hw - 1, y - 1, hw * 2 + 3, 1, orange); R(TX - hw - 1, y + h, hw * 2 + 3, 1, orange); };
  deck(TTD - 1, 4, 3); deck(TMD - 4, 10, 4); deck(TMD + 1, 9, 3);                                                   // Top Deck, two-storey Main Deck
  if (lit) { const [gc, gx] = mk(), img = gx.createImageData(W, H), px = img.data, c = C.hexRGB(lc);                // Landmark Light halo
    for (let y = TTOP; y < TBASE; y++) for (let x = TX - 40; x < TX + 40; x++) { const d = Math.abs(x - TX) - half(y); if (d > 0 && d < 7 && dith(x, y, (1 - d / 7) * .6)) { const o = (y * W + x) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; } }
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
  // sun path fitted to late December from here: sets behind the ridge at ~241 deg, left of Fuji
  const sky = C.sky({moon: [380, 36], horizon: HZ, stars: 60, sunFrom: -730, sunTo: bx(241.5), sunLow: 100, sunHigh: 303});
  const clouds = C.clouds([[110, 30, 110, 3], [300, 48, 120, 3], [440, 22, 90, 3], [220, 64, 80, 2]], 23);
  const [mc, mx] = mk(), [vc, vx] = mk(), [rc, rx] = mk();
  C.g = mx; mountains(lt);
  C.g = vx; const r = rng32(71); city(r); landmarks(r); tokyoTower(lt);
  C.g = rx; const lamp = room(lt);
  if (lamp) lampGlow(415, 154, 70, .32 * lt.dark);
  return {sky, clouds, far: mc, view: vc, room: rc, twink, roads, quiet};
}

/* ---------- animation ---------- */
function frame(t, S) {
  const main = C.g, night = C.LT.dark > .5;
  main.save(); main.beginPath(); main.rect(WX0, WY0, WX1 - WX0, WY1 - WY0); main.clip();
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.002) % W), 0); C.birds(t, 2, 60);
  main.drawImage(S.far, 0, 0);
  if (night) for (let i = 0; i < 2; i++) { const p = ((t * 0.005 + i * 260) % 520) / 520, x = 60 + p * 420, y = 30 + p * 40;   // jets heading down toward Haneda
    if (((t / 500 + i) | 0) % 2) R(x, y, 1, 1, '#ff5a5a'); R(x + 1, y, 1, 1, '#f4f6ff'); }
  main.drawImage(S.view, 0, 0);
  S.twink.forEach(([x, y], i) => { if (((t / 800 + i) | 0) % 5 === 0) R(x, y, 1, 1, '#2a3050'); });
  S.roads.forEach(([x0, s], i) => { for (let k = 0; k < 14; k++) { const p = ((t * 0.00012 * (1 + i * .2) + k / 14) % 1), y = HZ + 5 + p * p * 92, x = x0 + (y - HZ) * s;   // headlights in, tail lights out
    R(x - 1, y, 1, 1, '#fff4c8'); R(x + 1, y, 1, 1, '#ff4a3a'); } });
  if (((t / 900) | 0) % 2) { R(TX, TTOP - 1, 1, 2, '#ff3b3b'); R(TX - 4, TTD - 2, 1, 1, '#ff3b3b'); R(TX + 4, TTD - 2, 1, 1, '#ff3b3b'); S.quiet.forEach(([x, y]) => R(x, y, 1, 1, '#ff3b3b')); }   // aviation lights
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
Scenes.register('tower', {
  name: 'Tokyo Tower & Fuji', jp: '東京タワー', place: 'Tokyo', build, frame, init: () => ({}),
  hot: [{x: TX - 14, y: TTOP, w: 28, h: TBASE - TTOP, name: 'Tokyo Tower', q: 'tokyo tower'}, {x: FXX - 60, y: FPK - 4, w: 54, h: 40, name: 'Mt. Fuji', q: 'fuji'},
    {x: bx(259) - 12, y: 44, w: 24, h: 120, name: 'Azabudai Hills', q: 'azabudai'}, {x: bx(242.5) - 22, y: 176, w: 44, h: 20, name: 'Zojoji', q: 'tokyo tower'}]
});
})();
