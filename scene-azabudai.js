/* Azabudai Hills apartment: a cozy high-floor living room with a floor-to-ceiling window, Tokyo Tower close by
   (it stands a short walk from Azabudai Hills), the city running to Tokyo Bay. Winter nights the tower wears its warm
   orange Landmark Light. Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, T, mk, rng32, mixHex, litP, clamp, dith} = C;
const WIN = {x: 52, y: 14, w: 380, h: 184}, TX = 318, HORIZON = 150;
let twink, cars;
function city(r) {
  // Tokyo Bay strip on the horizon, then layers of city getting closer and lower in the frame
  R(0, HORIZON - 8, W, 6, C.tone('#8aa4c4', '#d49a8a', '#1c2a4a')); R(0, HORIZON - 8, W, 1, C.tone('#c8d6e6', '#f4c0a0', '#2a3a5a'));
  for (let x = 380; x < 470; x++) { const y = HORIZON - 9 - Math.sin((x - 380) / 90 * Math.PI) * 4; R(x, y, 1, 1, K('#d8dce4')); }     // a suspension bridge across the bay
  const layers = [[HORIZON - 4, 6, 14, '#7a88a6', '#8a7a9a', '#20203e'], [HORIZON, 10, 22, '#6a7896', '#7a6a8a', '#1a1a36'], [HORIZON + 8, 18, 34, '#5a6884', '#6a5a7a', '#16162e']];
  layers.forEach(([base, minH, maxH, d, w2, n], li) => { const col = C.tone(d, w2, n);
    for (let x = 0; x < W;) { const bw = 6 + (r() * 14 | 0), bh = minH + r() * (maxH - minH), top = base - bh; R(x, top, bw, H - top, col);
      for (let y = top + 2; y < base + 30; y += 3) for (let xx = x + 1; xx < x + bw - 1; xx += 2) if (r() < litP() * (.4 + li * .2)) { R(xx, y, 1, 1, r() < .7 ? '#ffd890' : '#dfeaff'); if (r() < .03) twink.push([xx, y]); }
      if (r() < .15 && li === 2) { R(x + bw / 2, top - 6, 1, 6, col); } x += bw + (r() < .3 ? 2 : 0); } });
  // a lit road snaking through
  for (let x = 0; x < W; x++) { const y = 176 + Math.sin(x / 70) * 6; R(x, y, 1, 2, K('#3a3a48')); if (x % 9 === 0) cars.push([x, y]); }
}
function tokyoTower() {
  // lattice tower: see-through crosshatch, orange and white bands, main deck and top deck
  const night = C.LT.dark > .45, orange = night ? '#ff9a3a' : K('#e8502a'), white = night ? '#ffd8a0' : K('#eeeae4'), steel = night ? '#c86a2a' : K('#a8402a');
  const halfW = y => y < 30 ? 1 : y < 64 ? 2 + (y - 30) * .07 : y < 100 ? 5 + (y - 64) * .16 : 11 + Math.pow((y - 100) / 100, 1.6) * 60;
  R(TX, 4, 1, 26, white);                                                                                    // antenna
  for (let y = 30; y < WIN.y + WIN.h; y++) { const hw = halfW(y), band = Math.floor((y - 30) / 14) % 2 ? white : orange;
    for (let x = Math.round(TX - hw); x <= Math.round(TX + hw); x++) {
      const edge = x <= TX - hw + 1 || x >= TX + hw - 1, lat = ((x + y) & 3) === 0 || ((x - y) & 3) === 0;
      if (y > 112 && Math.abs(x - TX) < (y - 112) * .5 && Math.abs(x - TX) > 2 && !edge) { if (lat && ((x + y) & 7) === 0) R(x, y, 1, 1, steel); continue; }   // open arch between the legs
      if (edge || lat) R(x, y, 1, 1, edge ? band : mixHex(band, steel, .35)); } }
  const deck = (y, hw, h) => { R(TX - hw, y, hw * 2 + 1, h, night ? '#3a2a24' : K('#d8d4cc')); for (let x = TX - hw + 1; x < TX + hw; x += 2) R(x, y + 1, 1, h - 2, night ? '#ffe0a0' : K('#7a8aa8')); R(TX - hw - 1, y - 1, hw * 2 + 3, 1, orange); R(TX - hw - 1, y + h, hw * 2 + 3, 1, orange); };
  deck(60, 4, 4); deck(96, 9, 6);
  if (night) { const [gc, gx] = mk(), img = gx.createImageData(W, H), px = img.data;                       // Landmark Light glow
    for (let y = 20; y < 200; y++) for (let x = TX - 70; x < TX + 70; x++) { const d = Math.abs(x - TX) - halfW(y); if (d > 0 && d < 10 && dith(x, y, (1 - d / 10) * .6)) { const o = (y * W + x) * 4; px[o] = 255; px[o + 1] = 150; px[o + 2] = 60; px[o + 3] = 255; } }
    gx.putImageData(img, 0, 0); C.g.globalAlpha = .45; C.g.drawImage(gc, 0, 0); C.g.globalAlpha = 1; }
}
function room(r) {
  const d = C.LT.dark, lampOn = d > .3;
  const wall = C.tone('#d8cdbc', '#c8a890', '#2a2230'), wallD = mixHex(wall, '#000000', .25), wood = C.tone('#9a6a44', '#8a5a3a', '#3a2a24'), woodD = mixHex(wood, '#000000', .3);
  // walls around the window, ceiling, floor
  R(0, 0, W, WIN.y, wallD); R(0, 0, WIN.x, H, wall); R(WIN.x + WIN.w, 0, W - WIN.x - WIN.w, H, wall);
  R(WIN.x - 4, WIN.y - 4, WIN.w + 8, 4, K('#2a2626')); R(WIN.x - 4, WIN.y + WIN.h, WIN.w + 8, 4, K('#2a2626'));
  for (const x of [WIN.x - 4, WIN.x + 124, WIN.x + 252, WIN.x + WIN.w]) R(x, WIN.y - 4, 4, WIN.h + 8, K('#2a2626'));      // mullions
  R(0, 202, W, H - 202, wood); for (let y = 206; y < H; y += 7) R(0, y, W, 1, woodD); for (let y = 202, k = 0; y < H; y += 7, k++) for (let x = (k % 3) * 40; x < W; x += 120) R(x, y, 1, 7, woodD);
  if (d < .5) for (let x = WIN.x; x < WIN.x + WIN.w; x += 2) R(x + (x >> 3) % 4, 206, 2, 30, mixHex(wood, '#fff2d8', .18 * (1 - d)));    // daylight on the floor
  // rug
  R(90, 236, 280, 26, C.tone('#c8b8a0', '#b89a80', '#3a3036')); for (let x = 96; x < 364; x += 8) R(x, 240, 4, 18, C.tone('#b4a28a', '#a6886e', '#342a30'));
  // bookshelf, left wall
  R(4, 60, 42, 142, K('#5a4030')); for (let s = 0; s < 5; s++) { const y = 66 + s * 27; R(6, y + 22, 38, 3, K('#3a2a20'));
    for (let x = 8; x < 42;) { const bw = 2 + (r() * 3 | 0), bh = 14 + (r() * 7 | 0); R(x, y + 22 - bh, bw, bh, K(['#8a3a34', '#3a5a7a', '#c8a050', '#4a6a4a', '#d8d0c0', '#6a4a7a'][r() * 6 | 0])); x += bw + (r() < .2 ? 3 : 0); } }
  // monstera in a pot
  R(70, 186, 18, 16, K('#c8c0b0')); R(70, 186, 18, 2, K('#e8e0d0'));
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .32, len = 30 + r() * 14, ex = 79 + Math.cos(a) * len, ey = 186 + Math.sin(a) * len;
    C.line(79, 186, ex, ey, K('#2e5a36')); for (let k = -3; k <= 3; k++) for (let j = -2; j <= 2; j++) if (k * k + j * j * 2 < 10 && (k + j) % 3) R(ex + k, ey + j, 1, 1, K(i % 2 ? '#3e7a46' : '#4e8a52')); }
  // low sofa with cushions and a throw, coffee table, sleeping cat
  const sofa = C.tone('#6a7a8a', '#6a6a7a', '#2a2e3a'), sofaD = mixHex(sofa, '#000000', .3);
  R(110, 206, 190, 30, sofa); R(110, 194, 190, 14, sofaD); R(104, 200, 12, 36, sofaD); R(294, 200, 12, 36, sofaD); R(116, 234, 6, 4, K('#2a2020')); R(288, 234, 6, 4, K('#2a2020'));
  R(124, 198, 22, 14, C.tone('#e8a060', '#e09058', '#5a3a2a')); R(260, 198, 22, 14, C.tone('#d8d0c0', '#d0b8a0', '#3a3436')); R(230, 206, 40, 20, C.tone('#b84a3a', '#a8442e', '#3a2026'));
  const cat = K('#d8884a'); R(178, 202, 18, 6, cat); R(192, 199, 6, 5, cat); R(193, 198, 1, 1, cat); R(196, 198, 1, 1, cat); R(174, 205, 6, 2, cat); R(184, 203, 8, 1, mixHex(cat, '#ffffff', .3));
  R(160, 240, 110, 6, K('#3a2a22')); R(164, 246, 4, 14, K('#2a1e18')); R(262, 246, 4, 14, K('#2a1e18'));
  R(186, 234, 6, 6, K('#e8e4dc')); R(200, 235, 6, 5, K('#e8e4dc')); R(220, 236, 18, 4, K('#6a8a5a'));                       // tea and a book
  // floor lamp, right
  R(400, 110, 2, 92, K('#2a2626')); R(392, 200, 18, 3, K('#2a2626')); R(388, 98, 26, 14, lampOn ? '#ffe2b0' : K('#e8dccc')); R(388, 98, 26, 2, K('#c8b8a0'));
  return lampOn;
}
function build() {
  twink = []; cars = [];
  const sky = C.sky({moon: [140, 34], horizon: HORIZON, stars: 60, sunFrom: 380, sunTo: 60}), clouds = C.clouds([[110,30,110,3],[300,46,120,3],[440,22,90,3]], 23);
  const [vc, vx] = mk(), [rc, rx] = mk();
  C.g = vx; const r = rng32(71); city(r); tokyoTower();
  C.g = rx; const lamp = room(r);
  if (lamp) { const [gc, gx] = mk(), img = gx.createImageData(W, H), px = img.data;                          // warm lamp pool
    for (let y = 0; y < H; y++) for (let x = 200; x < W; x++) { const q = Math.hypot((x - 401) * .8, (y - 120) * 1.1) / 110; if (q < 1 && dith(x, y, (1 - q) * .55)) { const o = (y * W + x) * 4; px[o] = 255; px[o + 1] = 196; px[o + 2] = 120; px[o + 3] = 255; } }
    gx.putImageData(img, 0, 0); C.g.globalAlpha = .28 * C.LT.dark; C.g.drawImage(gc, 0, 0); C.g.globalAlpha = 1; }
  return {sky, clouds, view: vc, room: rc, twink, cars, lamp};
}
function frame(t, S) {
  const main = C.g, night = C.LT.dark > .5;
  main.save(); main.beginPath(); main.rect(WIN.x, WIN.y, WIN.w, WIN.h); main.clip();
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.002) % W), 0); C.birds(t, 2, 70);
  main.drawImage(S.view, 0, 0);
  S.twink.forEach(([x, y], i) => { if (((t / 800 + i) | 0) % 5 === 0) R(x, y, 1, 1, '#2a3050'); });
  S.cars.forEach(([x, y], i) => { const k = ((t / 60 + i * 7) | 0) % 40; if (k < 3) R(x + k, y, 1, 1, i % 2 ? '#fff2c0' : '#ff5a4a'); });
  if (((t / 900) | 0) % 2) R(TX, 3, 1, 2, '#ff3b3b');                                                             // aircraft warning light
  if (night) { const px = (t * 0.012) % (W + 40) - 20; if (((t / 400) | 0) % 2) R(px, 24, 1, 1, '#ff5a5a'); R(px + 2, 24, 1, 1, '#dfeaff'); }      // a plane far off
  if (night) { main.globalAlpha = .07; R(WIN.x, WIN.y, WIN.w, WIN.h, '#ffd8a0'); main.globalAlpha = 1; }                 // faint reflection of the room
  main.restore();
  main.drawImage(S.room, 0, 0);
  for (let i = 0; i < 3; i++) { const k = ((t / 90) + i * 9) % 26; R(188 + Math.sin(t / 300 + i) * 2, 232 - k, 1, 1, 'rgba(255,255,255,' + (.5 - k / 60) + ')'); }   // tea steam
}
Scenes.register('azabudai', {
  name: 'Azabudai Hills', jp: '麻布台', place: 'Tokyo', build, frame, init: () => ({}),
  hot: [{x: TX - 30, y: 4, w: 60, h: 190, name: 'Tokyo Tower', q: 'tokyo tower'}]
});
})();
