/* Tokyo Tower with Mt. Fuji behind it, from a high-floor apartment in Shiodome, about 1.7 km ENE of the tower and ~150 m up.
   On that line the tower sits at a bearing of ~252.5 deg and Fuji (101 km away) at ~250.6 deg, so Fuji's snowy top shows over
   the Tanzawa ridge just behind the tower's left side, and in late December the sun sets a little further left (~241 deg).
   Everything is drawn to true angles (13 px per degree) except the distant mountains, drawn about 2x like a long lens.
   The tower's Main Deck (150 m) is at eye level. Azabudai Hills' Mori JP Tower and Roppongi Hills stand to its right,
   Zojoji's main hall in Shiba Park below-left. Landmark Light: warm orange in autumn and winter (white in summer),
   sunset until midnight. Interior: natural materials and a winter kotatsu. Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, mk, rng32, mixHex, litP, dith, hash, vnoise, clamp, tone, line} = C;
const WX0 = 40, WX1 = 440, WY0 = 18, WY1 = 204, HZ = 110;                   // window, horizon (eye level)
const MULL = [WX0, 173, 307, WX1];
const bx = b => 250 + (b - 252.5) * 13;                                    // compass bearing -> screen x
const TX = bx(252.5), TTOP = 28, TTD = 66, TMD = 110, TBASE = 175;         // tower: antenna tip, Top Deck 250 m, Main Deck 150 m, foot
const FXX = bx(250.6), FPK = HZ - 40;                                      // Fuji summit
let twink, roads;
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
  const cache = {}, P = c => cache[c] || (cache[c] = C.hexRGB(c));
  C.paint(FXX - 70, FPK - 1, 140, HZ - FPK + 1, (x, y) => { const d = Math.abs(x - FXX), top = FPK + (d < 4 ? vnoise(x * 3, 1, 2) * .8 : (d - 4) * .55 + Math.pow(Math.max(0, d - 30), 1.3) * .08);
    if (y < top) return null; const e = (y - FPK) / 30, g = vnoise((x - FXX) / (y - FPK + 4) * 40, 0, 1) * .7 + vnoise((x - FXX) / (y - FPK + 4) * 120, 4, 1) * .3, lit = (x < FXX) === morning;
    let c = e < .62 + (g - .5) * .3 ? (lit ? snowL : snowS) : rock; if (g > .66 && e > .25) c = mixHex(c, rock, .45);
    if (dith(x, y, clamp(.15 + e * .4))) c = mixHex(c, haze, .5); return P(c); });
  // Tanzawa in front of Fuji, Hakone to the left, then the plain fading to the horizon
  const far = tone('#7e8cae', '#a0849a', '#1e1f40'), near = tone('#66749a', '#806a86', '#181936');
  for (let x = 0; x < W; x++) { const y = ridgeY(x); R(x, y, 1, HZ + 4 - y, mixHex(far, haze, .3)); const y2 = HZ - 2 - 4 * vnoise(x, 11, 14); R(x, y2, 1, HZ + 4 - y2, near); }
  for (let x = 0; x < W; x++) if (back && lt.warm > .4) { const y = Math.round(ridgeY(x)); R(x, y, 1, 1, mixHex('#ffd2a0', haze, .3)); }      // sunset rim on the ridgeline
}

/* ---------- the city ---------- */
const rowY = k => HZ + 4 + 96 * Math.pow(k / 24, 1.6);
const XY = x => rowY(13) + 2 - (x - WX0) * .035;                                // Shuto Expressway deck, crossing the middle distance
let beacons, cranes, plumes;
function city(r, k0, k1) {
  // a mixed city: concrete, beige tile, brick, blue-grey glass, white tile, green-grey, warm grey; each keeps its own hue at night
  const facades = [tone('#8c94a8', '#9a8494', '#1e2236'), tone('#c8bca6', '#d0a888', '#2e2830'), tone('#a87a68', '#b87a62', '#33242a'), tone('#6e8296', '#7a7290', '#18222e'),
    tone('#dcd8d0', '#e8c8b0', '#2c2c36'), tone('#8a9a8c', '#9a9078', '#1e2a26'), tone('#a49c94', '#b09888', '#2a2628'), tone('#5c6676', '#6a6078', '#161c28')];
  const roofs = [tone('#c4c8d0', '#d8b8a8', '#2c2e48'), tone('#9aa0aa', '#b0948e', '#24263e'), tone('#8a6a5a', '#a07058', '#2a2026'), tone('#6a7a7a', '#7a7070', '#1c2428')];
  const LITE = ['#ffd890', '#ffd890', '#ffdfa0', '#ffe8b8', '#fff2d8', '#e8eeff', '#e4ecff', '#ffc878'];
  const SIGN = ['#f4f0e8', '#f4f0e8', '#ffe6a8', '#f4f0e8', '#ff6a5a', '#6ab0f0'];
  const park = tone('#55684a', '#686444', '#14221c'), parkD = tone('#41543c', '#565438', '#0e1a16');
  const haze = C.LT.sky[6], fade = (c, f) => mixHex(c, haze, Math.pow(1 - f, 2) * (.66 - .42 * C.LT.dark));
  for (let k = k0; k <= k1; k++) { const y = rowY(k), f = Math.min(1, (y - HZ) / 100);
    for (let x = -4; x < W;) { const w = 3 + (r() * 6 + 12 * f) | 0, h = Math.max(1, (1 + r() * 4 + 30 * f * r()) | 0), rd = Math.max(.5, .5 + 4 * f);
      const inPark = y > 160 && y < 196 && x > 96 && x < 270 && vnoise(x, y, 10) > .36;               // Shiba Park around the tower's foot and Zojoji
      if (roads.some(([x0, s]) => Math.abs(x - (x0 + (y - HZ) * s)) < 1.5 + 2.5 * f)) { x += 3 + 2 * f; continue; }
      if (inPark) { for (let i = 0; i < w; i += 1.5) { const th = 2 + 5 * f + r() * 3; R(x + i, y - th, 1.5, th, r() < .5 ? park : parkD); R(x + i + .5, y - th, .5, .5, mixHex(park, '#d8e0a0', .25)); } x += w; continue; }
      const fc = fade(mixHex(facades[r() * facades.length | 0], '#2a2a3a', f * .25 * (1 - C.LT.dark)), f), top = y - h;
      R(x, top, w, h, fc); R(x, top - rd, w, rd, fade(roofs[r() * roofs.length | 0], f)); R(x + w - Math.max(.5, w * .2), top, Math.max(.5, w * .2), h, fade(mixHex(fc, '#000000', .25), f));   // shaded side
      if (C.LT.warm > .3 && C.LT.dark < .75 && C.LT.sunUp) R(x, top - rd, .5, h + rd, '#ffb27a');                 // low sun from the left
      const step = f < .4 ? 1 : 1.5;                                                                                    // window grid, in half pixels
      const glassC = fade(mixHex(fc, C.LT.sky[2], .35), f), ww = w - w * .2 - 1;
      for (let yy = top + 1; yy < y - .5; yy += step) { if (C.LT.dark < .6 && ww > 0) R(x + .5, yy, ww, .5, glassC);                 // window bands, one per floor
        if (C.LT.dark > .3) for (let xx = x + .5; xx < x + w - w * .2 - .5; xx += 1) if (r() < litP() * .7) { R(xx, yy, .5, .5, LITE[r() * LITE.length | 0]); if (r() < .015) twink.push([xx, yy]); } }
      if (h > 6 && f > .22 && r() < .06) { const sc = SIGN[r() * SIGN.length | 0], sw = Math.min(w - 1, 2 + r() * 4);          // rooftop signs, lit after dark
        R(x + .5, top - rd - 1.5, sw, 1.5, C.LT.dark > .35 ? mixHex(sc, '#ffd8a0', .15) : fade(K(mixHex(sc, '#8a8a90', .55)), f)); }
      if (h > 14 && r() < .5) beacons.push([x + w / 2, top - rd - .5, r() < .7 ? 0 : 1]);                               // red aviation lights on the taller roofs
      if (h > 10 && r() < .06) plumes.push([x + w * .3, top - rd, r() * 9]);                                            // rooftop steam
      x += w + (r() < .25 ? 1 : 0); } }
}
function expressway() {
  const deck = K(tone('#a8a6a4', '#b09a90', '#2a2a3c')), side = K(tone('#d4d0c8', '#d8bca8', '#3a384c')), under = K(tone('#5a5c66', '#5e5058', '#121428'));
  for (let x = WX0 - 4; x < WX1 + 4; x += .5) { const y = XY(x); R(x, y - 1.5, .5, 1.5, side); R(x, y, .5, 2, deck); R(x, y + 2, .5, 1, under); }
  for (let x = WX0 + 6; x < WX1; x += 18) { const y = XY(x); R(x, y + 2, 1, 5, under); }
  if (C.LT.dark > .4) for (let x = WX0; x < WX1; x += 6) R(x, XY(x) - 1.5, .5, .5, '#ffcf8a');                     // sodium lamps along the parapet
}
function skyscraper(x, top, base, w, col, glass, r) {
  const fc = K(col), sh = K(mixHex(col, '#000000', .35));
  R(x, top, w, base - top, fc); R(x + w - 3, top, 3, base - top, sh); R(x, top, .5, base - top, K(mixHex(col, '#ffffff', .25)));
  for (let y = top + 2; y < base; y += 1.5) { R(x + .5, y, w - 1, .5, K(mixHex(col, '#000000', .12)));                                     // floor lines
    for (let xx = x + 1; xx < x + w - 1.5; xx += 1) if (r() < litP() * .8) R(xx, y + .5, .5, .5, C.LT.dark > .3 ? (r() < .8 ? '#ffe6b0' : '#e8f0ff') : K(glass)); }
  if (C.LT.sunUp && C.LT.warm > .3) R(x, top, 1.5, base - top, '#ffb27a');
  beacons.push([x + w / 2, top - 1, 0], [x + 1, top - .5, 1], [x + w - 1, top - .5, 1]);
}
function landmarks(r) {
  // Azabudai Hills Mori JP Tower (330 m, 2 km off) and Roppongi Hills Mori Tower (238 m, 3 km), right of Tokyo Tower
  skyscraper(bx(263) - 7, 89, 160, 15, '#5e6476', '#9ab0c8', r);
  const mx = bx(259) - 11; skyscraper(mx, 47, 170, 22, '#7a8496', '#a8c0d8', r); R(mx + 2, 44, 18, 3, K('#8a94a6')); R(mx + 5, 42, 12, 2, K('#9aa4b4'));
  cranes = [[bx(246.5), 128, 34], [bx(257), 134, 26]];                                                              // tower cranes on two building sites
  cranes.forEach(([x, top, hgt]) => { const c = K('#d8b440'); for (let y = top; y < top + hgt; y += 2) { R(x, y, .5, 2, c); R(x + 2, y, .5, 2, c); R(x, y, 2.5, .5, c); } R(x - 1, top - 1, 4.5, 1, c); });
}
function zojoji() {
  // Zojoji's main hall in Shiba Park, and the red Sanmon gate nearer
  const roof = K('#3c4642'), roofL = K('#5e6a66'), gold = K('#c8a24a'), red = K('#b8402e'), white = K('#e4dccc'), zx = bx(242.5);
  for (let k = 0; k < 16; k++) { const w = 22 + k * 2.5; R(zx - w / 2, 179 + k * .5, w, .5, k < 2 ? roofL : k % 3 ? roof : mixHex(roof, '#000000', .2)); } R(zx - 13, 178, 26, 1, gold);
  R(zx - 20, 187, 40, 6, white); for (let x = zx - 18; x < zx + 20; x += 2.5) R(x, 187, .5, 6, red); R(zx - 20, 187, 40, .5, K('#2a2224'));
  const gx = bx(244); R(gx - 9, 195, 18, 1, roof); R(gx - 10, 194, 20, 1, roofL); R(gx - 7, 196, 14, 6, red); R(gx - 5, 197, 2, 5, K('#2a1a18')); R(gx + 3, 197, 2, 5, K('#2a1a18'));
}
/* Tokyo Tower from photos (333 m): Top Deck at 75% of the height, Main Deck at 45%. Widths: ~4% at the Top Deck, ~6% for the
   shaft just above the Main Deck, ~11% at the Main Deck, 24% across the base (80 m), the legs flaring outward below over an arch
   ~12% high. Antenna mostly white with an orange base and red tip; white lattice under the Top Deck, then orange to the base. */
const TH = TBASE - TTOP, tHalf = y => y < TTD - 3 ? .5 + (y - TTOP) / (TTD - 3 - TTOP) * .8 : y < TTD + 2 ? 3.4 : y < TMD - 4 ? 2.3 + (y - TTD - 2) / (TMD - 4 - TTD - 2) * 2.5
  : y < TMD + 4 ? 6.8 : 6.2 + Math.pow((y - TMD - 4) / (TBASE - TMD - 4), 1.7) * 11.4;
function tokyoTower(lt) {
  const lit = towerLit(lt), lc = landmarkColor(), night = lt.dark > .45, back = lt.sunUp && !lt.east && lt.warm > .3;
  let org = lit ? lc : night ? K('#6a3426') : K('#e8521e'), wht = lit ? mixHex(lc, '#fff4e0', .6) : night ? K('#7a7470') : K('#f2eee6');
  if (back) { org = mixHex(org, '#5a2a30', .4); wht = mixHex(wht, '#7a7090', .45); }
  const dark = mixHex(org, '#2a0c08', .5), bands = y => {                                                         // paint scheme top to bottom
    if (y < TTOP + 3) return org; if (y < TTOP + (TTD - TTOP) * .62) return wht; if (y < TTD - 4) return org; if (y < TTD - 3) return wht;
    if (y < TTD + 2) return wht; if (y < TTD + 2 + (TMD - TTD) * .22) return wht; if (Math.abs(y - (TTD + (TMD - TTD) * .68)) < 1.2) return wht;
    if (y > TMD + 4 && y < TMD + 5.5) return wht; return org; };
  const rgbs = {}, P = c => rgbs[c] || (rgbs[c] = C.hexRGB(c));
  C.paint(TX - 20, TTOP, 40, TBASE - TTOP + 1, (x, y) => {
    const hw = tHalf(y), u = x - TX; if (Math.abs(u) > hw) return null;
    const col = bands(y), edge = Math.abs(u) > hw - .6;
    if (y < TTD - 3) return P(Math.abs(u) < .3 || edge ? col : mixHex(col, '#000000', .15));                    // antenna mast
    if (y >= TTD - 1 && y < TTD + 2) return null;                                                                // Top Deck drawn below
    if (y >= TMD - 4 && y < TMD + 4) return null;                                                                // Main Deck drawn below
    if (y > TBASE - TH * .12 && !edge && Math.abs(u) < (y - (TBASE - TH * .12)) * .62 + .3) return null;          // the arch between the legs
    const ph = y < TMD ? 3.5 : 4 + (y - TMD) * .05, v = ((y - TTD) / ph) % 1, a = Math.abs(u) / hw;             // X-bracing panels
    const brace = Math.abs(a - v) < .16 || Math.abs(a - (1 - v)) < .16 || v < .12;
    const back2 = Math.abs(a - ((v + .5) % 1)) < .1;                                                              // the far face's bracing, seen through
    if (edge) return P((lt.east && u < 0 && lt.sunUp && !back) ? mixHex(col, '#ffffff', .2) : col);
    if (brace) return P(mixHex(col, dark, .18 + (u > 0 ? .12 : 0)));
    if (back2) return P(mixHex(col, dark, .55));
    return null; });
  const deck = (y, hw, h, rows) => { R(TX - hw, y, hw * 2, h, night ? K('#2e2628') : K('#dcd8d0')); R(TX - hw, y, hw * 2, .5, night ? K('#4a3e3e') : K('#f4f2ec'));
    for (let k = 0; k < rows; k++) for (let x = TX - hw + .5; x < TX + hw - .5; x += 1) R(x, y + 1 + k * 2, .5, 1, night || lit ? (hash(x * 2, k) < .8 ? '#ffe6b0' : '#c89a60') : K(lt.sky[3]));
    R(TX - hw - .5, y + h, hw * 2 + 1, .5, org); };
  deck(TTD - 1.5, 3.6, 3.5, 1); deck(TMD - 4, 7.6, 3.8, 1); deck(TMD, 7.2, 4, 2);                                // Top Deck; the two-storey Main Deck
  if (back) C.halo(TX - 22, TTOP, TX + 2, TBASE, '#ffc890', .5, (x, y) => { const d = TX - tHalf(y) - x; return d > -.6 && d < .4 ? .9 : 0; });   // rim of the setting sun
  if (lit) C.halo(TX - 30, TTOP - 4, TX + 30, TBASE, lc, .42, (x, y) => { const d = Math.abs(x - TX) - tHalf(y); return d > 0 && d < 7 ? (1 - d / 7) * .6 : 0; });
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
  // everything sits below the sill or on the walls, so the glass stays clear (sill at y 204)
  // a low kiri-wood chest under the window: record player lying flat, one small ceramic
  R(150, 205, 90, 10, K('#7a5a3e')); R(150, 205, 90, 1.5, K('#9a7a5a')); for (const x of [180, 210]) R(x, 206.5, .5, 8, K('#5a4030')); R(152, 215, 4, 3, K('#3a2a20')); R(234, 215, 4, 3, K('#3a2a20'));
  R(160, 202.5, 26, 2.5, K('#2a2624')); R(162, 202, 22, .5, K('#4a4642'));
  R(214, 201, 7, 4, K('#c8b8a0')); R(215, 200.5, 5, .5, K('#e0d4c0'));
  // records leaning against the chest
  [['#e8a03a', 0], ['#2a2a30', 3], ['#5a8ab8', 6], ['#e8e0d0', 9]].forEach(([c, dx]) => { R(241 + dx, 205 + dx * .2, 9, 11, K(c)); R(241 + dx, 205 + dx * .2, .5, 11, K('#1e1a18')); });
  // linen lounge chair with a knit throw, set back from the glass
  const linen = C.tone('#a89a86', '#a08a76', '#3a3434'), linenD = mixHex(linen, '#000000', .25);
  R(330, 220, 64, 24, linen); R(330, 207, 64, 15, linenD); R(326, 212, 8, 32, linenD); R(390, 212, 8, 32, linenD); R(340, 218, 30, 20, C.tone('#7a5a4a', '#7a5444', '#2e2226'));
  for (let i = 0; i < 6; i++) R(388, 210 + i * 3, 12, 3, i % 2 ? C.tone('#c8b8a0', '#c0a48a', '#3e3634') : C.tone('#e4d8c4', '#dcc4a8', '#4a423e'));
  // framed sumi-e Fuji on the right wall, lit by a small brass picture light
  R(446, 52, 28, 40, K('#2a2420')); R(448, 54, 24, 36, C.tone('#efe8da', '#ecd8c0', '#4a423e')); R(450, 56, 20, 32, C.tone('#e6dfd0', '#e4ceb4', '#433b38'));
  for (let i = 0; i < 9; i++) R(451 + i * 2, 80 - Math.abs(i - 4) * 3.2, 2, 4 + Math.abs(i - 4) * 3.2, K('#3a3634'));
  R(452, 61, 3, 3, K('#c83a2a')); R(454, 48, 12, 2, K('#b08a40')); R(459, 46, 2, 3, K('#b08a40'));                                         // hanko seal, picture light
  // a washi floor lantern (Akari style) on the right wall, below the print
  R(447, 140, 22, 52, lampOn ? '#ffe6b8' : K('#efe6d6')); for (let y = 144; y < 192; y += 5) R(447, y, 22, 1, lampOn ? '#f0c890' : K('#d6ccbc'));
  R(449, 140, 18, 2, K('#c8b8a0')); R(456, 192, 4, 20, K('#3a2e26')); R(449, 210, 18, 3, K('#3a2e26'));
  // a monstera in a ceramic pot in the left corner, clear of the glass
  const lf = K('#2e5a3a'), lfL = K('#4a7a4a'), lfD = K('#1e3e2a');
  R(12, 202, 20, 16, K('#d8d0c4')); R(12, 202, 20, 2, K('#efe8dc')); R(12, 214, 20, 4, K('#b8b0a4'));
  for (const [cx, cy, r2, ang] of [[12, 168, 11, -.6], [30, 160, 11, .5], [20, 184, 10, -.2], [34, 182, 8, .9], [6, 190, 8, -1]]) {
    line(22, 202, cx, cy + r2 * .6, lfD, 1);
    for (let yy = -r2; yy <= r2; yy += .5) for (let xx = -r2 * 1.2; xx <= r2 * 1.2; xx += .5) { const u = xx * Math.cos(ang) + yy * Math.sin(ang), v = -xx * Math.sin(ang) + yy * Math.cos(ang);
      if (cx + xx > WX0 - 3) continue;                                                                                            // never over the glass
      if ((u / (r2 * 1.15)) ** 2 + (v / r2) ** 2 > 1) continue; if (Math.abs(Math.sin(Math.atan2(v, u) * 4)) > .92 && Math.hypot(u, v) > r2 * .45) continue;   // split leaf edges
      R(cx + xx, cy + yy, .5, .5, v < -r2 * .3 ? lfL : Math.abs(u) < .6 ? lfD : lf); } }
  // art books stacked on the floor
  [['#c8302a', 26], ['#e8e0d0', 24], ['#2a4a6a', 27], ['#d8a83a', 22]].forEach(([c, w], i) => { R(86 + (i % 2) * 2, 218 - i * 3, w, 3, K(c)); R(86 + (i % 2) * 2, 218 - i * 3, w, .5, K(mixHex(c, '#ffffff', .3))); });
  // a round side table by the chair: a sake set (tokkuri and two ochoko) and a stick of incense (its smoke drifts, see frame)
  R(300, 212, 24, 3, K('#e8e4dc')); R(300, 212, 24, 1, K('#f6f4ee')); R(310, 215, 3, 12, K('#5a4030')); R(304, 226, 15, 2, K('#5a4030'));
  R(303, 206, 5, 6, K('#ece6d8')); R(304, 204.5, 3, 1.5, K('#ece6d8')); R(304.5, 207, 2, .5, K('#3a5a8a'));                                    // tokkuri with a blue band
  R(310, 209.5, 3, 2.5, K('#ece6d8')); R(314, 209.5, 3, 2.5, K('#ece6d8'));
  R(318, 210.5, 4, 1.5, K('#6a5a50')); R(319.5, 205, .5, 5.5, K('#8a5a3a'));                                                                    // incense holder and stick
  // slippers by the rug (indoor slippers, shoes stay at the genkan)
  R(66, 256, 9, 4, K('#6a5a50')); R(77, 257, 9, 4, K('#6a5a50')); R(66, 256, 9, 1, K('#8a7a70')); R(77, 257, 9, 1, K('#8a7a70'));
  // an open book and reading glasses on the kotatsu
  R(118, 215, 14, 6, K('#f2ece0')); R(124.5, 215, 1, 6, K('#c8c0b0')); for (let y = 216; y < 220; y += 1.5) { R(119, y, 5, .5, K('#a8a090')); R(126, y, 5, .5, K('#a8a090')); }
  R(134, 218, 3, 2, K('#2a2420')); R(138, 218, 3, 2, K('#2a2420')); R(137, 218.5, 1, .5, K('#2a2420'));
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
function lampGlow(cx, cy, rad, alpha) {                                                // smooth falloff: a dithered glow read as a grey box on phones
  const g = C.g; g.save(); g.translate(cx, cy); g.scale(1.3, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad); gr.addColorStop(0, `rgba(255,198,124,${alpha * .7})`); gr.addColorStop(.45, `rgba(255,198,124,${alpha * .22})`); gr.addColorStop(1, 'rgba(255,198,124,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rad, 0, Math.PI * 2); g.fill(); g.restore();
}
/* fine material texture over the room, in half pixels: wood grain, weave, paper fibre, plaster */
function roomTexture() {
  const n = (x, y, s) => vnoise(x, y, s) - .5, f = (r, g, b, k) => C.mul(r, g, b, 1 + k);
  C.texture(0, 0, W, WY0, (x, y, r, g, b) => f(r, g, b, n(x * 3, y * .4, 2) * .14));                                 // oak slats: grain runs along each slat
  C.texture(0, WY1 + 3, W, H - WY1 - 3, (x, y, r, g, b) => { const plank = Math.floor((y - WY1 - 3) / 8);
    return f(r, g, b, n(x * .25 + plank * 37, y * 3, 1.5) * .18 + (hash(Math.floor(x / 9) + plank * 7, plank) < .03 ? -.12 : 0)); });   // floor planks, grain and the odd knot
  for (const [x0, x1] of [[0, WX0 - 2], [WX1 + 2, W]]) C.texture(x0, WY0, x1 - x0, WY1 - WY0, (x, y, r, g, b) => f(r, g, b, n(x * 4, y * 4, 1) * .05));   // plaster
  C.texture(6, 42, 28, 158, (x, y, r, g, b) => r + g + b > 300 ? f(r, g, b, n(x * 6, y * .8, 1) * .07) : null);         // shoji paper fibre
  C.texture(447, 140, 22, 52, (x, y, r, g, b) => r + g + b > 300 ? f(r, g, b, n(x * 5, y * .7, 1) * .08) : null);       // lantern washi
  C.texture(70, 228, 300, 34, (x, y, r, g, b) => f(r, g, b, (((x * 2) ^ (y * 2)) & 1 ? .035 : -.035) + n(x, y, 4) * .08));   // wool rug weave
  C.texture(120, 230, 160, 32, (x, y, r, g, b) => f(r, g, b, ((x * 2 + y * 2) & 1 ? .05 : -.04)));                          // quilt cotton
  C.texture(112, 222, 176, 10, (x, y, r, g, b) => f(r, g, b, n(x * .3, y * 4, 1.5) * .16));                                   // kotatsu top
  C.texture(150, 205, 90, 10, (x, y, r, g, b) => f(r, g, b, n(x * .3, y * 4, 1.5) * .16));                                    // credenza
  C.texture(326, 207, 72, 40, (x, y, r, g, b) => f(r, g, b, (((x * 2) & 1) ? .04 : -.03) + n(x * 2, y * 2, 2) * .06));        // linen chair
}

function build(lt) {
  twink = []; roads = [[40, -1.3], [178, -.35], [300, .6], [470, 1.6]]; beacons = []; plumes = [];
  // sun path fitted to late December from here: sets behind the ridge at ~241 deg, left of Fuji
  const sky = C.sky({moon: [380, 36], horizon: HZ, stars: 60, sunFrom: -730, sunTo: bx(241.5), sunLow: 100, sunHigh: 303});
  const clouds = C.clouds([[110, 30, 110, 3], [300, 48, 120, 3], [440, 22, 90, 3], [220, 64, 80, 2]], 23);
  const [mc, mx] = mk(), [fc, fx] = mk(), [vc, vx] = mk(), [rc, rx] = mk(), r = rng32(71);
  C.g = mx; mountains(lt);
  C.g = fx; city(r, 1, 13); expressway();                                       // far city and the expressway deck
  C.g = vx; city(r, 14, 17); landmarks(r); tokyoTower(lt); city(r, 18, 24); zojoji();
  if (lt.dark > .35) roads.forEach(([x0, sl]) => { for (let y = HZ + 6; y < WY1; y += 1.5 + (y - HZ) * .05) { const f = (y - HZ) / 100, x = x0 + (y - HZ) * sl;   // street lamps on both kerbs
    for (const side of [-1, 1]) { const lx = x + side * (1.2 + 2.6 * f); vx.globalAlpha = .25; R(lx - .5, y - .5, 1.5, 1.5, '#ffbe78'); vx.globalAlpha = 1; R(lx, y, .5, .5, '#ffd9a0'); } } });
  if (lt.dark > .3) { const sg = sky.getContext('2d'), gr = sg.createLinearGradient(0, HZ - 34, 0, HZ + 4);                    // city glow on the haze
    gr.addColorStop(0, 'rgba(255,170,120,0)'); gr.addColorStop(1, `rgba(255,170,120,${.22 * lt.dark})`); sg.fillStyle = gr; sg.fillRect(0, HZ - 34, W, 38); }   // nearer rows hide the tower's foot
  C.g = rx; const lamp = room(lt); roomTexture();
  if (lamp) { lampGlow(458, 166, 62, .32 * lt.dark); lampGlow(460, 60, 22, .25 * lt.dark); }   // floor lantern, picture light
  return {sky, clouds, far: mc, mid: fc, view: vc, room: rc, twink, roads, beacons, cranes, plumes};
}

/* ---------- animation ---------- */
const CAR_DAY = ['#f4f2ee', '#c8ccd4', '#2a2c34', '#b83a30', '#3a5a8a', '#e8c040', '#d8d4cc'];
function frame(t, S) {
  const main = C.g, night = C.LT.dark > .5, d = C.LT.dark;
  main.save(); main.beginPath(); main.rect(WX0, WY0, WX1 - WX0, WY1 - WY0); main.clip();
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.002) % W), 0);
  main.drawImage(S.far, 0, 0);
  for (let i = 0; i < 3; i++) { const p = ((t * 0.004 + i * 330) % 900) / 900, x = 20 + p * 470, y = 26 + i * 9 + p * 34;   // jets descending toward Haneda, day and night
    if (night) { if (((t / 500 + i) | 0) % 2) R(x, y, .5, .5, '#ff5a5a'); R(x + .5, y, .5, .5, '#f4f6ff'); }
    else { R(x, y, 2.5, .5, K('#e8eaf0')); R(x + .5, y - .5, .5, .5, K('#e8eaf0')); R(x + 1.5, y + .5, .5, .5, K('#a8acb8')); } }
  { const p = ((t * 0.003) % 1400) / 1400, x = WX1 - p * 520, y = 70 + Math.sin(t / 900) * 2;                         // a helicopter crossing now and then
    if (x > WX0) { R(x, y, 1.5, 1, K('#3a3a44')); R(x + 1.5, y + .5, 2, .5, K('#3a3a44')); R(x - 1 + ((t / 40) | 0) % 2, y - .5, 3, .5, K('#5a5a64')); if (((t / 400) | 0) % 2) R(x, y + 1, .5, .5, '#ff4a4a'); } }
  C.birds(t, 4, 56);
  main.drawImage(S.mid, 0, 0);
  for (let lane = 0; lane < 2; lane++) for (let k = 0; k < 26; k++) {                                                    // expressway traffic, both ways
    const p = ((t * (lane ? .000045 : .00004) + k / 26 + lane * .013) % 1), x = lane ? WX1 + 4 - p * (WX1 - WX0 + 8) : WX0 - 4 + p * (WX1 - WX0 + 8), y = XY(x) + (lane ? .5 : 0);
    if (hash(k, lane) < .25) continue;
    if (d > .4) { const c = lane ? '#ff5040' : '#fff2c8'; main.globalAlpha = .2; R(x - .5, y - .5, 2, 1.5, c); main.globalAlpha = 1; R(x, y, 1, .5, c); } else R(x, y, 1, .5, K(CAR_DAY[(k * 3 + lane) % CAR_DAY.length])); }
  main.drawImage(S.view, 0, 0);
  S.twink.forEach(([x, y], i) => { if (Math.sin(t / (18000 + (i % 7) * 6000) + i * 2.3) > .8) R(x, y, .5, .5, d > .3 ? '#2a3050' : '#6a7a90'); });
  S.roads.forEach(([x0, s], i) => { for (let k = 0; k < 16; k++) { const toward = k % 2 === 0, sp = .00007 + hash(k, i) * .00006;   // headlights come toward you, tail lights go away
    const p0 = (t * sp + hash(i, k)) % 1, p = toward ? p0 : 1 - p0, y = HZ + 5 + p * p * 92, f = (y - HZ) / 100, x = x0 + (y - HZ) * s + (toward ? 1 : -1) * (.4 + 1.2 * f);
    if (d > .3) { const c = toward ? '#fff1cc' : '#ff4a3a'; main.globalAlpha = .22; R(x - .5, y - .5, 1.5, 1.5, c); main.globalAlpha = 1; R(x, y, .5, .5, c); }
    else R(x, y, .5 + f * .5, .5, K(CAR_DAY[(k + i) % CAR_DAY.length])); } });
  S.plumes.forEach(([x, y, ph]) => { for (let k = 0; k < 6; k++) { const q = ((t / 2600 + ph + k / 6) % 1); main.globalAlpha = .35 * (1 - q);
    R(x + q * 7 + Math.sin(q * 6 + ph) * 1.5, y - q * 12, 1 + q * 2.5, 1 + q * 1.5, d > .5 ? '#5a5e7a' : '#f2f2f6'); } main.globalAlpha = 1; });
  S.cranes.forEach(([x, top], i) => { const sw = Math.sin(t / 7000 + i * 2), c = K('#d8b440');                              // jibs slowly slewing
    for (let k = 0; k < 18; k++) R(x + 1 + sw * k, top - 1.5, .5, .5, c); R(x + 1 - sw * 5, top - 1.5, 1.5, 1, K('#8a8a90')); if (((t / 700) | 0) % 2) R(x + 1 + sw * 17, top - 2, .5, .5, '#ff3b3b'); });
  const pulse = ph => Math.pow(Math.max(0, Math.sin(t * Math.PI / 1100 + ph * 1.4)), 3);                                    // Tokyo's rooftop beacons: slow red pulses in two groups
  S.beacons.forEach(([x, y, ph]) => { const a = pulse(ph); if (a < .05) return; main.globalAlpha = a * (d > .3 ? 1 : .7);
    if (d > .3) { main.globalAlpha = a * .25; R(x - .5, y - .5, 1.5, 1.5, '#ff4a3a'); main.globalAlpha = a; } R(x, y, .5, .5, '#ff3a30'); main.globalAlpha = 1; });
  { const a = pulse(0); if (a > .05) { main.globalAlpha = a; R(TX - .25, TTOP - 1, .5, 1, '#ff3b3b'); R(TX - 3.5, TTD - 2, .5, .5, '#ff3b3b'); R(TX + 3, TTD - 2, .5, .5, '#ff3b3b'); main.globalAlpha = 1; } }
  if (C.LT.sunUp && !night) { const gy = 50 + ((t / 40) % 220); if (gy < 168) { main.globalAlpha = .35; R(bx(259) - 11, gy, 22, 2, '#fff6e0'); main.globalAlpha = 1; } }   // sun glint sliding down the glass tower
  main.restore();
  main.drawImage(S.room, 0, 0);
  for (let k = 0; k < 6; k++) { const q = (t / 2400 + k / 6) % 1; C.g.globalAlpha = .35 * (1 - q); R(319.5 + Math.sin(q * 7 + t / 900) * 1.5 * q, 204.5 - q * 13, .5, 1, '#e8e4ee'); } C.g.globalAlpha = 1;   // incense smoke
  const a = t / 300; R(172 + Math.cos(a) * 3, 192 + Math.sin(a), .5, .5, '#d8c8a0');                                       // record spinning
  for (let i = 0; i < 5; i++) { const k = ((t / 90) + i * 6) % 26; R(208 + Math.sin(t / 300 + i) * 2, 204 - k, .5, .5, 'rgba(255,255,255,' + (.55 - k / 50) + ')'); }   // steam from the teapot
  // the cat asleep on the kotatsu: breathing, the odd tail flick
  const cat = K('#d8884a'), catL = K('#f0a868'), breathe = Math.sin(t / 900) > 0 ? .5 : 0, tail = Math.sin(t / 1400) > .7;
  R(240, 222 - breathe, 26, 8 + breathe, cat); R(240, 222 - breathe, 26, 1.5, catL); R(262, 218, 8, 7, cat); R(263, 216, 2, 2, cat); R(268, 216, 2, 2, cat); R(266, 221, 3, .5, K('#3a2418'));
  R(263.5, 216.5, 1, 1, K('#f0b0a0')); R(268.5, 216.5, 1, 1, K('#f0b0a0'));                                                    // inner ears
  for (let i = 0; i < 5; i++) R(243 + i * 4.5, 223 - breathe, 1.5, .5, mixHex(cat, '#7a3a18', .5));
  if (tail) { R(232, 222, 9, 2, cat); R(230, 219, 3, 4, cat); } else R(228, 227, 13, 2, cat);
}
Scenes.register('tower', {
  name: 'Tokyo Tower & Fuji', jp: '東京タワー', place: 'Tokyo', build, frame, init: () => ({}), area: 'tokyo',
  hot: [{x: TX - 14, y: TTOP, w: 28, h: TBASE - TTOP, name: 'Tokyo Tower', q: 'tokyo tower'}, {x: FXX - 60, y: FPK - 4, w: 54, h: 40, name: 'Mt. Fuji', q: 'fuji'},
    {x: bx(259) - 12, y: 44, w: 24, h: 120, name: 'Azabudai Hills', q: 'azabudai'}, {x: bx(242.5) - 22, y: 176, w: 44, h: 20, name: 'Zojoji', q: 'tokyo tower'}]
});
})();
