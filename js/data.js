'use strict';
const B = {}, BLOCKS = [], TEX = [], TEXI = {};
const tex = (name, fn) => { TEXI[name] = TEX.length; TEX.push({ name, fn }); };

function painter(seed) {
  const r = rng(seed * 7919 + 13), d = new Uint8ClampedArray(1024);
  const P = {
    r, d,
    px(x, y, c, a = 255) { x &= 15; y &= 15; const i = (y * 16 + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; },
    get(x, y) { const i = ((y & 15) * 16 + (x & 15)) * 4; return [d[i], d[i + 1], d[i + 2]]; },
    fill(pal, fx = 1, fy = 1) {
      const g = Array.from({ length: 256 }, () => r());
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const a = g[((y / fy | 0) * 16 + (x / fx | 0)) & 255], b = g[((y >> 1) * 16 + (x >> 1) + 77) & 255];
        P.px(x, y, pal[Math.min(pal.length - 1, (a * .55 + b * .45) * pal.length | 0)]);
      }
    },
    shade(x, y, k) { const c = P.get(x, y); P.px(x, y, [c[0] * k, c[1] * k, c[2] * k]); },
    spots(n, pal, s = 1) { for (let i = 0; i < n; i++) { const x = r() * 16 | 0, y = r() * 16 | 0, c = pal[r() * pal.length | 0]; for (let j = 0; j < s; j++) P.px(x + (r() * 2 | 0), y + (r() * 2 | 0), c); } },
    clear() { d.fill(0); },
    line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) P.px(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), c); },
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.px(x + i, y + j, c); }
  };
  return P;
}
const hx = s => s.split(' ').map(h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
const PAL = {
  stone: hx('5d646c 687077 737b81 7e868b'), dirt: hx('4a3626 56402d 624a34 6d543c'), grass: hx('475936 51643c 5c7044 687c4e'),
  amber: hx('8a6127 9c7030 ae8039 be9146'), snow: hx('d5e2ea e0eaf0 eaf2f6 f5f9fb'), wood: hx('7b5836 88623d 946c45 a1784e'),
  pine: hx('3a2b22 443329 4e3b2f 584436'), birch: hx('c9c4b4 d6d1c2 e2ddd0 ece8dc'), sand: hx('a89a78 b5a785 c1b491 ccc09e'),
  slate: hx('343b45 3d4550 464f5a 515a66'), ice: hx('8fc4dc 9dcfe4 acd9eb bde4f2'), iron: hx('b08d74 c9a78c'), peat: hx('2c231c 352a21 3e3127 483a2e')
};
const plainGrassSide = (pal) => P => { P.fill(PAL.dirt); for (let x = 0; x < 16; x++) { const h = 3 + (P.r() * 3 | 0); for (let y = 0; y < h; y++) P.px(x, y, pal[P.r() * 4 | 0]); P.shade(x, h, .7); } };
const ore = (c, base = PAL.stone) => P => { P.fill(base, 2, 1); for (let i = 0; i < 6; i++) { const x = 1 + P.r() * 13 | 0, y = 1 + P.r() * 13 | 0; P.px(x, y, c[0]); P.px(x + 1, y, c[1]); P.px(x, y + 1, c[1]); P.px(x + 1, y + 1, c[2]); if (P.r() < .6) P.px(x + 2, y + 1, c[2]); } };
const bricks = (pal, w = 8, h = 4) => P => { P.fill(pal, 2, 1); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const o = ((y / h | 0) & 1) * (w / 2); if (y % h === h - 1 || (x + o) % w === w - 1) P.shade(x, y, .62); else if (y % h === 0 || (x + o) % w === 0) P.shade(x, y, 1.13); } };
const leaf = (pal, holes) => P => { P.fill(pal); for (let i = 0; i < 40; i++) P.shade(P.r() * 16 | 0, P.r() * 16 | 0, .72); for (let i = 0; i < holes; i++) P.px(P.r() * 16 | 0, P.r() * 16 | 0, [0, 0, 0], 0); };
const bark = pal => P => { P.fill(pal, 1, 5); for (let i = 0; i < 9; i++) { const x = P.r() * 16 | 0, y = P.r() * 16 | 0; for (let j = 0; j < 5; j++) P.shade(x, y + j, .75); } };
const woodRings = (pal, b) => P => { P.fill(pal, 2, 2); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const e = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); if (e > 7) P.px(x, y, b[P.r() * 4 | 0]); else if ((e | 0) % 2) P.shade(x, y, .84); } };

tex('stone', P => { P.fill(PAL.stone, 3, 1); for (let i = 0; i < 8; i++) { const x = P.r() * 16 | 0, y = P.r() * 16 | 0; P.shade(x, y, .8); P.shade(x + 1, y, .8); P.shade(x + 2, y + 1, .85); } });
tex('dirt', P => { P.fill(PAL.dirt); P.spots(6, hx('7d6549 3e2d1f')); });
tex('grass', P => P.fill(PAL.grass));
tex('grassS', plainGrassSide(PAL.grass));
tex('amber', P => { P.fill(PAL.amber); P.spots(8, hx('a34f22 cda458')); });
tex('amberS', plainGrassSide(PAL.amber));
tex('snow', P => P.fill(PAL.snow, 2, 2));
tex('snowS', plainGrassSide(PAL.snow));
tex('sand', P => P.fill(PAL.sand));
tex('peat', P => { P.fill(PAL.peat); P.spots(5, hx('5d5a33 6a6236')); });
tex('cobble', P => { P.fill(PAL.stone); const pts = Array.from({ length: 9 }, () => [P.r() * 16, P.r() * 16, .82 + P.r() * .32]); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { let a = 99, b = 99, k = 1; for (const p of pts) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, 16 - dx); dy = Math.min(dy, 16 - dy); const e = Math.hypot(dx, dy); if (e < a) { b = a; a = e; k = p[2]; } else if (e < b) b = e; } P.shade(x, y, b - a < 1.1 ? .58 : k); } });
tex('pineS', bark(PAL.pine)); tex('pineT', woodRings(PAL.wood, PAL.pine));
tex('birchS', P => { P.fill(PAL.birch, 1, 4); for (let i = 0; i < 9; i++) { const x = P.r() * 16 | 0, y = P.r() * 16 | 0; for (let j = 0; j < 2 + P.r() * 3; j++) P.px(x + j, y, [58, 50, 46]); } });
tex('birchT', woodRings(hx('c2a878 ceb486 d8bf92 e0c99e'), PAL.birch));
tex('planks', P => { P.fill(PAL.wood, 5, 1); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { if (y % 4 === 3) P.shade(x, y, .62); if (x === ((y >> 2) * 5 + 3) % 16) P.shade(x, y, .7); } });
tex('darkplanks', P => { P.fill(PAL.pine, 5, 1); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (y % 4 === 3) P.shade(x, y, .6); });
tex('pineleaf', leaf(hx('1f3d30 264a39 2d5641 36634a'), 26));
tex('goldleaf', leaf(hx('b5762a c98a30 d99c3b e7b04c'), 30));
tex('redleaf', leaf(hx('8f3420 a5422a b85334 c96a40'), 30));
tex('snowleaf', P => { leaf(hx('2b4a42 35594e a9c3c9 dbe8ed'), 22)(P); });
tex('brick', bricks(PAL.slate)); tex('stonebrick', bricks(PAL.stone));
tex('mossbrick', P => { bricks(PAL.stone)(P); P.spots(26, hx('4f6b34 5d7a3f 445c30'), 2); });
tex('thatch', P => { P.fill(hx('8d7236 9e8243 b09352 bfa362'), 1, 6); for (let x = 0; x < 16; x++) P.shade(x, 7, .75), P.shade(x, 15, .7); });
tex('plaster', P => { P.fill(hx('c9bda0 d0c5a9 d7ccb1 ded4ba'), 2, 2); });
tex('timber', P => { P.fill(hx('c9bda0 d0c5a9 d7ccb1 ded4ba'), 2, 2); for (let i = 0; i < 16; i++) for (const k of [0, 1, 14, 15]) { P.px(i, k, PAL.pine[1 + (i & 1)]); P.px(k, i, PAL.pine[1 + (i & 1)]); } for (let i = 0; i < 16; i++) { P.px(i, i, PAL.pine[2]); P.px(i, i + 1, PAL.pine[1]); } });
tex('coalore', ore(hx('16181d 22252b 2c3037')));
tex('ironore', ore(hx('d9b08c c4936c a87650')));
tex('silverore', ore(hx('e6f1f7 bfd2de 93a9b8')));
tex('emberore', ore(hx('fff0a8 ffab3d f2661d'), PAL.slate));
tex('slate', P => { P.fill(PAL.slate, 4, 1); });
tex('glass', P => { P.clear(); for (let i = 0; i < 16; i++) for (const k of [0, 15]) { P.px(i, k, [190, 214, 214]); P.px(k, i, [190, 214, 214]); } P.line(3, 6, 6, 3, [225, 240, 240]); P.line(4, 9, 9, 4, [225, 240, 240]); });
tex('emberglass', P => { P.fill(hx('ff9a2e ffb347 ffc866 ffe09a'), 2, 2); for (let i = 0; i < 16; i++) for (const k of [0, 15]) { P.px(i, k, [120, 62, 30]); P.px(k, i, [120, 62, 30]); } P.line(0, 7, 15, 7, [160, 80, 34]); P.line(7, 0, 7, 15, [160, 80, 34]); });
tex('water', P => P.fill(hx('ffffff ffffff f4f8fa eef4f7')));
tex('ice', P => { P.fill(PAL.ice, 4, 2); P.line(2, 12, 9, 4, [214, 240, 248]); P.line(9, 14, 13, 9, [214, 240, 248]); });
tex('torch', P => { P.fill(PAL.wood); P.rect(0, 0, 16, 4, [255, 214, 120]); P.rect(0, 4, 16, 2, [240, 130, 40]); });
tex('benchT', P => { P.fill(PAL.wood, 5, 1); for (let i = 0; i < 16; i++) { P.px(i, 0, PAL.pine[0]); P.px(i, 15, PAL.pine[0]); P.px(0, i, PAL.pine[0]); P.px(15, i, PAL.pine[0]); } P.line(4, 4, 11, 11, [120, 126, 132]); P.line(4, 5, 10, 11, [160, 168, 174]); P.rect(10, 3, 3, 3, [90, 60, 40]); });
tex('benchS', P => { P.fill(PAL.wood, 5, 1); P.rect(0, 0, 16, 3, PAL.pine[2]); P.rect(0, 3, 2, 13, PAL.pine[1]); P.rect(14, 3, 2, 13, PAL.pine[1]); P.rect(4, 6, 2, 6, [130, 138, 144]); P.rect(8, 5, 1, 8, [90, 60, 40]); P.rect(7, 5, 3, 2, [130, 138, 144]); });
tex('kilnS', P => { bricks(hx('6a4a40 774f42 845a4a 916656'), 8, 4)(P); P.rect(4, 6, 8, 8, [26, 18, 16]); P.rect(5, 10, 6, 4, [255, 140, 40]); P.rect(6, 9, 3, 2, [255, 214, 110]); });
tex('kilnT', P => { bricks(hx('6a4a40 774f42 845a4a 916656'), 8, 4)(P); P.rect(5, 5, 6, 6, [30, 22, 20]); });
tex('chestS', P => { P.fill(PAL.pine, 6, 1); P.rect(0, 5, 16, 1, [30, 22, 18]); P.rect(6, 4, 4, 4, [196, 158, 76]); P.rect(7, 6, 2, 1, [60, 40, 20]); for (let y = 0; y < 16; y++) { P.px(1, y, [150, 118, 58]); P.px(14, y, [150, 118, 58]); } });
tex('chestT', P => { P.fill(PAL.pine, 6, 1); for (let y = 0; y < 16; y++) { P.px(1, y, [150, 118, 58]); P.px(14, y, [150, 118, 58]); } });
tex('bedT', P => { P.fill(hx('7a2f33 87373a 934044 9e4a4d'), 2, 2); P.rect(0, 0, 16, 5, [226, 219, 200]); P.rect(0, 5, 16, 1, [180, 170, 150]); });
tex('bedS', P => { P.fill(PAL.wood, 5, 1); P.rect(0, 0, 16, 8, [140, 60, 62]); });
tex('lantern', P => { P.fill(hx('ffcf73 ffdc92 ffe7b0 fff2cf')); for (let i = 0; i < 16; i++) { for (const k of [0, 1, 14, 15]) { P.px(i, k, [52, 46, 44]); P.px(k, i, [52, 46, 44]); } P.px(7, i, [70, 60, 54]); P.px(8, i, [70, 60, 54]); } });
tex('gravel', P => { P.fill(hx('5e574d 6b6458 787064 857d70'), 2, 1); P.spots(16, hx('97907f 4d473e')); });
tex('deadlamp', P => { P.fill(hx('23272c 2a2f35 31373d 3a4148')); for (let i = 0; i < 16; i++) { for (const k of [0, 1, 14, 15]) { P.px(i, k, [52, 46, 44]); P.px(k, i, [52, 46, 44]); } P.px(7, i, [70, 60, 54]); P.px(8, i, [70, 60, 54]); } });
tex('brazier', P => { P.fill(hx('3a3436 443c3d 4e4545 584e4d'), 3, 2); P.spots(8, hx('8a5f3a a5713f')); });
tex('waxblock', P => { P.fill(hx('c7b999 d2c5a6 dccfb2 e5dabf'), 1, 4); for (let i = 0; i < 6; i++) { const x = P.r() * 16 | 0; for (let y = 0; y < 5 + P.r() * 8; y++) P.shade(x, y, 1.08); } });
tex('ash', P => P.fill(hx('3b393c 454246 504d50 5b575a')));
tex('fire', P => { P.clear(); for (let x = 1; x < 15; x++) { const h = Math.max(2, 12 - Math.abs(x - 7.5) * 1.5 + P.r() * 3 | 0); for (let y = 0; y < h; y++) { const k = y / h + Math.abs(x - 7.5) / 12; P.px(x, 13 - y, k < .35 ? [255, 236, 170] : k < .65 ? [255, 176, 66] : [242, 104, 30]); } } P.rect(0, 13, 16, 2, PAL.pine[2]); P.rect(2, 12, 5, 1, PAL.pine[1]); P.rect(9, 12, 5, 1, PAL.pine[3]); P.rect(0, 15, 16, 1, [70, 66, 66]); });
tex('tallgrass', P => { P.clear(); for (let i = 0; i < 9; i++) { const x = 1 + P.r() * 14 | 0, h = 5 + P.r() * 8 | 0, c = PAL.grass[P.r() * 4 | 0], l = P.r() * 3 - 1.5; for (let y = 0; y < h; y++) P.px(clamp(Math.round(x + l * y / h), 0, 15), 15 - y, y > h - 3 ? [c[0] + 22, c[1] + 22, c[2] + 10] : c); } });
tex('ambergrass', P => { P.clear(); for (let i = 0; i < 9; i++) { const x = 1 + P.r() * 14 | 0, h = 6 + P.r() * 8 | 0, c = PAL.amber[P.r() * 4 | 0], l = P.r() * 4 - 2; for (let y = 0; y < h; y++) P.px(clamp(Math.round(x + l * y / h), 0, 15), 15 - y, y > h - 4 ? [214, 180, 110] : c); } });
tex('heather', P => { P.clear(); for (let i = 0; i < 8; i++) { const x = 1 + P.r() * 14 | 0, h = 6 + P.r() * 7 | 0; for (let y = 0; y < h; y++) P.px(x, 15 - y, y > h - 5 ? hx('8e5a9c a76bb3 bd84c6')[P.r() * 3 | 0] : [70, 92, 52]); } });
tex('berry', P => { P.clear(); for (let y = 4; y < 16; y++) for (let x = 1; x < 15; x++) if (Math.hypot(x - 7.5, (y - 11) * 1.1) < 6.4 && P.r() < .86) P.px(x, y, hx('2c5236 356040 407049')[P.r() * 3 | 0]); for (let i = 0; i < 9; i++) P.px(3 + P.r() * 10 | 0, 7 + P.r() * 7 | 0, [98, 150, 226]); });
tex('mushroom', P => { P.clear(); P.rect(7, 9, 3, 7, [214, 206, 188]); P.rect(4, 6, 9, 3, [66, 146, 150]); P.rect(5, 5, 7, 1, [92, 184, 184]); P.px(6, 7, [190, 240, 236]); P.px(10, 6, [190, 240, 236]); });
tex('cracks', P => { P.clear(); });
tex('anvilT', P => P.fill(hx('3c4047 464b53 51575f 5c636c'), 3, 2));
tex('banner', P => { P.fill(hx('9c3f22 a94827 b5522d c05d35'), 2, 4); P.rect(6, 4, 4, 7, [246, 200, 104]); P.rect(7, 2, 2, 2, [246, 200, 104]); P.rect(5, 11, 6, 1, [246, 200, 104]); });

const block = (key, name, o) => {
  const id = BLOCKS.length, t = o.t || key, a = Array.isArray(t) ? t : [t, t, t];
  const b = { id, key, name, solid: true, opaque: true, hard: 1, tool: null, tier: 0, light: 0, shape: 'cube', drop: key, sound: 'stone', ...o, tex: [TEXI[a[0]], TEXI[a[1]], TEXI[a[2]]] };
  if (b.shape !== 'cube') b.opaque = false;
  BLOCKS.push(b); B[key] = id; return b;
};
BLOCKS.push({ id: 0, key: 'air', name: 'Air', solid: false, opaque: false, shape: 'none', light: 0, tex: [0, 0, 0] }); B.air = 0;
const soft = { hard: .55, sound: 'dirt' }, plant = { solid: false, shape: 'cross', hard: .05, sound: 'leaf', plant: true }, wood = { hard: 1.6, tool: 'axe', sound: 'wood' }, rock = { hard: 2.2, tool: 'pick', tier: 1 };
block('stone', 'Stone', { ...rock, drop: 'cobble' });
block('dirt', 'Dirt', soft);
block('grass', 'Heath turf', { ...soft, t: ['grass', 'grassS', 'dirt'], drop: 'dirt' });
block('amber', 'Moor turf', { ...soft, t: ['amber', 'amberS', 'dirt'], drop: 'dirt' });
block('snowturf', 'Snowy turf', { ...soft, t: ['snow', 'snowS', 'dirt'], drop: 'dirt' });
block('snow', 'Snow', { ...soft, hard: .35 });
block('sand', 'Sand', soft);
block('peat', 'Peat', soft);
block('slate', 'Deep slate', { ...rock, hard: 2.8 });
block('cobble', 'Cobblestone', rock);
block('pinelog', 'Pine log', { ...wood, t: ['pineT', 'pineS', 'pineT'] });
block('birchlog', 'Birch log', { ...wood, t: ['birchT', 'birchS', 'birchT'] });
block('pineleaf', 'Pine needles', { hard: .25, sound: 'leaf', opaque: false, leaf: true, drop: null });
block('goldleaf', 'Gold leaves', { hard: .25, sound: 'leaf', opaque: false, leaf: true, drop: null });
block('redleaf', 'Red leaves', { hard: .25, sound: 'leaf', opaque: false, leaf: true, drop: null });
block('snowleaf', 'Frosted needles', { hard: .25, sound: 'leaf', opaque: false, leaf: true, drop: null });
block('planks', 'Planks', wood);
block('darkplanks', 'Dark planks', wood);
block('stonebrick', 'Stone bricks', rock);
block('mossbrick', 'Mossy bricks', rock);
block('brick', 'Slate bricks', { ...rock, hard: 2.8 });
block('thatch', 'Thatch', { hard: .5, sound: 'leaf' });
block('plaster', 'Plaster', { hard: .9 });
block('timber', 'Timber wall', wood);
block('coalore', 'Pitchcoal seam', { ...rock, drop: 'coal' });
block('ironore', 'Iron seam', { ...rock, hard: 3, tier: 2, drop: 'rawiron' });
block('silverore', 'Silver seam', { ...rock, hard: 3.2, tier: 3, drop: 'rawsilver' });
block('emberore', 'Ember seam', { ...rock, hard: 3.4, tier: 3, drop: 'shard', light: 7, glow: 1 });
block('glass', 'Glass', { hard: .4, opaque: false, sound: 'glass', cutout: true });
block('emberglass', 'Emberglass', { hard: .6, light: 15, glow: 1, sound: 'glass' });
block('water', 'Water', { solid: false, opaque: false, shape: 'water', hard: 99, liquid: true });
block('ice', 'Ice', { hard: .6, sound: 'glass', slip: true });
block('torch', 'Torch', { shape: 'box', box: [7, 0, 7, 9, 10, 9], solid: false, light: 14, glow: .5, hard: .05, sound: 'wood' });
block('lantern', 'Lantern', { shape: 'box', box: [4, 0, 4, 12, 10, 12], light: 15, glow: .9, hard: .3, sound: 'glass' });
block('bench', 'Workbench', { ...wood, t: ['benchT', 'benchS', 'planks'], station: 'bench' });
block('kiln', 'Kiln', { ...rock, t: ['kilnT', 'kilnS', 'kilnT'], light: 11, station: 'kiln' });
block('anvil', 'Anvil', { ...rock, shape: 'box', box: [1, 0, 4, 15, 12, 12], t: 'anvilT', station: 'anvil' });
block('chest', 'Chest', { ...wood, shape: 'box', box: [1, 0, 1, 15, 13, 15], t: ['chestT', 'chestS', 'chestT'], use: 'chest' });
block('bed', 'Bedroll', { ...wood, hard: .4, shape: 'box', box: [0, 0, 0, 16, 7, 16], t: ['bedT', 'bedS', 'planks'], use: 'bed' });
block('fire', 'Campfire', { shape: 'cross', still: 1, light: 14, glow: 1, hard: .3, sound: 'wood', station: 'fire', solid: false });
block('plankslab', 'Plank slab', { ...wood, shape: 'box', box: [0, 0, 0, 16, 8, 16], t: 'planks' });
block('thatchslab', 'Thatch slab', { hard: .4, sound: 'leaf', shape: 'box', box: [0, 0, 0, 16, 8, 16], t: 'thatch' });
block('brickslab', 'Slate slab', { ...rock, shape: 'box', box: [0, 0, 0, 16, 8, 16], t: 'brick' });
block('fence', 'Fence post', { ...wood, shape: 'box', box: [6, 0, 6, 10, 16, 10], t: 'darkplanks' });
block('brazier', 'Beacon brazier', { hard: 1e9, shape: 'box', box: [1, 0, 1, 15, 12, 15], use: 'brazier' });
block('waxblock', 'Wax block', { hard: .9, sound: 'dirt' });
block('ash', 'Ash', soft);
block('banner', 'Lamp banner', { ...wood, hard: .3 });
block('tallgrass', 'Heath grass', { ...plant, drop: null });
block('ambergrass', 'Moor grass', { ...plant, drop: null });
block('heather', 'Heather', plant);
block('berry', 'Frostberry bush', { ...plant, drop: 'berries' });
block('mushroom', 'Glowcap', { ...plant, light: 6, glow: .4 });
block('wardstone', 'Ward brick', { hard: 1e9, t: 'brick' });

block('gravel', 'Road gravel', { hard: .6, sound: 'stone' });
block('deadlamp', 'Dead road lamp', { shape: 'box', box: [4, 0, 4, 12, 10, 12], hard: 1e9, use: 'lamp', drop: null });
tex('silk', P => { P.fill(hx('8d8a94 a3a0aa b8b5be cbc8d0'), 1, 2); for (let i = 0; i < 5; i++) P.line(P.r() * 16 | 0, 0, P.r() * 16 | 0, 15, [222, 219, 228]); });
tex('seal', P => { P.fill(hx('24262c 2c2f37 343842'), 2, 2); P.rect(0, 0, 16, 1, [92, 150, 172]); P.rect(0, 15, 16, 1, [92, 150, 172]); P.line(3, 3, 12, 12, [143, 208, 230]); P.line(12, 3, 3, 12, [143, 208, 230]); P.rect(6, 6, 4, 4, [216, 243, 251]); });
tex('chime', P => { P.fill(hx('8a6a2e a5813f b8934a cda95a'), 1, 3); P.rect(0, 12, 16, 2, [95, 138, 120]); P.rect(0, 3, 16, 1, [109, 85, 48]); });
tex('tablet', P => { P.fill(hx('5b646c 68727a 77828a'), 2, 1); for (let y = 3; y < 14; y += 3) for (let x = 2; x < 14; x++) if (P.r() < .7) P.px(x, y, [226, 214, 180]); });
tex('coldfront', P => { P.fill(hx('3a3d42 464a50 53585f'), 2, 2); P.rect(4, 6, 8, 7, [16, 15, 16]); for (let x = 5; x < 12; x += 2) P.rect(x, 6, 1, 7, [92, 98, 104]); });
tex('duskS', P => { P.fill(hx('35323d 413d4a 4d4958'), 1, 2); P.rect(5, 4, 6, 8, [112, 106, 128]); });
const fixed = { hard: 1e9, drop: null };
block('wardcut', 'Warded stone', { ...fixed, t: 'stonebrick' }); block('wardmoss', 'Warded stone', { ...fixed, t: 'mossbrick' }); block('wardbeam', 'Warded beam', { ...fixed, t: 'darkplanks' }); block('wardsilk', 'Moth silk', { ...fixed, t: 'silk', sound: 'leaf' }); block('wardslate', 'Warded slate', { ...fixed, t: 'slate' });
block('seal', 'Sealed door', { ...fixed, light: 5, glow: .5, use: 'seal', say: 'Look at the sealed door' });
const chime = { ...fixed, shape: 'box', box: [3, 0, 3, 13, 14, 13], t: 'chime', use: 'chime' };
block('bellchild', "Child's bell", { ...chime, box: [5, 0, 5, 11, 9, 11], say: "Ring the child's bell" }); block('bellnet', "Net-man's bell", { ...chime, say: "Ring the net-man's bell" }); block('belltide', 'Tide bell', { ...chime, box: [1, 0, 1, 15, 16, 15], say: 'Ring the tide bell' }); block('belldeep', 'Choir bell', { ...chime, light: 6, glow: .2, say: 'Ring the choir bell' });
block('furnacecold', 'Cold furnace', { ...fixed, t: ['kilnT', 'coldfront', 'kilnT'], use: 'furnace', say: 'Light the furnace (1 pitchcoal or torch)' }); block('furnacelit', 'Burning furnace', { ...fixed, t: ['kilnT', 'kilnS', 'kilnT'], light: 14, glow: .4 });
block('dusklamp', 'Dark lamp', { ...fixed, shape: 'box', box: [4, 0, 4, 12, 13, 12], t: 'duskS', use: 'dusk', say: 'Light the lamp' }); block('dusklit', 'Lit lamp', { ...fixed, shape: 'box', box: [4, 0, 4, 12, 13, 12], t: 'lantern', light: 15, glow: .9 });
block('tablet', 'Carved tablet', { ...fixed, shape: 'box', box: [2, 0, 6, 14, 15, 10], use: 'tablet', say: 'Read the tablet' });
// New blocks go at the end of this list. A save stores block numbers, so the order must not change.
tex('doorB', P => { P.fill(PAL.wood, 1, 5); for (let y = 0; y < 16; y++) { P.shade(5, y, .6); P.shade(10, y, .6); } P.rect(0, 11, 16, 2, [70, 74, 80]); P.rect(12, 2, 2, 3, [196, 158, 76]); });
tex('doorT', P => { P.fill(PAL.wood, 1, 5); for (let y = 0; y < 16; y++) { P.shade(5, y, .6); P.shade(10, y, .6); } P.rect(0, 2, 16, 2, [70, 74, 80]); P.rect(6, 6, 4, 5, [255, 214, 120]); P.rect(7, 6, 1, 5, [70, 60, 54]); });
tex('homeS', P => { bricks(hx('4a4e57 545963 5f6570 6a707b'), 8, 4)(P); P.rect(4, 4, 8, 9, [40, 26, 20]); P.rect(5, 6, 6, 7, [255, 150, 50]); P.rect(6, 8, 4, 5, [255, 220, 130]); });
tex('homeT', P => { bricks(hx('4a4e57 545963 5f6570 6a707b'), 8, 4)(P); P.rect(5, 5, 6, 6, [255, 170, 70]); });
const DOORS = {}, doorId = {};
for (const ax of ['x', 'z']) for (const open of [0, 1]) for (const top of [0, 1]) { const k = ax + open + top, thinZ = (ax === 'x') !== !!open, b = block(k === 'x00' ? 'door' : 'door' + k, 'Door', { ...wood, hard: .8, shape: 'box', solid: !open, box: open ? thinZ ? [0, 0, 0, 16, 16, 3] : [0, 0, 0, 3, 16, 16] : thinZ ? [0, 0, 6, 16, 16, 9] : [6, 0, 0, 9, 16, 16], t: top ? 'doorT' : 'doorB', drop: 'door', use: 'door', say: open ? 'Close the door' : 'Open the door' }); DOORS[b.id] = { ax, open, top }; doorId[k] = b.id; }
block('homefire', 'Homefire', { ...rock, t: ['homeT', 'homeS', 'brick'], light: 15, glow: .5, use: 'home', say: 'Tend the Homefire' });
const ITEMS = {};
const item = (key, name, o = {}) => ITEMS[key] = { key, name, stack: 99, value: 1, ...o };
for (const b of BLOCKS) if (b.id) item(b.key, b.name, { block: b.id, value: 1 });
Object.assign(ITEMS.torch, { value: 1 }); ITEMS.lantern.value = 8; ITEMS.emberglass.value = 60; ITEMS.emberglass.desc = 'A pane that holds a living flame. Beacons need one.';
ITEMS.homefire.value = 60; ITEMS.homefire.desc = 'You wake beside it, and the lamp road leads to it. Foes keep away.'; item('stick', 'Stick'); item('coal', 'Pitchcoal', { value: 2 }); item('rawiron', 'Raw iron', { value: 4 }); item('iron', 'Iron bar', { value: 8 });
item('rawsilver', 'Raw silver', { value: 9 }); item('silver', 'Silver bar', { value: 18 });
item('shard', 'Ember shard', { value: 12, desc: 'Warm to the touch. Found deep, near slate.' });
item('hide', 'Hide', { value: 4 }); item('wax', 'Grave wax lump', { value: 3, desc: 'What is left of the Waxen.' }); item('dust', 'Moth dust', { value: 10, desc: 'Grey scales from a night moth.' });
item('meat', 'Raw meat', { value: 2, food: 6 }); item('roast', 'Roast meat', { value: 5, food: 40, desc: 'Restores 40 health over time.' });
item('berries', 'Frostberries', { value: 1, food: 10 }); item('stew', 'Hunter stew', { value: 12, food: 90, buff: ['regen', 60], desc: 'Restores 90 health and gives slow healing.' });
item('tonic', 'Red tonic', { value: 20, heal: 70, desc: 'Heals 70 health at once.' }); item('emberdraught', 'Ember draught', { value: 22, ember: 80, desc: 'Restores 80 ember.' });
item('arrow', 'Arrow', { value: 1 }); item('bell', "Grandmother's bell", { quest: true, value: 0 }); item('heartwick', 'Heartwick', { quest: true, value: 0, desc: 'Braided from the three keepers. It will burn once.' });
item('strand1', 'Drowned strand', { quest: true }); item('strand2', 'Rooted strand', { quest: true }); item('strand3', 'Frozen strand', { quest: true });
const tool = (k, n, kind, tier, speed, dmg, value, col) => item(k, n, { stack: 1, tool: kind, tier, speed, dmg, value, col, rate: .42 });
tool('woodpick', 'Wooden pickaxe', 'pick', 1, 2.2, 5, 3, '#a1784e'); tool('stonepick', 'Stone pickaxe', 'pick', 2, 3.6, 7, 6, '#8d959b'); tool('ironpick', 'Iron pickaxe', 'pick', 3, 5.6, 10, 30, '#d3dade'); tool('emberpick', 'Emberforged pickaxe', 'pick', 4, 9, 14, 120, '#ffa23c');
tool('woodaxe', 'Wooden axe', 'axe', 1, 2.4, 7, 3, '#a1784e'); tool('stoneaxe', 'Stone axe', 'axe', 2, 3.8, 11, 6, '#8d959b'); tool('ironaxe', 'Iron axe', 'axe', 3, 6, 17, 30, '#d3dade');
const blade = (k, n, dmg, rate, reach, value, col, o = {}) => item(k, n, { stack: 1, weapon: 'blade', dmg, rate, reach, value, col, ...o });
blade('club', 'Knotted club', 9, .45, 3, 3, '#8a6440'); blade('stoneblade', 'Flint sword', 13, .42, 3.1, 8, '#8d959b'); blade('ironsword', 'Iron sword', 20, .4, 3.2, 45, '#d3dade');
blade('greatsword', 'Orrick greatsword', 38, .75, 3.8, 110, '#b9c4cc', { big: 1, desc: 'Slow and heavy. Staggers most foes.' }); blade('silversword', 'Silver sword', 27, .36, 3.2, 130, '#eef6fb', { silver: 1, desc: 'Cuts Waxen for a third more damage.' });
blade('emberblade', 'Emberwright blade', 44, .38, 3.5, 300, '#ffb04a', { fire: 1, desc: 'Sets foes alight.' });
item('bow', 'Yew bow', { stack: 1, weapon: 'bow', dmg: 26, value: 40, col: '#9a6b3f' }); item('emberbow', 'Ember bow', { stack: 1, weapon: 'bow', dmg: 46, fire: 1, value: 260, col: '#ffb04a' });
blade('orrickmaul', 'Orrick maul', 86, .8, 4, 280, '#d9772e', { big: 1, desc: 'Slow. It hits up to four foes and staggers most of them.' }); item('duskbow', 'Dusk bow', { stack: 1, weapon: 'bow', dmg: 62, value: 280, col: '#aaa5b4', desc: 'Pale and very strong.' });
item('watchbadge', 'Watch badge', { quest: true, value: 0, desc: 'Worn by the night watch of Wickholt.' }); item('hymnal', 'Drowned hymnal', { quest: true, value: 0, desc: 'The ink ran. The tune did not.' }); item('forgeheart', 'Forge heart', { quest: true, value: 0, desc: 'Iron, and still warm.' }); item('duskscale', "Widow's scale", { quest: true, value: 0, desc: 'As wide as a hand.' });
const armor = (k, n, a, v, col, o = {}) => item(k, n, { stack: 1, armor: a, value: v, col, desc: `Blocks ${Math.round(a * 100)}% of damage.`, ...o });
armor('hidearmor', 'Hide coat', .15, 20, '#8a6440'); armor('ironarmor', 'Iron harness', .3, 90, '#aeb8bf'); armor('emberarmor', 'Emberplate', .45, 320, '#d9772e', { desc: 'Blocks 45% of damage. You do not take cold damage.', warm: 1 });
const charm = (k, n, desc, eff, col) => item(k, n, { stack: 1, charm: eff, desc, value: 80, col });
charm('charmwolf', 'Wolf-tooth charm', 'You move 12% faster.', { speed: .12 }, '#e8e2d0'); charm('charmmoth', 'Moth-wing charm', 'Falls do not hurt you and you jump higher.', { fall: 1, jump: .12 }, '#b5b0bd'); charm('charmcoal', 'Coal-heart charm', 'Ember returns 60% faster.', { ember: .6 }, '#f07a2a'); charm('charmmole', 'Mole charm', 'You dig 40% faster.', { dig: .4 }, '#7f6a58'); charm('charmwax', 'Waxen thumb', 'Melee hits heal 6% of your weapon damage.', { leech: .06 }, '#dccfb2');
charm('charmbell', 'Drowned chime', 'Cold does not slow you and you do not run out of air.', { warm: 1, air: 1 }, '#5fa8b8'); charm('charmpane', "Grandfather's pane", 'You carry a warm light. Ember returns 40% faster.', { light: 1, ember: .4 }, '#ffcf73');

const R = (out, n, need, at = null) => ({ out, n, need, at });
const RECIPES = [
  R('planks', 4, { '#log': 1 }), R('stick', 4, { planks: 2 }), R('torch', 4, { stick: 1, coal: 1 }), R('bench', 1, { planks: 4 }), R('club', 1, { '#log': 1, stick: 1 }), R('fire', 1, { stick: 4, '#log': 1 }),
  R('woodpick', 1, { planks: 3, stick: 2 }, 'bench'), R('woodaxe', 1, { planks: 3, stick: 2 }, 'bench'), R('stonepick', 1, { cobble: 3, stick: 2 }, 'bench'), R('stoneaxe', 1, { cobble: 3, stick: 2 }, 'bench'), R('stoneblade', 1, { cobble: 3, stick: 1 }, 'bench'),
  R('kiln', 1, { cobble: 8 }, 'bench'), R('chest', 1, { planks: 8 }, 'bench'), R('door', 1, { planks: 6 }, 'bench'), R('homefire', 1, { emberglass: 1, stonebrick: 8, iron: 4 }, 'bench'), R('bed', 1, { hide: 2, planks: 2 }, 'bench'), R('bow', 1, { stick: 4, hide: 1 }, 'bench'), R('arrow', 8, { stick: 2, cobble: 1 }, 'bench'), R('hidearmor', 1, { hide: 6 }, 'bench'),
  R('anvil', 1, { iron: 5 }, 'bench'), R('fence', 3, { planks: 1, stick: 1 }, 'bench'), R('plankslab', 2, { planks: 1 }, 'bench'), R('darkplanks', 4, { pinelog: 1 }, 'bench'), R('stonebrick', 4, { cobble: 4 }, 'bench'), R('brick', 4, { slate: 4 }, 'bench'), R('brickslab', 2, { brick: 1 }, 'bench'), R('timber', 4, { planks: 2, stick: 2 }, 'bench'), R('thatch', 2, { stick: 4 }, 'bench'), R('banner', 1, { hide: 1, stick: 1 }, 'bench'),
  R('iron', 1, { rawiron: 1, coal: 1 }, 'kiln'), R('silver', 1, { rawsilver: 1, coal: 1 }, 'kiln'), R('glass', 2, { sand: 2 }, 'kiln'), R('stone', 2, { cobble: 2 }, 'kiln'), R('emberglass', 1, { shard: 3, glass: 1 }, 'kiln'), R('lantern', 1, { glass: 1, torch: 1, stick: 1 }, 'kiln'),
  R('roast', 1, { meat: 1 }, 'fire'), R('stew', 1, { meat: 1, mushroom: 1, berries: 2 }, 'fire'), R('tonic', 1, { berries: 4, wax: 2 }, 'fire'), R('emberdraught', 1, { mushroom: 2, dust: 1 }, 'fire'),
  R('ironpick', 1, { iron: 3, stick: 2 }, 'anvil'), R('ironaxe', 1, { iron: 3, stick: 2 }, 'anvil'), R('ironsword', 1, { iron: 4, stick: 1 }, 'anvil'), R('greatsword', 1, { iron: 8, hide: 2 }, 'anvil'), R('ironarmor', 1, { iron: 9, hide: 2 }, 'anvil'), R('silversword', 1, { silver: 5, stick: 1 }, 'anvil'),
  R('emberpick', 1, { ironpick: 1, shard: 5, silver: 2 }, 'anvil'), R('emberblade', 1, { silversword: 1, shard: 8 }, 'anvil'), R('emberbow', 1, { bow: 1, shard: 6, silver: 2 }, 'anvil'), R('emberarmor', 1, { ironarmor: 1, shard: 10, silver: 4 }, 'anvil')
];
const STATION = { bench: 'Workbench', kiln: 'Kiln', fire: 'Campfire', anvil: 'Anvil' };

const ICONS = {};
function makeTextures() { return TEX.map((t, i) => { const P = painter(i + 1); t.fn(P); return P.d; }); }
let TEXDATA = null;
function texCanvas(i) { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), im = x.createImageData(16, 16); im.data.set(TEXDATA[i]); x.putImageData(im, 0, 0); return c; }
const SPR = {
  pick: ['....hhhh....', '..hhhhhhhh..', '.hhh.ss.hhh.', '.hh..ss..hh.', '.h...ss...h.', '.....ss.....', '.....ss.....', '.....ss.....', '.....ss.....', '.....ss.....', '.....ss.....', '............'],
  axe: ['............', '....sshhh...', '....sshhhh..', '....sshhhhh.', '....sshhhhh.', '....sshhhh..', '....ss......', '....ss......', '....ss......', '....ss......', '....ss......', '............'],
  blade: ['.........hh.', '........hhH.', '.......hhH..', '......hhH...', '.....hhH....', '....hhH.....', '.b.hhH......', '.bbhH.......', '..bb........', '.ssbb.......', 'ss..........', 's...........'],
  bow: ['...ssss.....', '....w.sss...', '....w...ss..', '.....w...s..', '.....w...ss.', '......w...s.', '......w...s.', '.....w...ss.', '.....w...s..', '....w...ss..', '....w.sss...', '...ssss.....'],
  armor: ['............', '.hh......hh.', 'hhhh....hhhh', 'hhhhhhhhhhhh', 'hh.hhHHhh.hh', '...hhHHhh...', '...hhHHhh...', '...hhHHhh...', '...hhhhhh...', '...hhhhhh...', '...hh..hh...', '............'],
  charm: ['...ssssss...', '..s......s..', '..s......s..', '..s......s..', '...s....s...', '....s..s....', '....hhhh....', '...hhHHhh...', '...hHHHHh...', '...hhHHhh...', '....hhhh....', '............'],
  bar: ['............', '............', '............', '....hhhhhh..', '...hHHHHHh..', '..hhhhhhhh..', '.hhhhhhhhs..', '.hhhhhhhss..', '.ssssssss...', '............', '............', '............'],
  lump: ['............', '............', '....hhh.....', '...hHHhhh...', '..hHHhhhhh..', '..hhhhhhhs..', '.hhhhhhhss..', '.hhhhhhsss..', '..ssssss....', '............', '............', '............'],
  crystal: ['.....h......', '....hHh.....', '....hHh..h..', '...hHHh.hHh.', '...hHHhhHh..', '..hHHhhHHh..', '..hHHhhHh...', '..hhHhhhh...', '...hhhhs....', '....sss.....', '............', '............'],
  stick: ['............', '.........s..', '........ss..', '.......ss...', '......ss....', '.....ss.....', '....ss......', '...ss.......', '..ss........', '..s.........', '............', '............'],
  food: ['............', '......hhh...', '....hhhhhh..', '...hhHHhhh..', '...hHHhhhh..', '...hhhhhhh..', '...hhhhhh...', '..shhhhh....', '.ss.........', 'ws..........', '.w..........', '............'],
  dots: ['............', '......s.....', '...hh.s.....', '..hHhhs.hh..', '..hhhh.hHhh.', '...hh.shhhh.', '....hhs.hh..', '...hHhh.....', '...hhhh.....', '....hh......', '............', '............'],
  flask: ['............', '....ssss....', '.....ww.....', '.....ww.....', '....wwww....', '...whhhhw...', '..whhHhhhw..', '..whHhhhhw..', '..whhhhhhw..', '...whhhhw...', '....wwww....', '............'],
  bowl: ['............', '....w..w....', '...w..w.....', '....w..w....', '............', '..hhhhhhhh..', '.ssHhhhHhss.', '.ssssssssss.', '..ssssssss..', '...ssssss...', '............', '............'],
  arrow: ['.........hh.', '........hhh.', '.......shh..', '......ss....', '.....ss.....', '....ss......', '...ss.......', '.wss........', 'wws.........', 'www.........', '.ww.........', '............'],
  bell: ['.....ss.....', '....s..s....', '.....hh.....', '....hhhh....', '...hHhhhh...', '...hHhhhh...', '...hHhhhh...', '..hhHhhhhh..', '..hhhhhhhh..', '.hhhhhhhhhh.', '.....ss.....', '............'],
  strand: ['..h....h....', '..hh..hh....', '...hhhh.....', '....HH......', '...hhhh.....', '..hh..hh....', '..h....h....', '..hh..hh....', '...hhhh.....', '....HH......', '...hhhh.....', '..hh..hh....'],
  hide: ['.h........h.', '.hh.hhhh.hh.', '..hhhhhhhh..', '..hhHHHHhh..', '...hHHHHh...', '...hHHHHh...', '...hHHHHh...', '..hhHHHHhh..', '..hhhhhhhh..', '.hh.hhhh.hh.', '.h...hh...h.', '............']
};
const SPRMAP = { stick: ['stick'], coal: ['lump', '#33373e'], rawiron: ['lump', '#c4936c'], iron: ['bar', '#c9d1d6'], rawsilver: ['lump', '#bfd2de'], silver: ['bar', '#eef6fb'], shard: ['crystal', '#ff9a2e'], hide: ['hide', '#8a6440'], wax: ['lump', '#dccfb2'], dust: ['dots', '#aaa5b4'], meat: ['food', '#c25a50'], roast: ['food', '#96582c'], berries: ['dots', '#6296e2'], stew: ['bowl', '#b5622c'], tonic: ['flask', '#d2403c'], emberdraught: ['flask', '#ff9a2e'], arrow: ['arrow', '#aeb8bf'], bell: ['bell', '#d4aa4c'], heartwick: ['strand', '#ffb04a'], strand1: ['strand', '#5fa8b8'], strand2: ['strand', '#7f9c50'], strand3: ['strand', '#c4e4f2'], watchbadge: ['bar', '#d4aa4c'], hymnal: ['hide', '#5fa8b8'], forgeheart: ['crystal', '#d9572e'], duskscale: ['crystal', '#aaa5b4'] };
const shadeHex = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[16, 8, 0].map(s => Math.min(255, ((n >> s) & 255) * k) | 0)})`; };
function spriteFor(it) { return it.tool ? [it.tool, it.col] : it.weapon ? [it.weapon, it.col] : it.armor ? ['armor', it.col] : it.charm ? ['charm', it.col] : SPRMAP[it.key] || ['lump', '#999999']; }
function makeIcons() {
  for (const k in ITEMS) {
    const it = ITEMS[k], c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const b = it.block && BLOCKS[it.block];
    if (b && b.shape === 'cross') x.drawImage(texCanvas(b.tex[0]), 4, 4, 40, 40);
    else if (b) {
      const bx = b.box || [0, 0, 0, 16, 16, 16], s = 1.32, face = (a, bb, cc, d, e, f, ti, sx, sy, sw, sh, dark) => { x.setTransform(a, bb, cc, d, e, f); x.drawImage(texCanvas(ti), sx, sy, sw, sh, 0, 0, sw, sh); if (dark) { x.fillStyle = `rgba(8,12,20,${dark})`; x.globalCompositeOperation = 'source-atop'; x.fillRect(0, 0, sw, sh); x.globalCompositeOperation = 'source-over'; } };
      const w = bx[3] - bx[0], h = bx[4] - bx[1], d = bx[5] - bx[2], big = Math.max(w, h, d) < 11 ? 1.4 : 1, S = s * big, px = (X, Y, Z) => [24 + (X - Z) * S * .87 - (w - d) * S * .435, 24 + (X + Z) * S * .5 - Y * S - (w + d) * S * .25 + h * S * .5];
      const p = px(0, h, 0); face(S * .87, S * .5, -S * .87, S * .5, p[0], p[1], b.tex[0], 0, 0, w, d, 0);
      const q = px(0, h, d); face(S * .87, S * .5, 0, S, q[0], q[1], b.tex[1], 0, 16 - h, w, h, .22);
      const r = px(w, h, d); face(S * .87, -S * .5, 0, S, r[0], r[1], b.tex[1], 0, 16 - h, d, h, .42);
      x.setTransform(1, 0, 0, 1, 0, 0);
    } else {
      const [s, col = '#a1784e'] = spriteFor(it), g = SPR[s];
      const cm = { h: shadeHex(col, .86), H: shadeHex(col, 1.22), s: it.tool || it.weapon || s === 'stick' || s === 'arrow' ? '#7b5836' : shadeHex(col, .6), b: '#5a4030', w: '#d9e3e6' };
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (g[j][i] !== '.') { x.fillStyle = 'rgba(10,14,18,.55)'; x.fillRect(i * 4 - 1, j * 4 - 1, 6, 6); }
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (g[j][i] !== '.') { x.fillStyle = cm[g[j][i]]; x.fillRect(i * 4, j * 4, 4, 4); }
    }
    ICONS[k] = c.toDataURL();
  }
}
