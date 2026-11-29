/* Shinjuku, Kabukicho: looking up Ichibangai through the red gate from Yasukuni-dori. Neon stacks both sides,
   the street running to the hotel tower with a monster head on its terrace (a generic kaiju here, not the film character).
   Engine: scene-core.js */
(function () {
const C = Scenes.core, {W, H} = C, {R, K, T, mk, rng32, mixHex, litP} = C;
const VX = 240, VY = 150;                                                    // vanishing point
const NEON = ['#ff4a6a', '#4af0ff', '#ffe14a', '#ff6ad5', '#6aff9a', '#ffa13a', '#a46aff'];
const TXT = ['居酒屋', 'カラオケ', 'ラーメン', '焼肉', 'バー', '寿司', '喫茶', 'ホテル', 'ゲーム', '漫画'];
let neons, twink;
// one side wall: screen x -> depth factor s (1 near, 0 at the vanishing point)
function wall(side, r) {
  const x0 = side < 0 ? 0 : VX + 34, x1 = side < 0 ? VX - 34 : W, cuts = [1, .78, .6, .46, .35, .26, .19, .14];
  const sAt = x => side < 0 ? (VX - x) / VX : (x - VX) / (W - VX);
  const cols = ['#4a3a4a', '#5a4a5a', '#3e3a52', '#6a4a48', '#4a4a5a', '#5a3e4e', '#3a3a48'];
  for (let x = x0; x < x1; x++) { const s = sAt(x), seg = cuts.findIndex(c => s > c) - 1, col = K(cols[(seg + 7) % 7]), top = VY - 300 * s - (seg % 2) * 18 * s, bot = VY + 120 * s;
    R(x, top, 1, bot - top, col);
    for (let f = .1; f < .95; f += .07) { const y = bot - f * (bot - top); if ((x >> 1) % 3 && C.hash(x >> 3, f * 100 | 0) < litP()) R(x, y, 1, Math.max(1, 3 * s), (x >> 3) % 2 ? '#ffd27a' : '#ffe8b0'); } }
  for (let i = 0; i < cuts.length - 1; i++) {                                    // stacked vertical signs on each building
    const s = (cuts[i] + cuts[i + 1]) / 2, x = side < 0 ? VX - s * VX : VX + s * (W - VX), top = VY - 270 * s, n = 2 + (r() * 3 | 0);
    for (let k = 0; k < n; k++) { const w = Math.max(3, 16 * s), h = Math.max(8, 70 * s), sx = x + side * (k * w * .2) - w / 2, sy = top + k * h * 1.05 + 10 * s, c = NEON[r() * NEON.length | 0];
      if (sy + h > VY + 100 * s) break;
      R(sx - 1, sy - 1, w + 2, h + 2, K('#1a1420')); R(sx, sy, w, h, c); neons.push([sx | 0, sy | 0, w | 0, h | 0, c]);
      if (s > .3) T(TXT[r() * TXT.length | 0], sx + (w - 10 * s - 2) / 2, sy + 2, r() < .5 ? '#ffffff' : '#1a1420', Math.max(7, 10 * s | 0), true, true); } }
}
function far(r) {
  // the hotel tower at the end of the street, with the kaiju on its terrace
  const bx = VX - 30, bw = 60, top = 34;
  R(bx, top, bw, VY - top + 4, K('#5a5a6a')); R(bx, top, bw, 2, K('#8a8a9a')); R(bx + bw - 3, top, 3, VY - top, K('#3a3a4a'));
  for (let y = top + 6; y < VY; y += 5) for (let x = bx + 3; x < bx + bw - 4; x += 5) R(x, y, 3, 3, r() < litP() ? '#ffe2a0' : K('#3a4060'));
  R(bx + 6, top + 50, bw - 12, 10, K('#1a1a24')); R(bx + 7, top + 51, bw - 14, 8, '#e8e4dc'); T('HOTEL', bx + 16, top + 50, '#1a1420', 8, true);
  // generic monster head peering over the terrace (pixel map)
  const M = ['....##......', '...####.#...', '..######.#..', '.#########..', '##########o#', '###########.', '.##########.', '..#=#=#=#...', '..########..', '...#####....'];
  const hx = bx - 6, hy = top + 4, body = K('#3a4a3e'), dark = K('#24302a');
  M.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') C.R(hx + i * 2, hy + j * 2, 2, 2, j < 2 ? dark : body); if (ch === 'o') C.R(hx + i * 2, hy + j * 2, 2, 2, C.LT.dark > .4 ? '#ffe14a' : K('#c8c0a0')); if (ch === '=') C.R(hx + i * 2, hy + j * 2, 2, 2, K('#e8e4dc')); }));
  for (let k = 0; k < 4; k++) R(hx + 2 + k * 4, hy - 2 - (k % 2) * 2, 2, 3, dark);
  R(VX - 40, VY - 30, 80, 34, K('#3a3446'));                                   // low blocks at the street end
}
function street() {
  const road = K('#3a3640'), line = K('#5a5660');
  for (let y = VY; y < H; y++) { const s = (y - VY) / 120, half = 34 + s * 206; R(VX - half, y, half * 2, 1, road); if (((y - VY) * (1 + s * 2)) % 9 < 1) R(VX - half, y, half * 2, 1, line); }
  for (let y = VY; y < H; y++) { const s = (y - VY) / 120; R(VX - 34 - s * 206, y, 4 + s * 10, 1, K('#6a6470')); R(VX + 30 + s * 196, y, 4 + s * 10, 1, K('#6a6470')); }
}
function gate() {
  // the red Kabukicho Ichibangai gate: two posts and a lit sign beam
  const red = K('#c8241e'), redD = K('#7a1410'), panel = C.LT.dark > .4 ? '#fff4e8' : K('#f0ece4');
  for (const x of [30, 436]) { R(x, 60, 14, H - 60, red); R(x, 60, 3, H - 60, redD); R(x + 11, 60, 3, H - 60, K('#e0503a')); }
  R(22, 40, 436, 34, red); R(22, 40, 436, 3, K('#e0503a')); R(22, 71, 436, 3, redD);
  R(34, 46, 412, 22, panel); neons.push([34, 46, 412, 22, '#ffe8d0']);
  const gw = C.glyphs('歌舞伎町一番街', 20, true, false).w; T('歌舞伎町一番街', 240 - gw / 2, 46, '#c8241e', 20, true);
  for (let x = 26; x < 456; x += 6) R(x, 41, 2, 2, C.LT.dark > .4 ? '#fff2a0' : K('#d8c070'));
}
function build() {
  neons = []; twink = [];
  const sky = C.sky({moon: [300, 24], horizon: VY, stars: 40}), clouds = C.clouds([[160,20,90,3],[330,12,110,3]], 41), [bc, bx] = mk(), [fc, fx] = mk();
  C.g = bx; const r = rng32(51); far(r); street(); wall(-1, r); wall(1, r); C.glow(neons); neons = [];
  C.g = fx; gate(); C.glow(neons);
  return {sky, clouds, back: bc, front: fc};
}
function frame(t, S, st, step) {
  const main = C.g, night = C.LT.dark > .5;
  main.drawImage(S.sky, 0, 0); main.drawImage(S.clouds, -((t * 0.003) % W), 0);
  main.drawImage(S.back, 0, 0);
  // crowd walking toward and away from you, scaled by depth
  st.people.forEach((p, i) => { if (step) { p.z += p.v; if (p.z > 1.05) p.z = .05; if (p.z < .05) p.z = 1.05; }
    const s = p.z, y = VY + 118 * s, x = VX + p.lane * (30 + 200 * s), h = Math.max(3, 30 * s | 0), w = Math.max(1, h / 3 | 0), bob = ((t / 160 + i) | 0) % 2;
    R(x, y - h, w, h * .75, K(p.c)); R(x, y - h - w, w, w, K('#e0b090')); R(x, y - h * .25, Math.max(1, w / 3), h * .25 + bob, K('#1e1e26')); R(x + w - Math.max(1, w / 3), y - h * .25, Math.max(1, w / 3), h * .25 + (1 - bob), K('#1e1e26')); });
  main.drawImage(S.front, 0, 0);
  if (night) for (let x = 26; x < 456; x += 6) if (((x / 6 + (t / 160 | 0)) % 4) === 0) R(x, 41, 2, 2, '#ffffff');      // chasing bulbs
}
Scenes.register('shinjuku', {
  name: 'Kabukicho', jp: '歌舞伎町', place: 'Tokyo', build, frame, season: 'winter',
  init: () => { const r = rng32(61), cols = ['#2a2a34', '#3a4a6a', '#6a3a3a', '#c8c0b0', '#4a5a4a', '#e0d0c0', '#8a4a6a'];
    return {people: Array.from({length: 60}, () => ({z: r(), lane: (r() - .5) * 1.6, v: (r() < .5 ? 1 : -1) * (.0006 + r() * .0008), c: cols[r() * cols.length | 0]}))}; },
  hot: [{x: 22, y: 40, w: 436, h: 34, name: 'Kabukicho Ichibangai', q: 'shinjuku'}, {x: 180, y: 30, w: 120, h: 120, name: 'Hotel tower', q: 'shinjuku'}]
});
})();
