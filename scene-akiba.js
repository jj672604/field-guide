/* Akihabara: Electric Town at the Chuo-dori crossing, the Chuo-Sobu line on its brick viaduct.
   Ported from the vault prototype (10 Projects/Prototypes/Akihabara Scene.html). Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, T, line, wire, mk, rng32, mixHex, hexRGB, litP, warmLit} = C;
/* ---------- buildings ---------- */
const PALS = [{m:'#c8664a',l:'#e48a62',d:'#8e4448'},{m:'#d9b79a',l:'#f2d3b2',d:'#a98577'},{m:'#4a5b7a',l:'#6a7ea0',d:'#2e3858'},
  {m:'#9a8aa8',l:'#b9a8c4',d:'#6c5c80'},{m:'#e0884a',l:'#f6a864',d:'#a85a3e'},{m:'#8a5a6a',l:'#aa7a88',d:'#5a3848'}];
const VTXT = ['ラーメン','カラオケ','ゲーム','パチンコ','居酒屋','書店','電気','メイド','免税','喫茶'];
const NEON = ['#ff4a5a','#4af0ff','#ffe14a','#ff6ad5','#6aff9a','#ffa13a'];
let twink, blink, neons, bulbRow;
function windowsGrid(x, y, w, h, pal, r, o = {}) {
  const cw = o.cw || 7, ch = o.ch || 9, ww = o.ww || 4, wh = o.wh || 5, LIT = litP();
  const cols = Math.floor((w - 4) / cw), rows = Math.floor((h - 4) / ch), ox = x + Math.floor((w - cols * cw) / 2) + 1, oy = y + 3;
  for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
    const wx = ox + c * cw, wy = oy + rr * ch, lit = r() < LIT;
    if (lit) { R(wx, wy, ww, wh, r() < .5 ? '#ffd27a' : '#ffb85e'); R(wx, wy + wh, ww, 1, K(pal.d)); if (r() < .06) twink.push([wx, wy, ww, wh, r() * 9]); }
    else { const refl = r() < .3 * C.LT.warm, sky = C.LT.dark < .3 && !refl && r() < .35;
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
  if (C.LT.warm > .3 && C.LT.dark < .75) { R(x + w - 1, top, 1, h, '#ffb27a'); R(x, top, w, 1, '#ffc896'); }
  for (let yy = top + 8; yy < bottom; yy += 9) if (r() < .5) R(x + 2, yy + 7, w - 4, 1, K(pal.d));
  windowsGrid(x + 2, top + 5, w - 4, h - 6, pal, r);
  rooftop(x, top, w, pal, r);
  if (r() < .45) { const hh = 28 + r() * 30 | 0; vSign(x + w - 5, top + 14 + r() * 10 | 0, hh, VTXT[r() * VTXT.length | 0], NEON[r() * 6 | 0], r); }
}
function farSkyline(r) {
  const tone = (day, warm, night) => mixHex(mixHex(day, warm, C.LT.warm), night, C.LT.dark);
  const A = tone('#98a4bc', '#8a739f', '#1b1840'), rim = tone('#b6c0d4', '#b196b6', '#2e2a60'), dk = tone('#7c88a2', '#6e5c88', '#13112f');
  let x = -6; while (x < W) { const w = 14 + r() * 26 | 0, h = 50 + r() * 80 | 0, top = 190 - h;
    R(x, top, w, h, A); R(x, top, w, 2, rim); R(x + w - 2, top, 2, h, dk);
    if (h > 100) { R(x + 3, top - 8, w - 6, 8, A); R(x + 3, top - 8, w - 6, 1, rim); const ax = x + w / 2 | 0; R(ax, top - 20, 1, 12, A); blink.push([ax, top - 21]); }
    for (let yy = top + 5; yy < 186; yy += 5) for (let xx = x + 3; xx < x + w - 3; xx += 4) if (r() < .12 + .38 * C.LT.dark) R(xx, yy, 1, 2, '#ffd8a0');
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
  const cars = 6, cw = 62, [c] = mk(cars * cw, 26); C.g = c.getContext('2d'); const r = rng32(21), win = C.LT.dark > .5 ? '#ffe29a' : '#ffeab0';
  for (let i = 0; i < cars; i++) { const ox = i * cw + 1;
    R(ox, 2, cw - 2, 20, K('#d6dae6')); R(ox, 2, cw - 2, 2, K('#eef0f8')); R(ox, 2, cw - 2, 1, '#ffffff');
    R(ox, 15, cw - 2, 4, '#f2c200'); R(ox, 15, cw - 2, 1, '#ffe060');   // Chuo-Sobu local line: yellow stripe R(ox, 19, cw - 2, 3, K('#8a90a8'));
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
    for (let c = 0; c < 14; c++) { const lit = r() < litP(); R(x + 5 + c * 4, y + 1, 3, 6, lit ? '#ffd27a' : (r() < .4 * C.LT.warm ? '#d08a78' : C.LT.dark < .3 && r() < .3 ? '#9ab0cc' : K('#46567e'))); if (lit && r() < .1) twink.push([x + 5 + c * 4, y + 1, 3, 6, r() * 9]); }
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
  R(x, top, w, H - top, K('#c4482e')); R(x, top, 3, H - top, K('#ee7a58')); R(x + w - 4, top, 4, H - top, K('#7a2a2a'));   // Radio Kaikan, at the Electric Town exit
  for (let y = top + 26; y < 190; y += 12) for (let xx = x + 4; xx < x + w - 6; xx += 14) { R(xx, y, 13, 11, K('#b43a2a')); R(xx, y, 13, 1, K('#e0674a')); R(xx, y, 1, 11, K('#e0674a')); R(xx + 12, y, 1, 11, K('#7a2a2a')); R(xx, y + 10, 13, 1, K('#7a2a2a'));
    if (r() < .1 + .3 * C.LT.dark) R(xx + 3, y + 3, 7, 5, '#ffd27a'); }
  R(x, top, w, 26, K('#d8262a')); R(x, top, w, 2, K('#ff7a5a')); R(x, top + 24, w, 2, K('#6a1a1a'));
  T('ラジオ会館', x + 14, top + 4, '#ffd800', 14, true, false, K('#6a1a1a')); neons.push([x + 4, top + 3, w - 8, 16, '#ffd800']);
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
  const a = hexRGB(K('#463e56')), b = hexRGB(K('#3a3448')), img = C.g.createImageData(W, H - 236), px = img.data;
  for (let y = 236; y < H; y++) for (let x = 0; x < W; x++) { const c = ((x * 7 + y * 13) % 23 === 0) ? a : b, o = ((y - 236) * W + x) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; }
  C.g.putImageData(img, 0, 236);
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

function build() {
  twink = []; blink = []; neons = []; bulbRow = [];
  const sky = C.sky({moon: [410, 38]}), clouds = C.clouds([[60,36,120,6],[210,62,150,5],[360,28,110,5],[430,84,90,4],[140,100,130,4],[300,112,120,4]]), bk = mk(), fr = mk();
  C.g = bk[1]; const r = rng32(3); farSkyline(r); midSkyline(r); viaduct(r);
  const train = trainSprite();
  C.g = fr[1]; const r2 = rng32(9); leftTower(r2); rightTower(r2); street(); tree(r2);
  const p1 = pole(118), p2 = pole(318), col = K('#241a2c');
  p1.forEach(([x, y], i) => wire(x, y, p2[i][0], p2[i][1], 5 + i, col));
  wire(p1[0][0], p1[0][1], 84, 112, 4, col); wire(p1[1][0], p1[1][1], 84, 120, 5, col); wire(p2[2][0], p2[2][1], 368, 112, 4, col); wire(p2[4][0], p2[4][1], 368, 124, 5, col);
  C.glow(neons);
  return {sky, clouds, back: bk[0], front: fr[0], train, twink, blink, bulbs: bulbRow};
}
function frame(t, S, st, step) {
  const main = C.g, night = C.LT.dark > .5;
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.004) % W), 0); C.birds(t);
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
  main.save(); main.beginPath(); main.rect(sx, sy, sw, sh); main.clip(); T('ゲーム', sx + ((sw * 2 - (ph * 30) % (sw * 2 + 30)) - 30 | 0), sy + 4, '#ffffff', 9, true); main.restore();
  st.people.forEach((p, i) => { if (step) { p.x += p.v * 16; if (p.x > W + 8) p.x = -8; if (p.x < -8) p.x = W + 8; } C.person(p.x, 222, p.c, t, i); });
  st.cars.forEach(c => { if (step) { c.x += c.v * 16; if (c.x < -70) c.x = W + 40; if (c.x > W + 70) c.x = -40; } const x = c.x | 0, y = c.y;
    R(x, y, c.w, 10, K(c.c)); R(x + 4, y - 6, c.w - 10, 7, K(c.c)); R(x + 6, y - 5, c.w - 14, 5, K('#2a3a58')); R(x + 3, y + 9, 6, 3, K('#1a1420')); R(x + c.w - 9, y + 9, 6, 3, K('#1a1420'));
    R(c.v < 0 ? x : x + c.w - 2, y + 3, 2, 3, '#fff6c0'); R(c.v < 0 ? x + c.w - 2 : x, y + 3, 2, 3, '#ff3a3a');
    if (night) { main.globalAlpha = .35; R(c.v < 0 ? x - 8 : x + c.w, y + 3, 8, 3, '#fff6c0'); main.globalAlpha = 1; } });
}
Scenes.register('akiba', {
  name: 'Akihabara', jp: '秋葉原', place: 'Tokyo', build, frame,
  init: () => ({people: [{x: 30, v: .012, c: '#3a5a8a'}, {x: 140, v: -.01, c: '#8a3a4a'}, {x: 260, v: .015, c: '#3a3a3a'}, {x: 400, v: -.013, c: '#5a7a4a'}, {x: 210, v: .009, c: '#a07a3a'}],
                cars: [{x: 480, v: -.055, y: 244, c: '#e8e0d0', w: 30}, {x: -60, v: .04, y: 258, c: '#3a5a9a', w: 24}]}),
  hot: [{x: 368, y: 44, w: 112, h: 196, name: 'Radio Kaikan', q: 'akihabara'}, {x: 0, y: 18, w: 88, h: 222, name: 'Electric Town', q: 'akihabara'},
        {x: 94, y: 188, w: 270, h: 40, name: 'Under the tracks', type: 'food'}, {x: 0, y: 140, w: 480, h: 40, name: 'Chuo-Sobu Line', q: 'suica'}]
});
})();
