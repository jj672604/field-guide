/* Shibuya Scramble Crossing from above (the view from the Dogenzaka side): QFRONT and its big screen, the neighbouring
   screens, Shibuya Scramble Square with the SHIBUYA SKY deck, the orange Ginza Line pulling into the station, and the
   crossing itself on a real signal cycle: traffic, then everyone crosses at once, diagonals included. Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, T, mk, rng32, mixHex, litP} = C;
let neons, twink;
const STREET = 170;
function windows(x, y, w, h, r, cw = 5, ch = 6) {
  for (let yy = y + 2; yy < y + h - 3; yy += ch) for (let xx = x + 2; xx < x + w - 3; xx += cw) {
    const lit = r() < litP(); R(xx, yy, cw - 2, ch - 3, lit ? (r() < .5 ? '#ffe2a0' : '#fff0c8') : K(C.LT.dark < .3 && r() < .4 ? '#9ab4d4' : '#3a4664'));
    if (lit && r() < .05) twink.push([xx, yy, cw - 2, ch - 3, r() * 9]); }
}
function block(x, top, w, col, r, opt = {}) {
  R(x, top, w, STREET - top, K(col)); R(x, top, w, 2, K(mixHex(col, '#ffffff', .25))); R(x + w - 2, top, 2, STREET - top, K(mixHex(col, '#000000', .25)));
  if (C.LT.warm > .3 && C.LT.dark < .75) R(x, top, 1, STREET - top, '#ffb27a');
  windows(x, top + 3, w, STREET - top - 14, r, opt.cw, opt.ch);
}
function backdrop(r) {
  const far = C.tone('#9aa8c0', '#9a82a6', '#1e1c42');
  for (let x = 0; x < W; x += 9 + (r() * 10 | 0)) { const h = 40 + r() * 60; R(x, STREET - h - 20, 14 + r() * 10, h + 20, far); }
  // Shibuya Scramble Square: slim glass tower with the open-air SHIBUYA SKY deck on top
  const gx = 296, gw = 44, top = 10, glass = K(C.tone('#7a96bc', '#a08aa8', '#2a3460'));
  R(gx, top + 14, gw, STREET - top, glass); for (let x = gx + 3; x < gx + gw; x += 5) R(x, top + 14, 1, STREET - top, K('#4a5e86'));
  for (let y = top + 18; y < STREET; y += 4) R(gx, y, gw, 1, K('#5a6e96'));
  if (C.LT.dark > .3) for (let y = top + 18; y < STREET; y += 4) for (let x = gx + 1; x < gx + gw - 1; x += 5) if (r() < litP() * .7) R(x, y + 1, 3, 2, '#dfeaff');
  R(gx - 3, top + 6, gw + 6, 8, K('#2a3048')); R(gx - 4, top + 4, gw + 8, 2, K('#8a9ab8')); R(gx - 4, top + 14, gw + 8, 1, K('#8a9ab8'));
  if (C.LT.dark > .45) { for (let x = gx - 3; x < gx + gw + 3; x += 3) R(x, top + 4, 1, 1, '#fff6d0'); neons.push([gx - 3, top + 6, gw + 6, 8, '#9ad0ff']); }
  R(gx + gw / 2 - 1, top - 6, 2, 10, K('#4a5070'));
  block(348, 52, 40, '#8a92a6', r);  block(388, 74, 34, '#a69a8a', r);                     // Hikarie side
  block(250, 70, 40, '#6a7488', r); block(222, 92, 30, '#b8a890', r);
}
function screen(x, y, w, h, key) { R(x - 2, y - 2, w + 4, h + 4, K('#1a1822')); R(x, y, w, h, '#101a3a'); neons.push([x, y, w, h, '#8ab8ff']); return [x, y, w, h, key]; }
function front(r) {
  // QFRONT: the glass corner building whose whole face is a screen
  R(64, 50, 92, STREET - 50, K('#3a4256')); R(64, 50, 92, 3, K('#9aa4b8'));
  const scr = [screen(72, 62, 76, 56, 'q')];
  R(68, 124, 84, 34, K('#2a3040')); for (let x = 70; x < 150; x += 7) R(x, 126, 5, 28, C.LT.dark > .4 ? '#ffd890' : K('#8aa0bc'));          // café windows
  R(64, 158, 92, 12, K('#4a4a58'));
  // left: building with a second screen and stacked signs
  block(0, 72, 62, '#7a6a7a', r); scr.push(screen(6, 84, 48, 32, 'b'));
  [['カラオケ', '#ff5a8a'], ['TOWER', '#ffd84a'], ['セール', '#4ae0ff']].forEach(([t, c], i) => { R(4 + i * 20, 124, 16, 30, K('#241a2a')); R(5 + i * 20, 125, 14, 28, c); T(t, 7 + i * 20, 126, '#1a1420', 8, true, true); neons.push([5 + i * 20, 125, 14, 28, c]); });
  // right of QFRONT: the third screen building
  block(158, 84, 60, '#8c8070', r); scr.push(screen(164, 96, 46, 28, 'c'));
  // station side with the Ginza Line viaduct
  R(422, 110, 58, STREET - 110, K('#c8c0ae')); R(422, 110, 58, 2, K('#e8e0cc')); for (let x = 426; x < 480; x += 8) R(x, 116, 6, 8, C.LT.dark > .4 ? '#ffe2a0' : K('#8aa0bc'));
  R(300, 130, 180, 6, K('#8a8478')); R(300, 136, 180, 2, K('#4a4640')); for (let x = 306; x < 480; x += 30) R(x, 138, 4, STREET - 138, K('#6a645a'));
  T('渋谷', 436, 150, '#ffffff', 10, true, false, K('#2a2830'));
  return scr;
}
// the crossing, drawn in rough perspective
function street() {
  const asphalt = K('#4a4a52'), side = K('#9a968c'), paint = K('#e6e4dc');
  R(0, STREET, W, H - STREET, asphalt); R(0, STREET, W, 8, side); R(0, STREET + 8, W, 1, K('#2a2a30'));
  for (let x = 0; x < W; x += 3) if (C.hash(x, 7) < .5) R(x, STREET + 9 + (C.hash(x, 9) * 80 | 0), 2, 1, K('#55555e'));
  for (let x = 44; x < 436; x += 8) R(x, 182, 5, 7, paint);                                         // far crosswalk
  for (let x = -6; x < W; x += 15) R(x, 250, 10, 14, paint);                                        // near crosswalk
  for (let y = 192; y < 248; y += 5) { const f = (y - 192) / 56, l = 40 - f * 46, w = 24 + f * 22; R(l, y, w, 3, paint); R(W - l - w, y, w, 3, paint); }
  for (let i = 0; i <= 26; i++) { const f = i / 26, y = 192 + f * 54;                                // the two diagonals
    R(96 + f * 288 - 3, y, 7, 2, paint); R(384 - f * 288 - 3, y, 7, 2, paint); }
  R(0, 264, W, 6, side);
  // Hachiko square trees, near right
  for (let i = 0; i < 6; i++) { const x = 428 + i * 9, y = 252 - (i % 2) * 4; R(x + 3, y, 2, 10, K('#3a2c26')); R(x, y - 8, 9, 8, K(C.tone('#3e6a3a', '#5a5a34', '#1a2a24'))); R(x + 2, y - 10, 5, 2, K(C.tone('#4e7e46', '#6a6a3e', '#22342c'))); }
}
function build() {
  neons = []; twink = [];
  const sky = C.sky({moon: [120, 30], horizon: STREET, stars: 70}), clouds = C.clouds([[80,24,110,4],[260,40,140,4],[420,18,100,3]], 21), [bc, bx] = mk(), [fc, fx] = mk();
  C.g = bx; const r = rng32(31); backdrop(r); const screens = front(r);
  C.g = fx; street();
  C.g = bx; C.glow(neons);
  return {sky, clouds, back: bc, front: fc, screens, twink};
}
// corners where people wait, and the routes between them (straight and diagonal)
const CORNERS = [[48, 178], [432, 178], [20, 262], [460, 262]], ROUTES = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];
const CYCLE = 60000, WALK = 22000;                                                           // 38 s traffic, 22 s scramble
function frame(t, S, st, step) {
  const main = C.g, night = C.LT.dark > .5, cyc = t % CYCLE, walk = cyc > CYCLE - WALK;
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.004) % W), 0); C.birds(t, 3, 40);
  main.drawImage(S.back, 0, 0);
  const gx = 480 - ((t * 0.04) % 340); R(gx, 122, 70, 8, K('#f39700')); R(gx, 124, 70, 2, '#fff2c0'); R(gx, 128, 70, 1, K('#6a4a1a'));   // Ginza Line
  S.screens.forEach(([x, y, w, h, key], i) => { const ph = t / 1000 + i * 2.3, sc = Math.floor(ph / 4) % 3;                         // screen content
    const base = [['#1a2a6a', '#ff4a8a'], ['#3a1a5a', '#4af0ff'], ['#0a3a3a', '#ffe14a']][(sc + i) % 3];
    R(x, y, w, h, base[0]); for (let k = 0; k < h; k += 3) R(x, y + k, w, 1, mixHex(base[0], '#000000', .25));
    const bx2 = x + ((ph * 12) % (w + 20)) - 10; R(bx2, y + h * .3, 10, h * .4, base[1]); R(x + 3, y + h - 7, w - 6, 3, mixHex(base[1], '#ffffff', .4));
    if (key === 'q') T(['渋谷', 'SALE', '新作'][sc], x + 6, y + 6, '#ffffff', 12, true); });
  S.twink.forEach(([x, y, w, h, ph]) => { if (((t / 900 + ph) | 0) % 3 === 0) R(x, y, w, h, K('#3a4664')); });
  main.drawImage(S.front, 0, 0);
  // traffic runs only while the walk signal is red
  st.cars.forEach(c => { if (step && !walk) { c.x += c.v * 16; if (c.x > W + 40) c.x = -60; if (c.x < -60) c.x = W + 40; }
    const x = c.x | 0, y = c.y, s = c.y < 215 ? .8 : 1, w = c.w * s | 0;
    R(x, y - 6 * s, w, 7 * s, K(c.c)); R(x + 3, y - 10 * s, w - 7, 5 * s, K(c.c)); R(x + 4, y - 9 * s, w - 9, 3 * s, K('#2a3a58')); R(x + 2, y, 4, 2, K('#141418')); R(x + w - 6, y, 4, 2, K('#141418'));
    if (c.taxi) R(x + w / 2 - 2, y - 12 * s, 4, 2, '#ffe14a');
    R(c.v > 0 ? x + w - 1 : x, y - 4 * s, 1, 2, '#fff6c0'); if (night) { main.globalAlpha = .3; R(c.v > 0 ? x + w : x - 10, y - 4 * s, 10, 2, '#fff6c0'); main.globalAlpha = 1; } });
  // people: wait at the corners, then flood across when the scramble starts
  if (walk && !st.walking) st.people.forEach(p => { const [a, b] = ROUTES[p.route]; p.from = p.at; p.to = p.at === a ? b : a; p.p = -p.delay; });
  st.walking = walk;
  st.people.forEach((p, i) => {
    if (step && p.to != null && p.p < 1) { p.p += p.v; if (p.p >= 1) { p.at = p.to; p.to = null; } }
    let x, y; const A = CORNERS[p.from ?? p.at], B = CORNERS[p.to ?? p.at], q = C.clamp(p.p ?? 1);
    if (p.to == null) { [x, y] = CORNERS[p.at]; x += p.ox; y += p.oy; } else { x = A[0] + (B[0] - A[0]) * q + p.ox; y = A[1] + (B[1] - A[1]) * q + p.oy * .5; }
    const s = y < 215 ? 5 : 7, bob = ((t / 150 + i) | 0) % 2 && p.to != null;
    R(x, y - s, 2, s - 2, K(p.c)); R(x, y - s - 2, 2, 2, K('#e0b090')); R(x, y - 2, 1, 2 + (bob ? 1 : 0), K('#1e1e26')); R(x + 1, y - 2, 1, 2 + (bob ? 0 : 1), K('#1e1e26'));
    if (p.umb && C.LT.dark > .2) R(x - 2, y - s - 4, 6, 2, K(p.umb)); });
  // walk signal
  R(52, 160, 5, 8, '#141418'); R(53, 161, 3, 3, walk ? '#3a3a3a' : '#ff3a3a'); R(53, 164, 3, 3, walk ? '#4aff9a' : '#2a3a2a');
}
Scenes.register('shibuya', {
  name: 'Shibuya Crossing', jp: '渋谷', place: 'Tokyo', build, frame,
  init: () => { const r = rng32(77), cols = ['#2a2a34', '#3a4a6a', '#6a3a3a', '#c8c0b0', '#4a5a4a', '#8a6a4a', '#d0d0d8'];
    return {walking: false,
      people: Array.from({length: 110}, () => { const route = r() * ROUTES.length | 0; return {route, at: ROUTES[route][r() < .5 ? 0 : 1], ox: (r() - .5) * 26, oy: (r() - .5) * 8, v: .0016 + r() * .0012, delay: r() * .25, c: cols[r() * cols.length | 0], umb: r() < .06 ? '#d03a4a' : null}; }),
      cars: [{x: 40, y: 206, v: .08, w: 26, c: '#2a2a30', taxi: true}, {x: 300, y: 206, v: .08, w: 24, c: '#e8e4dc'}, {x: 200, y: 232, v: -.09, w: 40, c: '#4a8a4a'}, {x: 420, y: 232, v: -.09, w: 26, c: '#1a1a20', taxi: true}, {x: 120, y: 220, v: .07, w: 24, c: '#8a2a2a'}]}; },
  hot: [{x: 64, y: 50, w: 92, h: 120, name: 'QFRONT', q: 'shibuya'}, {x: 290, y: 0, w: 56, h: 170, name: 'Shibuya Sky', q: 'shibuya'}, {x: 0, y: 176, w: 480, h: 90, name: 'Scramble Crossing', q: 'shibuya'}]
});
})();
