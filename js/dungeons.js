'use strict';
const TABLETS = {}, GATES = {}, ARENALAMPS = [], DEEPBOX = {};
const TABLET = {
  v1: ['Verse on the font', 'The child called first, and the water listened. The net-man answered from his boat. The tide came last, and it came for everyone. Ring us as we went.'],
  v2: ['Shift board', 'Three fires turn the great door. West, east and north-east. One lump of pitchcoal each. If the bridge is out again, tell Halvar. Do not go down for the tools.'],
  v3: ['Scratched into silk', 'It hates a lit lamp. We lit four and the wall went soft like butter. Each one we lit, they came for us. Keep your back to the flame.'],
  m1: ["Lampmaker's mark, one", 'Hung the choir lamps today. The Cantor asked for a light that would never go out. I told him no such lamp exists. He said he would look for one under the water.'],
  m2: ["Lampmaker's mark, two", 'Halvar Orrick paid me in iron. Good man. He says his arms are tired and the forge is not. He asked if a man could be cast. I laughed. He did not.'],
  m3: ["Lampmaker's mark, three", 'Followed the moth here. She was sitting on her eggs in the snow, and she was so cold. I left her my lamp. If that was wrong, then I was wrong, and I would do it again.']
};

function deep(s, style) {
  const air = new Set(), D = { fy: s.h }, at = (u, y, v) => [s.x + u, y, s.z - v], K = (x, y, z) => (y * 4096 + z + 2048) * 4096 + x + 2048;
  D.cut = (u0, y0, v0, u1, y1, v1) => { for (let y = y0; y <= y1; y++) for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) air.add(K(...at(u, y, v))); };
  D.room = (u, v, hw, hd, H) => D.cut(u - hw, D.fy + 1, v - hd, u + hw, D.fy + H, v + hd);
  D.cave = (u, v, r, H) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const q = Math.hypot(a, b) / (r + .4) + (hash2(u + a, v + b, 7) - .5) * .12; if (q > 1) continue; const h = Math.max(2, Math.round(H * Math.sqrt(1 - q * q))); D.cut(u + a, D.fy + 1, v + b, u + a, D.fy + h, v + b); } };
  D.tunnel = (u0, v0, u1, v1, H = 3) => { const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 2); for (let i = 0; i <= n; i++) { const u = Math.round(lerp(u0, u1, i / n)), v = Math.round(lerp(v0, v1, i / n)); D.cut(u - 1, D.fy + 1, v - 1, u + 1, D.fy + H, v + 1); } };
  D.stairs = (v, n) => { for (let i = 0; i < n; i++) { D.fy--; D.cut(-1, D.fy + 1, v + i, 1, D.fy + 4, v + i); } };
  D.set = (u, y, v, id) => sset(...at(u, D.fy + y, v), id);
  D.shell = () => {
    for (const k of air) {
      const x = k % 4096 - 2048, q = Math.floor(k / 4096), z = q % 4096 - 2048, y = Math.floor(q / 4096); sset(x, y, z, 0);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) if (y + b < s.h && !air.has(K(x + a, y + b, z + c))) sset(x + a, y + b, z + c, style(x + a, y + b, z + c, b));
    }
  };
  D.mob = (type, ...list) => { for (const [u, v, y = 1] of list) SPAWNS.push({ x: s.x + u + .5, y: D.fy + y, z: s.z - v + .5, type, site: s.id }); };
  D.chest = (u, v, table, y = 1) => lootChest(...at(u, D.fy + y, v), table);
  D.tablet = (u, v, id, y = 1) => { D.set(u, y, v, B.tablet); TABLETS[bkey(...at(u, D.fy + y, v))] = id; };
  D.gate = v => { GATES[s.id] = []; for (let u = -1; u <= 1; u++) for (let j = 1; j <= 3; j++) { D.set(u, j, v, B.seal); GATES[s.id].push(at(u, D.fy + j, v)); } };
  D.arena = v => { s.arena = [s.x + .5, D.fy + 1, s.z - v + .5]; };
  D.porch = (a, b) => {
    sbox(s.x - 4, s.h, s.z - 5, s.x + 4, s.h, s.z + 5, (x, _, z) => hash2(x, z, 3) < .5 ? a : b);
    for (const u of [-3, 3]) for (const v of [-4, 0, 4]) { for (let j = 1; j <= 4; j++) sset(s.x + u, s.h + j, s.z - v, a); sset(s.x + u, s.h + 5, s.z - v, v ? b : B.lantern); }
    sbox(s.x - 3, s.h + 5, s.z - 4, s.x + 3, s.h + 5, s.z - 4, a); sbox(s.x - 3, s.h + 1, s.z - 21, s.x + 3, s.h + 6, s.z - 5, 0);
    for (let v = 5; v <= 9; v++) for (const u of [-2, 2]) sset(s.x + u, s.h + 1, s.z - v, a);
    for (let u = -2; u <= 2; u++) sset(s.x + u, s.h + 1, s.z - 10, a);
  };
  return D;
}

function sunkenChoir(s) {
  const D = deep(s, (x, y, z, b) => b < 0 ? (hash2(x, z, 4) < .3 ? B.wardmoss : B.wardcut) : hash2(x + y * 7, z, 5) < .4 ? B.wardmoss : B.wardcut);
  D.stairs(5, 18); D.room(0, 28, 6, 5, 6); D.tunnel(0, 33, 0, 38, 4); D.room(0, 50, 10, 12, 9);
  D.tunnel(-10, 49, -16, 49, 4); D.tunnel(10, 49, 16, 49, 4); D.room(-20, 49, 5, 5, 6); D.room(20, 49, 5, 5, 6); D.tunnel(0, 62, 0, 68, 4); D.room(0, 77, 9, 9, 9);
  for (const u of [-6, 5]) D.cut(u, D.fy, 40, u + 1, D.fy, 57);
  D.shell(); D.porch(B.mossbrick, B.stonebrick);
  for (const u of [-6, 5]) for (let v = 40; v <= 57; v++) for (const a of [0, 1]) D.set(u + a, 0, v, B.water);
  for (const u of [-8, 8]) for (const v of [42, 47, 53, 58]) { for (let j = 1; j <= 9; j++) D.set(u, j, v, j % 4 === 2 ? B.waxblock : B.stonebrick); if (v % 2) D.set(u + (u < 0 ? 1 : -1), 3, v, B.lantern); }
  for (const [u, v] of [[-5, 24], [5, 24], [-5, 32], [5, 32], [-24, 45], [24, 45], [-24, 53], [24, 53], [-8, 69], [8, 69], [-8, 85], [8, 85]]) { D.set(u, 1, v, B.brick); D.set(u, 2, v, B.torch); }
  for (const v of [44, 47, 50, 53]) for (const u of [-3, -2, 2, 3]) D.set(u, 1, v, B.plankslab);
  D.tablet(0, 32, 'v1'); D.set(-20, 1, 49, B.bellchild); D.set(20, 1, 49, B.bellnet);
  for (let u = 7; u <= 10; u++) for (let v = 59; v <= 62; v++) for (let j = 1; j <= 3; j++) if (u - 6 >= j || v === 62) D.set(u, j, v, B.stonebrick);
  D.set(10, 4, 61, B.belltide); D.gate(65); D.arena(77);
  for (const u of [-9, 9]) D.set(u, 1, 77, B.belldeep);
  D.mob('drowned', [-3, 29], [4, 41], [-4, 55], [2, 58], [-21, 46], [21, 52], [-18, 52]); D.mob('chanter', [0, 60], [21, 46]); D.mob('waxen', [4, 26], [-1, 45]);
  D.chest(-23, 51, 'deep:w1'); D.chest(23, 51, 'deep'); D.chest(0, 85, 'hoard:d1'); D.tablet(-4, 86, 'm1');
  DEEPBOX[s.id] = [s.x - 27, s.z - 88, s.x + 27, s.z - 8];
}

function deepworks(s) {
  const D = deep(s, (x, y, z, b) => b < 0 ? (hash2(x, z, 4) < .2 ? B.wardcut : B.wardstone) : (y * 3 + x) % 7 === 0 && b === 0 ? B.wardbeam : B.wardstone);
  D.stairs(5, 18); D.room(0, 28, 6, 5, 6); D.stairs(34, 11); D.cut(-1, D.fy + 1, 45, 1, D.fy + 4, 47); D.room(0, 59, 11, 12, 10);
  D.tunnel(-11, 52, -17, 52, 4); D.tunnel(11, 52, 17, 52, 4); D.tunnel(11, 67, 17, 67, 4); D.room(-21, 52, 5, 4, 6); D.room(21, 52, 5, 4, 6); D.room(21, 67, 5, 4, 6); D.tunnel(0, 71, 0, 77, 4); D.room(0, 86, 10, 9, 10);
  D.cut(-11, D.fy - 4, 56, 11, D.fy, 62);
  D.shell(); D.porch(B.brick, B.stonebrick);
  for (let v = 56; v <= 62; v++) if (v !== 59 && v !== 58) for (let u = -1; u <= 1; u++) D.set(u, 0, v, B.darkplanks);
  for (let i = 0; i < 5; i++) for (let j = 0; j <= i; j++) for (const [u, v] of [[10, 58 + i], [11, 58 + i], [-10, 60 - i], [-11, 60 - i]]) D.set(u, j - 4, v, B.stonebrick);
  for (const u of [-9, 9]) for (const v of [49, 69]) for (let j = 1; j <= 10; j++) D.set(u, j, v, j % 5 === 3 ? B.darkplanks : B.brick);
  for (const [u, v] of [[-8, 49], [8, 49], [-8, 69], [8, 69], [-9, 78], [9, 78], [-9, 94], [9, 94]]) D.set(u, 3, v, B.lantern); for (const u of [-5, 5]) { D.set(u, 12, 24, B.brick); D.set(u, 13, 24, B.lantern); }
  for (const [u, v, w] of [[-26, 52, 1], [26, 52, -1], [26, 67, -1]]) { D.set(u, 1, v, B.furnacecold); for (const q of [-1, 1]) { D.set(u, 1, v + q, B.brick); D.set(u, 2, v + q, B.torch); } for (const q of [-3, 3]) { D.set(u, 1, v + q, B.coalore); D.set(u, 2, v + q, B.coalore); D.set(u + w, 1, v + q, B.coalore); } }
  D.tablet(5, 28, 'v2', 12); D.gate(74); D.arena(86);
  for (const u of [-6, 5]) for (const v of [82, 90]) for (const a of [0, 1]) for (const b of [0, 1]) for (let j = 1; j <= 10; j++) D.set(u + a, j, v + b, j % 5 === 0 ? B.ironore : B.wardstone);
  D.set(-4, 1, 95, B.anvil); D.set(4, 1, 95, B.kiln); D.set(-10, 1, 86, B.kiln); D.set(10, 1, 86, B.kiln);
  D.mob('cinder', [-3, 50], [5, 53], [-20, 50], [20, 54], [19, 65], [-6, 66], [3, 68]); D.mob('waxen', [-3, 27, 12], [3, 30, 12]); D.mob('cinder', [-7, 59, -4], [3, 60, -4]); D.mob('chanter', [22, 69]);
  D.chest(-5, 61, 'deep:w2', -4); D.chest(18, 70, 'works'); D.chest(18, 49, 'works'); D.chest(0, 94, 'hoard:d2'); D.tablet(7, 94, 'm2');
  DEEPBOX[s.id] = [s.x - 28, s.z - 97, s.x + 28, s.z - 8];
}

function greyNursery(s) {
  const D = deep(s, (x, y, z, b) => hash2(x + y * 5, z, 6) < (b < 0 ? .35 : .75) ? B.wardsilk : B.wardslate);
  D.stairs(5, 18); D.cave(0, 28, 6, 6); D.tunnel(0, 32, 0, 38); D.cave(0, 46, 9, 8);
  const lobes = [[-20, 40], [20, 40], [-18, 60], [18, 60]]; for (const [u, v] of lobes) { D.tunnel(0, 46, u, v); D.cave(u, v, 5, 6); }
  D.tunnel(0, 54, 0, 67); D.cave(0, 77, 12, 10);
  D.shell(); D.porch(B.ice, B.slate);
  for (const [u, v] of lobes) D.set(u, 1, v, B.dusklamp);
  for (const [u, v] of [[-7, 70], [7, 70], [-7, 84], [7, 84]]) { D.set(u, 1, v, B.dusklamp); ARENALAMPS.push([s.x + u, D.fy + 1, s.z - v]); }
  for (const [u, v] of [[-3, 25], [4, 30], [-5, 43], [6, 49], [-3, 52], [-22, 42], [18, 37], [-16, 62], [20, 58], [-9, 78], [9, 76]]) D.set(u, 1, v, B.mushroom);
  for (const [u, v] of [[4, 42], [-6, 48], [-22, 38], [22, 43], [-20, 63], [15, 62], [-4, 86], [5, 86], [3, 68]]) { D.set(u, 1, v, B.waxblock); D.set(u, 2, v, B.waxblock); }
  D.set(-3, 1, 27, B.brick); D.set(-3, 2, 27, B.torch); D.tablet(3, 27, 'v3'); D.gate(61); D.arena(77);
  D.mob('grub', [-2, 44], [3, 48], [1, 51], [-18, 41], [-21, 40], [19, 41], [21, 38], [-17, 58], [19, 61], [16, 59]); D.mob('spitter', [-4, 50], [21, 42], [-19, 62]);
  D.chest(-23, 41, 'deep:w3'); D.chest(21, 62, 'deep'); D.chest(0, 87, 'hoard:d3'); D.tablet(-3, 87, 'm3');
  DEEPBOX[s.id] = [s.x - 27, s.z - 91, s.x + 27, s.z - 8];
}
function buildDungeons() { sunkenChoir(SITE.d1); deepworks(SITE.d2); greyNursery(SITE.d3); }
const deepAt = (x, y, z) => { for (const id in DEEPBOX) { const b = DEEPBOX[id]; if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3] && y < SITE[id].h - 3) return id; } return null; };
