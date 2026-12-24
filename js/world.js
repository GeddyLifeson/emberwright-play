'use strict';
const CH = 96, SEA = 28, MAPR = 440;
const SITES = [
  { id: 'village', name: 'Wickholt', x: 0, z: 0, h: 34, r: 34, kind: 'village' },
  { id: 'fen', name: 'Fenlight', x: -205, z: 55, h: 33, r: 17, kind: 'beacon', boss: 'ringer' },
  { id: 'pine', name: 'Pinewatch', x: 200, z: -70, h: 42, r: 17, kind: 'beacon', boss: 'hulk' },
  { id: 'rime', name: 'Rimespire', x: -85, z: -245, h: 52, r: 17, kind: 'beacon', boss: 'priest' },
  { id: 'crown', name: 'The Crown', x: 130, z: -285, h: 72, r: 26, kind: 'crown', boss: 'moth' },
  { id: 'b1', name: 'Tallow Barrow', x: 62, z: 78, h: 35, r: 9, kind: 'barrow' },
  { id: 'b2', name: 'Barrow of Nine Wicks', x: -98, z: -84, h: 37, r: 9, kind: 'barrow' },
  { id: 'b3', name: 'Gutterdeep', x: 150, z: 90, h: 38, r: 9, kind: 'barrow' },
  { id: 'b4', name: 'The Cold Pantry', x: 40, z: -180, h: 46, r: 9, kind: 'barrow' },
  { id: 'b5', name: 'Hollow of Saint Mote', x: -150, z: 190, h: 35, r: 9, kind: 'barrow' },
  { id: 'c1', name: 'Snuffer camp', x: -70, z: 45, h: 35, r: 9, kind: 'camp' },
  { id: 'c2', name: "Tollman's camp", x: 105, z: -20, h: 38, r: 9, kind: 'camp' },
  { id: 'c3', name: 'Ice-road camp', x: -20, z: -130, h: 41, r: 9, kind: 'camp' },
  { id: 'c4', name: 'Peat-cutter ruin', x: -130, z: 110, h: 33, r: 9, kind: 'camp' },
  { id: 't1', name: 'Old Lampmaker tower', x: 45, z: -62, h: 40, r: 8, kind: 'tower' },
  { id: 't2', name: 'Saltwind tower', x: 60, z: 215, h: 36, r: 8, kind: 'tower' },
  { id: 'd1', name: 'The Sunken Choir', x: -252, z: -134, h: 37, r: 9, kind: 'deep', boss: 'cantor' },
  { id: 'd2', name: 'Orrick Deepworks', x: 102, z: -128, h: 44, r: 9, kind: 'deep', boss: 'thrall' },
  { id: 'd3', name: 'The Grey Nursery', x: 222, z: -224, h: 37, r: 9, kind: 'deep', boss: 'widow' }
];
const SITE = Object.fromEntries(SITES.map(s => [s.id, s]));

function rawHeight(x, z) {
  const wx = x + noise2(x / 60, z / 60) * 18, wz = z + noise2(x / 60 + 40, z / 60) * 18;
  let h = 36 + fbm(wx / 130, wz / 130, 4) * 26;
  const north = smooth(-60, -230, z + noise2(x / 90, 3.3) * 50);
  const m = ridged(wx / 150 + 5, wz / 150, 4);
  h += north * (6 + Math.max(0, m - .25) * 62);
  h += smooth(40, 210, x) * Math.max(0, m - .42) * 34;
  const moor = smooth(-70, -170, x) * (1 - north);
  h = lerp(h, 30.5 + fbm(wx / 45, wz / 45, 3) * 9, moor * .8);
  const riv = Math.abs(noise2(wx / 190 + 9, wz / 190 - 4)) * (1 - north * .8);
  h = lerp(Math.min(h, SEA - 4), h, smooth(.012, .075, riv));
  h += smooth(120, 24, Math.hypot(x - 130, z + 285)) * 30 + smooth(85, 20, Math.hypot(x, z)) * 7 + smooth(70, 15, Math.hypot(x + 85, z + 245)) * 9;
  const r = Math.hypot(x, z) + noise2(x / 70, z / 70) * 40;
  return lerp(h, 14, smooth(MAPR - 95, MAPR - 10, r));
}
function heightF(x, z) {
  let h = rawHeight(x, z);
  for (const s of SITES) {
    const d = Math.hypot(x - s.x, z - s.z), f = s.kind === 'crown' ? 34 : 18;
    if (d < s.r + f) h = lerp(s.h, h, smooth(s.r, s.r + f, d));
  }
  return clamp(h, 6, CH - 10);
}
function biomeAt(x, z, h) {
  const j = noise2(x / 38, z / 38) * 34;
  if (z + j < -150 || h > 60 + j * .2) return 'tundra';
  if (x + j < -92) return 'moor';
  if (x + j > 82 || z + j < -85) return 'pine';
  return 'heath';
}
const BIOME = { heath: 'The Lamp Heath', moor: 'Amber Moor', pine: 'The Pinewold', tundra: 'The White Reach' };

const hcache = new Map();
const ckey = (cx, cz) => (cx + 512) * 1024 + cz + 512;
function hmap(cx, cz) {
  const k = ckey(cx, cz); let m = hcache.get(k);
  if (!m) { m = new Uint8Array(256); for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) m[z * 16 + x] = heightF(cx * 16 + x, cz * 16 + z) | 0; hcache.set(k, m); }
  return m;
}
const groundH = (x, z) => { x = Math.floor(x); z = Math.floor(z); return hmap(x >> 4, z >> 4)[(z & 15) * 16 + (x & 15)]; };

const STRUCT = new Map(), LOOT = new Map(), SPAWNS = [], NPCPOS = {}, BRAZIER = {};
const bkey = (x, y, z) => x + ',' + y + ',' + z;
function sset(x, y, z, id) {
  if (y < 1 || y >= CH) return;
  const k = ckey(x >> 4, z >> 4); let m = STRUCT.get(k); if (!m) STRUCT.set(k, m = new Map());
  m.set((y << 8) | ((z & 15) << 4) | (x & 15), id);
}
function sbox(x0, y0, z0, x1, y1, z1, id, hollow) {
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    const edge = x === x0 || x === x1 || z === z0 || z === z1;
    if (hollow && !edge) { sset(x, y, z, 0); continue; }
    sset(x, y, z, typeof id === 'function' ? id(x, y, z) : id);
  }
}
const lootChest = (x, y, z, table) => { sset(x, y, z, B.chest); LOOT.set(bkey(x, y, z), table); };

function house(cx, cz, w, d, y, door, opt = {}) {
  const x0 = cx - w, x1 = cx + w, z0 = cz - d, z1 = cz + d, H = opt.h || 4;
  sbox(x0, y - 3, z0, x1, y - 1, z1, B.cobble);
  sbox(x0, y, z0, x1, y, z1, B.planks);
  sbox(x0 + 1, y + 1, z0 + 1, x1 - 1, y + H + d + 2, z1 - 1, 0);
  for (let j = 1; j <= H; j++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (x !== x0 && x !== x1 && z !== z0 && z !== z1) continue;
    const c = (x === x0 || x === x1) && (z === z0 || z === z1);
    const win = j === 2 && !c && ((x === x0 || x === x1) ? (z - z0) % 3 === 2 : (x - x0) % 3 === 2);
    sset(x, y + j, z, c ? B.pinelog : j === 1 ? B.cobble : win ? B.glass : j === H ? B.darkplanks : opt.wall || B.timber);
  }
  for (let i = 0; i <= d + 1; i++) {
    const yy = y + H + (i >> 1) + 0, full = i & 1;
    for (let x = x0 - 1; x <= x1 + 1; x++) for (const z of [z0 - 1 + i, z1 + 1 - i]) {
      sset(x, yy + (full ? 0 : 0) + 1, z, full ? opt.roof || B.thatch : opt.slab || B.thatchslab);
    }
    if (i >= 1) for (const x of [x0, x1]) for (let z = z0 - 1 + i + 1; z <= z1 - i; z++) for (let k = y + H + 1; k <= yy + (full ? 1 : 0); k++) sset(x, k, z, B.plaster);
  }
  const [dx, dz] = door === 'n' ? [cx, z0] : door === 's' ? [cx, z1] : door === 'w' ? [x0, cz] : [x1, cz];
  const ox = door === 'w' ? -1 : door === 'e' ? 1 : 0, oz = door === 'n' ? -1 : door === 's' ? 1 : 0;
  sset(dx, y + 1, dz, 0); sset(dx, y + 2, dz, 0);
  sset(dx + ox, y, dz + oz, B.cobble); sset(dx + ox, y + 1, dz + oz, 0); sset(dx + ox, y + 2, dz + oz, 0);
  sset(cx, y + H, cz, B.lantern);
  sset(dx + ox + (oz ? 1 : 0), y + 3, dz + oz + (ox ? 1 : 0), B.lantern);
}
function tower(s, h, broken) {
  const { x, z } = s, y = s.h, R = 6, r = rng(s.x * 31 + s.z);
  for (let j = -4; j <= h; j++) for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) {
    const d = Math.hypot(a, b); if (d > R + .3) continue;
    const ring = d > R - .8;
    if (j < 0) { sset(x + a, y + j, z + b, B.brick); continue; }
    if (j === 0 || j === h) { sset(x + a, y + j, z + b, B.stonebrick); continue; }
    if (!ring) { sset(x + a, y + j, z + b, 0); continue; }
    if (broken && j > 4 && r() < .09) { sset(x + a, y + j, z + b, 0); continue; }
    sset(x + a, y + j, z + b, j % 6 === 4 && (a === 0 || b === 0) ? 0 : r() < .3 ? B.mossbrick : r() < .5 ? B.brick : B.stonebrick);
  }
  for (let j = 1; j <= 3; j++) for (const a of [-1, 0, 1]) sset(x + a, y + j, z + R, 0), sset(x + a, y + j, z + R - 1, 0);
  const path = []; for (let b = 3; b > -3; b--) path.push([3, b]); for (let a = 3; a > -3; a--) path.push([a, -3]); for (let b = -3; b < 3; b++) path.push([-3, b]); for (let a = -3; a < 3; a++) path.push([a, 3]);
  let top = 0;
  for (let i = 0; i < (h) * 2; i++) {
    const [a, b] = path[(i + 2) % path.length], yy = y + 1 + (i >> 1); if (yy > y + h) break;
    const gone = broken && ((i > 13 && i < 20) || (i > 27 && i < 33));
    if (yy >= y + h - 3) sset(x + a, y + h, z + b, 0);
    if (!gone) sset(x + a, yy, z + b, i & 1 ? B.stonebrick : B.brickslab);
    top = i;
  }
  for (let q = 0; q < 24; q++) { const t = q / 24 * TAU, a = Math.round(Math.cos(t) * R), b = Math.round(Math.sin(t) * R); if (q % 2) sset(x + a, y + h + 1, z + b, B.stonebrick); }
  return y + h;
}
function barrow(s) {
  const { x, z } = s, y = s.h, r = rng(s.x * 97 + s.z * 13);
  for (let a = -6; a <= 6; a++) for (let b = -7; b <= 5; b++) for (let j = 0; j < 5; j++) if (Math.hypot(a, b * .9 + 1, j * 1.5) < 6.4) sset(x + a, y + j, z + b, j > 2 || Math.hypot(a, b) > 5 ? biomeTurf(x, z, y) : B.dirt);
  sbox(x - 2, y, z + 3, x + 2, y + 3, z + 6, B.mossbrick);
  sbox(x - 1, y + 1, z - 2, x + 1, y + 2, z + 7, 0); sset(x - 2, y + 2, z + 7, B.torch); sset(x - 2, y + 1, z + 7, B.fence); sset(x + 2, y + 2, z + 7, B.torch); sset(x + 2, y + 1, z + 7, B.fence);
  sbox(x - 1, y, z - 2, x + 1, y, z + 6, B.stonebrick);
  let fy = y, cz = z - 2;
  const wall = () => r() < .35 ? B.mossbrick : r() < .3 ? B.brick : B.stonebrick;
  const D = 16;
  for (let i = 0; i < D * 1; i++) {
    cz--; fy--;
    for (let a = -2; a <= 2; a++) for (let j = -1; j <= 5; j++) sset(x + a, fy + j, cz, Math.abs(a) === 2 || j === 5 || j <= -1 ? wall() : 0);
    for (let a = -1; a <= 1; a++) sset(x + a, fy, cz, B.stonebrick);
    if (i % 5 === 2) sset(x - 1, fy + 3, cz, B.lantern);
  }
  const room = (cx, czz, w, d, h, deco) => {
    sbox(cx - w - 1, fy - 1, czz - d - 1, cx + w + 1, fy + h + 1, czz + d + 1, wall);
    sbox(cx - w, fy + 1, czz - d, cx + w, fy + h, czz + d, 0); sbox(cx - w, fy, czz - d, cx + w, fy, czz + d, () => r() < .12 ? B.waxblock : B.stonebrick);
    for (const [a, b] of [[-w + 1, -d + 1], [w - 1, -d + 1], [-w + 1, d - 1], [w - 1, d - 1]]) if (deco) for (let j = 1; j <= h; j++) sset(cx + a, fy + j, czz + b, j === 2 ? B.waxblock : B.brick);
  };
  const hall = (x0, z0, x1, z1) => {
    const zx = Math.sign(x1 - x0), zz = Math.sign(z1 - z0); let a = x0, b = z0;
    for (; ;) {
      for (let p = -1; p <= 1; p++) for (let j = 1; j <= 3; j++) sset(a + (zz ? p : 0), fy + j, b + (zx ? p : 0), 0);
      for (let p = -1; p <= 1; p++) { sset(a + (zz ? p : 0), fy, b + (zx ? p : 0), B.stonebrick); sset(a + (zz ? p : 0), fy + 4, b + (zx ? p : 0), wall()); }
      for (const p of [-2, 2]) for (let j = 0; j <= 4; j++) sset(a + (zz ? p : 0), fy + j, b + (zx ? p : 0), wall());
      if (a === x1 && b === z1) break; a += zx; b += zz;
    }
  };
  const c1 = cz - 7, c2x = x + 18, c3 = c1 - 21;
  hall(x + 5, c1, c2x - 5, c1); hall(x - 5, c1, x - 13, c1); hall(x, c1 - 5, x, c3 + 7);
  room(x, c1, 6, 6, 6, true); room(c2x, c1, 5, 5, 5, false); room(x - 18, c1, 5, 5, 5, false); room(x, c3, 8, 7, 7, true);
  for (const [hx0, hz0, vert] of [[x + 7, c1, 1], [x + 12, c1, 1], [x - 7, c1, 1], [x - 12, c1, 1], [x, c1 - 7, 0], [x, c3 + 8, 0], [x, c1 + 7, 0]]) for (let p = -1; p <= 1; p++) for (let j = 1; j <= 3; j++) sset(hx0 + (vert ? 0 : p), fy + j, hz0 + (vert ? p : 0), 0);
  sset(x + 5, fy + 5, c1, B.lantern); sset(x, fy + 6, c3, B.lantern);
  for (const [a, b] of [[-3, -2], [3, 2], [-2, 3]]) { sset(x + a, fy + 1, c1 + b, B.waxblock); SPAWNS.push({ x: x + a + 1.5, y: fy + 1, z: c1 + b + .5, type: 'waxen', site: s.id }); }
  SPAWNS.push({ x: c2x + .5, y: fy + 1, z: c1 + .5, type: 'chanter', site: s.id }, { x: c2x - 2, y: fy + 1, z: c1 + 2.5, type: 'waxen', site: s.id }, { x: x - 17.5, y: fy + 1, z: c1 + .5, type: 'waxen', site: s.id }, { x: x - 19.5, y: fy + 1, z: c1 - 2.5, type: 'waxen', site: s.id });
  SPAWNS.push({ x: x + .5, y: fy + 1, z: c3 + .5, type: 'warden', site: s.id }, { x: x - 4.5, y: fy + 1, z: c3 + 1.5, type: 'waxen', site: s.id }, { x: x + 5.5, y: fy + 1, z: c3 + 1.5, type: 'chanter', site: s.id });
  lootChest(c2x + 3, fy + 1, c1, 'barrow'); lootChest(x - 21, fy + 1, c1, 'barrow'); lootChest(x, fy + 1, c3 - 6, 'boss:' + s.id);
  for (const a of [-2, 2]) { sset(x + a, fy + 1, c3 - 6, B.brick); sset(x + a, fy + 2, c3 - 6, B.torch); }
  for (let i = 0; i < 6; i++) sset(x - 7 + (r() * 14 | 0), fy + 1, c3 - 5 + (r() * 10 | 0), B.mushroom);
  s.deep = [x + .5, fy + 1, c3 + .5];
}
const biomeTurf = (x, z, h) => ({ heath: B.grass, moor: B.amber, pine: B.grass, tundra: B.snowturf })[biomeAt(x, z, h)];

const ROAD = new Set(), LAMPS = [], ROADS = [['village', 'fen'], ['village', 't1'], ['t1', 'b4'], ['b4', 'rime'], ['village', 'c2'], ['c2', 'pine'], ['village', 'b1'], ['b1', 'b3'], ['b1', 't2'], ['b4', 'crown'], ['c1', 'c4'], ['c4', 'b5'], ['t1', 'b2']];
const rkey = (x, z) => (x + 2048) * 4096 + z + 2048;
function buildRoads() {
  ROADS.forEach(([a, b], n) => {
    const A = SITE[a], C = SITE[b], L = Math.hypot(C.x - A.x, C.z - A.z), nx = -(C.z - A.z) / L, nz = (C.x - A.x) / L; let next = 46, side = 1;
    for (let s = A.r - 2; s < L - (C.kind === 'crown' ? 24 : 8); s += .7) {
      const o = noise2(s / 42, n * 7.7) * 22 * Math.sin(s / L * Math.PI), x = Math.round(lerp(A.x, C.x, s / L) + nx * o), z = Math.round(lerp(A.z, C.z, s / L) + nz * o);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { ROAD.add(rkey(x + i, z + j)); if (groundH(x + i, z + j) <= SEA) sset(x + i, SEA + 1, z + j, B.planks); }
      if (s > next && s < L - C.r - 8) { const lx = x + Math.round(nx * 3 * side), lz = z + Math.round(nz * 3 * side), h = groundH(lx, lz); if (h > SEA) { sset(lx, h, lz, B.cobble); sset(lx, h + 1, lz, B.fence); sset(lx, h + 2, lz, B.fence); sset(lx, h + 3, lz, B.deadlamp); LAMPS.push([lx, h + 3, lz]); ROAD.add(rkey(lx, lz)); next = s + 44; side = -side; } }
    }
  });
}
function buildStructures() {
  buildRoads();
  const y = SITE.village.h;
  for (let a = -30; a <= 30; a++) for (const w of [-1, 0, 1]) if (hash2(a, w, 5) < .86) { sset(a, y, w, hash2(a, w) < .5 ? B.cobble : B.stonebrick); sset(w, y, a, hash2(w, a) < .5 ? B.cobble : B.stonebrick); }
  sbox(-4, y, -4, 4, y, 4, (x, _, z) => (x + z) & 1 ? B.stonebrick : B.cobble);
  sbox(-1, y + 1, -1, 1, y + 1, 1, B.stonebrick); sset(0, y + 2, 0, B.emberglass); for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { sset(a, y + 2, b, B.fence); sset(a, y + 3, b, B.fence); sset(a, y + 4, b, B.darkplanks); } sbox(-1, y + 4, 0, 1, y + 4, 0, B.darkplanks); sbox(0, y + 4, -1, 0, y + 4, 1, B.darkplanks); sset(0, y + 5, 0, B.brickslab);
  house(0, -16, 7, 4, y, 's', { h: 5, wall: B.timber, roof: B.brick, slab: B.brickslab });
  house(15, -9, 4, 4, y, 'w'); house(-15, -9, 4, 4, y, 'e', { roof: B.darkplanks, slab: B.plankslab }); house(16, 11, 5, 4, y, 'w'); house(-16, 11, 4, 4, y, 'e'); house(-5, 20, 3, 3, y, 'n', { roof: B.darkplanks, slab: B.plankslab });
  sset(13, y + 1, -11, B.kiln); sset(16, y + 1, -11, B.anvil); sset(17, y + 1, -7, B.bench); sset(9, y + 1, -6, B.kiln); sset(9, y + 1, -9, B.anvil); sset(-12, y + 1, -12, B.bench);
  for (const [a, b] of [[-5, -18], [-3, -18]]) sset(a, y + 1, b, B.bed); sset(5, y + 1, -18, B.kiln); sset(-18, y + 1, 9, B.bed); lootChest(-5, y + 1, 22, 'home'); sset(-7, y + 1, 21, B.bed); sset(-3, y + 1, 22, B.bench);
  sset(6, y + 1, 6, B.fire); for (const [a, b] of [[4, 6], [8, 6], [6, 8]]) sset(a, y + 1, b, B.plankslab);
  for (const [a, b] of [[5, 2], [-5, 2], [5, -5], [-5, -5], [20, 2], [-20, 2], [2, 25], [2, -25], [10, 18], [-10, 14]]) { sset(a, y + 1, b, B.fence); sset(a, y + 2, b, B.fence); sset(a, y + 3, b, B.lantern); }
  for (let t = 0; t < 200; t++) { const q = t / 200 * TAU, a = Math.round(Math.cos(q) * 31), b = Math.round(Math.sin(q) * 31); if (Math.abs(a) < 3 || Math.abs(b) < 3) continue; for (let j = -2; j <= 2 + (t % 2 ? 1 : 0); j++) sset(a, y + j, b, B.pinelog); }
  for (const [a, b, v] of [[31, 0, 0], [-31, 0, 0], [0, 31, 1], [0, -31, 1]]) for (const p of [-3, 3]) { const px = a + (v ? p : 0), pz = b + (v ? 0 : p); for (let j = 0; j <= 4; j++) sset(px, y + j, pz, B.stonebrick); sset(px, y + 5, pz, B.lantern); sset(px, y + 4, pz, B.banner); }
  for (let a = 20; a <= 27; a++) for (let b = 17; b <= 21; b++) if (Math.hypot(a, b) < 29) { sset(a, y, b, B.peat); sset(a, y + 1, b, (a + b) % 3 ? B.berry : 0); }
  Object.assign(NPCPOS, { tamsin: [0.5, y + 1, 5.5], bram: [10.5, y + 1, -7.5], pell: [-9.5, y + 1, -8.5], sefa: [9.5, y + 1, 7.5], dorrit: [2.5, y + 1, -10.5], corin: [-8.5, y + 1, 9.5] });

  for (const s of SITES) {
    if (s.kind === 'beacon') {
      const t = tower(s, 20, true);
      sbox(s.x - 1, t + 1, s.z - 1, s.x + 1, t + 1, s.z + 1, B.brick); sset(s.x, t + 2, s.z, B.brazier); BRAZIER[bkey(s.x, t + 2, s.z)] = s.id; s.top = t + 2;
      s.arena = [s.x + .5, s.h + 1, s.z + 13.5];
      sbox(s.x - 8, s.h, s.z + 7, s.x + 8, s.h, s.z + 16, (a, _, b) => hash2(a, b, 2) < .55 ? B.stonebrick : hash2(a, b, 3) < .5 ? B.mossbrick : biomeTurf(a, b, s.h));
      for (const [a, b] of [[-8, 7], [8, 7], [-8, 16], [8, 16]]) { const n = 2 + hash2(a, b, s.x) * 4 | 0; for (let j = 1; j <= n; j++) sset(s.x + a, s.h + j, s.z + b, B.mossbrick); if (n > 3) sset(s.x + a, s.h + n + 1, s.z + b, B.torch); }
      lootChest(s.x - 2, s.h + 1, s.z - 1, 'beacon');
    } else if (s.kind === 'tower') {
      const t = tower(s, 14, false); lootChest(s.x, t + 1, s.z, s.id === 't1' ? 'tower1' : 'barrow'); sset(s.x + 2, t + 1, s.z, B.torch);
      SPAWNS.push({ x: s.x + .5, y: s.h + 1, z: s.z + .5, type: 'waxen', site: s.id }, { x: s.x + .5, y: s.h + 1, z: s.z + 8.5, type: 'waxen', site: s.id });
    } else if (s.kind === 'barrow') barrow(s);
    else if (s.kind === 'camp') {
      sset(s.x, s.h + 1, s.z, B.fire);
      for (const [a, b] of [[-5, -3], [5, -4], [0, 6]]) { for (let k = -2; k <= 2; k++) { for (let q = 0; q < 3; q++) { sset(s.x + a - 2 + q, s.h + 1 + q, s.z + b + k, B.thatch); sset(s.x + a + 2 - q, s.h + 1 + q, s.z + b + k, B.thatch); } } }
      lootChest(s.x + 3, s.h + 1, s.z + 2, 'camp'); sset(s.x - 3, s.h + 1, s.z + 2, B.fence); sset(s.x - 3, s.h + 2, s.z + 2, B.banner);
      for (const [a, b, t] of [[2, -2, 'snuffer'], [-2, 1, 'snuffer'], [4, 4, 'snuffbow'], [-4, 5, 'snuffer']]) SPAWNS.push({ x: s.x + a + .5, y: s.h + 1, z: s.z + b + .5, type: t, site: s.id });
    } else if (s.kind === 'crown') {
      sbox(s.x - 18, s.h, s.z - 18, s.x + 18, s.h, s.z + 18, (a, _, b) => { const d = Math.hypot(a - s.x, b - s.z); return d > 18 ? B.snow : d > 16.5 || Math.abs(d - 9) < .7 ? B.brick : hash2(a, b) < .5 ? B.slate : B.stonebrick; });
      for (let q = 0; q < 9; q++) { const t = q / 9 * TAU, a = Math.round(Math.cos(t) * 17), b = Math.round(Math.sin(t) * 17); for (let j = 1; j <= 9 - (q * 5 % 4); j++) for (const [m, n] of [[0, 0], [1, 0], [0, 1], [1, 1]]) sset(s.x + a + m, s.h + j, s.z + b + n, j % 4 === 0 ? B.stonebrick : B.brick); }
      sbox(s.x - 1, s.h + 1, s.z - 1, s.x + 1, s.h + 1, s.z + 1, B.brick); sset(s.x, s.h + 2, s.z, B.brazier); BRAZIER[bkey(s.x, s.h + 2, s.z)] = 'crown'; s.top = s.h + 2; s.arena = [s.x + .5, s.h + 14, s.z - 14];
    }
  }
}

const chunks = new Map();
class Chunk {
  constructor(cx, cz) { this.cx = cx; this.cz = cz; this.b = new Uint8Array(256 * CH); this.l = new Uint8Array(256 * CH); this.dirty = true; this.mesh = null; this.lit = false; this.maxY = 0; }
}
let lastC = null, lastK = -1;
function chunkAt(cx, cz) { const k = ckey(cx, cz); if (k === lastK) return lastC; const c = chunks.get(k); if (c) { lastK = k; lastC = c; } return c; }
function getB(x, y, z) { if (y < 0) return B.stone; if (y >= CH) return 0; const c = chunkAt(x >> 4, z >> 4); return c ? c.b[(y << 8) | ((z & 15) << 4) | (x & 15)] : B.stone; }
function getL(x, y, z) { if (y >= CH) return 240; if (y < 0) return 0; const c = chunkAt(x >> 4, z >> 4); return c ? c.l[(y << 8) | ((z & 15) << 4) | (x & 15)] : 240; }
const OPQ = new Uint8Array(256), LUM = new Uint8Array(256), ATT = new Uint8Array(256), SOLID = new Uint8Array(256);
for (const b of BLOCKS) { OPQ[b.id] = b.opaque ? 1 : 0; LUM[b.id] = b.light; SOLID[b.id] = b.solid ? 1 : 0; ATT[b.id] = b.opaque ? 15 : b.leaf ? 1 : b.liquid ? 2 : 0; }

const TREEC = new Map();
function treesIn(cx, cz) {
  const k = ckey(cx, cz); let t = TREEC.get(k); if (t) return t; t = [];
  const r = rng((cx * 73856093) ^ (cz * 19349663)), hm = hmap(cx, cz);
  for (let i = 0; i < 9; i++) {
    const x = r() * 16 | 0, z = r() * 16 | 0, q = r(), s = r(), wx = cx * 16 + x, wz = cz * 16 + z, h = hm[z * 16 + x];
    if (h <= SEA + 1 || h > 66) continue;
    const bi = biomeAt(wx, wz, h), dens = { heath: .16, moor: .2, pine: .72, tundra: .2 }[bi] * (.5 + smooth(-.25, .3, noise2(wx / 32 + 7, wz / 32)));
    if (q > dens || SITES.some(o => Math.hypot(wx - o.x, wz - o.z) < o.r + (o.kind === 'beacon' ? 9 : 3)) || ROAD.has(rkey(wx, wz)) || ROAD.has(rkey(wx + 1, wz)) || ROAD.has(rkey(wx, wz + 1)) || ROAD.has(rkey(wx - 1, wz)) || ROAD.has(rkey(wx, wz - 1))) continue;
    if (t.some(o => Math.abs(o.x - wx) + Math.abs(o.z - wz) < 4)) continue;
    t.push({ x: wx, z: wz, y: h, s, type: bi === 'moor' ? (s < .55 ? 'gold' : 'red') : bi === 'tundra' ? 'frost' : bi === 'pine' || s < .4 ? 'pine' : 'birch' });
  }
  TREEC.set(k, t); return t;
}
function plantTree(t, set) {
  const { x, y, z, s } = t;
  if (t.type === 'pine' || t.type === 'frost') {
    const h = 8 + (s * 9 | 0), lf = t.type === 'frost' ? B.snowleaf : B.pineleaf;
    for (let j = 1; j <= h; j++) set(x, y + j, z, B.pinelog);
    for (let j = 3; j <= h + 2; j++) { const f = (h + 2 - j) / h, w = j > h ? (j === h + 1 ? 1 : 0) : (f * 4.2 + ((j & 1) ? 1.1 : 0)); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (Math.hypot(a, b) <= w && (a || b || j > h)) set(x + a, y + j, z + b, lf, 1); }
  } else {
    const h = 5 + (s * 100 % 1 * 4 | 0), lf = t.type === 'gold' ? B.goldleaf : t.type === 'red' ? B.redleaf : hash2(x, z) < .3 ? B.goldleaf : B.pineleaf;
    for (let j = 1; j <= h; j++) set(x, y + j, z, B.birchlog);
    for (let j = h - 2; j <= h + 2; j++) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (Math.hypot(a, b, (j - h) * 1.25) < 2.9 + hash2(x + a, z + b, j) * .7 && (a || b || j > h)) set(x + a, y + j, z + b, lf, 1);
  }
}

let EDITS = {};
function genChunk(cx, cz) {
  const c = new Chunk(cx, cz), b = c.b, hm = hmap(cx, cz), X = cx * 16, Z = cz * 16;
  const NY = CH / 4 + 1, g1 = new Float32Array(25 * NY), g2 = new Float32Array(25 * NY);
  let mx = 0; for (const h of hm) if (h > mx) mx = h;
  for (let j = 0; j <= Math.min(NY - 1, (mx >> 2) + 1); j++) for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) {
    const wx = X + i * 4, wy = j * 4, wz = Z + k * 4, q = j * 25 + k * 5 + i;
    g1[q] = noise3(wx / 34, wy / 22, wz / 34); g2[q] = noise3(wx / 34 + 50, wy / 22 + 9, wz / 34 - 20);
  }
  for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
    const h = hm[z * 16 + x], wx = X + x, wz = Z + z, bi = biomeAt(wx, wz, h), beach = h <= SEA + 1;
    const steep = Math.abs(h - hm[z * 16 + Math.min(15, x + 1)]) + Math.abs(h - hm[Math.min(15, z + 1) * 16 + x]) > 2;
    let near = false; for (const s of SITES) if (Math.abs(wx - s.x) < s.r + 3 && Math.abs(wz - s.z) < s.r + 3) near = true;
    const road = ROAD.has(rkey(wx, wz)), topB = road && !beach ? (hash2(wx, wz, 8) < .3 ? B.cobble : hash2(wx, wz, 8) < .45 ? B.dirt : B.gravel) : beach ? (bi === 'moor' ? B.peat : B.sand) : steep && h > 44 ? B.stone : bi === 'tundra' ? B.snowturf : bi === 'moor' ? (hash2(wx, wz, 4) < .1 ? B.peat : B.amber) : h > 56 ? B.stone : B.grass;
    const xi = x >> 2, zi = z >> 2, xf = (x & 3) / 4, zf = (z & 3) / 4;
    for (let y = 0; y <= h; y++) {
      let id = y === h ? topB : y > h - 4 ? (topB === B.stone ? B.stone : beach ? topB : B.dirt) : y < 20 + (hash2(wx, wz) * 3 | 0) ? B.slate : B.stone;
      if (y > 2 && y < h + 1 && !(near && y > h - 9) && (h > SEA + 2 || y < h - 7)) {
        const q = (y >> 2) * 25 + zi * 5 + xi, yf = (y & 3) / 4;
        const s = (g) => lerp(lerp(lerp(g[q], g[q + 1], xf), lerp(g[q + 5], g[q + 6], xf), zf), lerp(lerp(g[q + 25], g[q + 26], xf), lerp(g[q + 30], g[q + 31], xf), zf), yf);
        const a = s(g1); if (a > -.085 && a < .085) { const e = s(g2); if (e > -.1 && e < .1) id = y < 5 ? B.slate : 0; else if (e > .52) id = 0; }
      }
      b[(y << 8) | (z << 4) | x] = y === 0 ? B.slate : id;
    }
    for (let y = h + 1; y <= SEA; y++) b[(y << 8) | (z << 4) | x] = y === SEA && bi === 'tundra' ? B.ice : B.water;
    const topI = (h << 8) | (z << 4) | x, r = hash2(wx, wz, 9);
    if (h > SEA + 1 && b[topI] && !near && !road && b[topI] !== B.stone) {
      const u = topI + 256;
      if (bi === 'heath') { if (r < .16) b[u] = B.tallgrass; else if (r < .16 + .3 * smooth(.05, .3, noise2(wx / 14, wz / 14))) b[u] = B.heather; else if (r > .994) b[u] = B.berry; }
      else if (bi === 'moor') { if (r < .34) b[u] = B.ambergrass; else if (r > .993) b[u] = B.mushroom; }
      else if (bi === 'pine') { if (r < .1) b[u] = B.tallgrass; else if (r > .985) b[u] = r > .993 ? B.mushroom : B.berry; }
      else if (r > .996) b[u] = B.berry;
    }
  }
  const r = rng((cx * 9176 + 3) ^ (cz * 52711 + 77)), vein = (id, n, y0, y1, size) => { for (let i = 0; i < n; i++) { let x = r() * 16 | 0, y = y0 + r() * (y1 - y0) | 0, z = r() * 16 | 0; for (let j = 0; j < size; j++) { const q = (y << 8) | (z << 4) | x; if (b[q] === B.stone || b[q] === B.slate) b[q] = id; const d = r() * 6 | 0; if (d === 0) x = Math.min(15, x + 1); else if (d === 1) x = Math.max(0, x - 1); else if (d === 2) y++; else if (d === 3) y = Math.max(2, y - 1); else if (d === 4) z = Math.min(15, z + 1); else z = Math.max(0, z - 1); } } };
  vein(B.coalore, 11, 8, 70, 10); vein(B.ironore, 9, 5, 52, 7); vein(B.silverore, 3, 3, 26, 5); vein(B.emberore, 4, 3, 22, 5);
  const set = (x, y, z, id, softly) => { if ((x >> 4) !== cx || (z >> 4) !== cz || y >= CH) return; const q = (y << 8) | ((z & 15) << 4) | (x & 15); if (softly && b[q] && !BLOCKS[b[q]].plant) return; b[q] = id; };
  for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) for (const t of treesIn(cx + a, cz + e)) plantTree(t, set);
  const st = STRUCT.get(ckey(cx, cz)); if (st) for (const [q, id] of st) b[q] = id;
  const ed = EDITS[cx + ',' + cz]; if (ed) for (const q in ed) b[q] = ed[q];
  let top = 0; for (let i = b.length - 1; i >= 0; i--) if (b[i]) { top = i >> 8; break; }
  c.maxY = top;
  chunks.set(ckey(cx, cz), c); lastK = -1;
  lightChunk(c); return c;
}

const Q = { x: new Int32Array(1 << 19), y: new Int16Array(1 << 19), z: new Int32Array(1 << 19), n: 0, h: 0, push(x, y, z) { const m = (1 << 19) - 1, i = this.n++ & m; this.x[i] = x; this.y[i] = y; this.z[i] = z; }, reset() { this.n = this.h = 0; } };
const DX = [1, -1, 0, 0, 0, 0], DY = [0, 0, 1, -1, 0, 0], DZ = [0, 0, 0, 0, 1, -1];
function touch(c, x, z) {
  c.dirty = true; const a = x & 15, b = z & 15;
  if (a === 0 || a === 15 || b === 0 || b === 15) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const o = chunks.get(ckey((x + i) >> 4, (z + j) >> 4)); if (o) o.dirty = true; }
}
function spread(sky) {
  const m = (1 << 19) - 1, sh = sky ? 4 : 0;
  while (Q.h < Q.n) {
    const i = Q.h++ & m, x = Q.x[i], y = Q.y[i], z = Q.z[i], c = chunkAt(x >> 4, z >> 4); if (!c) continue;
    const lv = (c.l[(y << 8) | ((z & 15) << 4) | (x & 15)] >> sh) & 15; if (lv < 2) continue;
    for (let f = 0; f < 6; f++) {
      const nx = x + DX[f], ny = y + DY[f], nz = z + DZ[f]; if (ny < 0 || ny >= CH) continue;
      const n = chunkAt(nx >> 4, nz >> 4); if (!n) continue;
      const q = (ny << 8) | ((nz & 15) << 4) | (nx & 15), at = ATT[n.b[q]]; if (at === 15) continue;
      const nl = sky && lv === 15 && f === 3 && at === 0 ? 15 : lv - 1 - at, cur = (n.l[q] >> sh) & 15;
      if (nl > cur) { n.l[q] = sky ? (n.l[q] & 15) | (nl << 4) : (n.l[q] & 240) | nl; if (n.lit) touch(n, nx, nz); Q.push(nx, ny, nz); }
    }
  }
  Q.reset();
}
function lightChunk(c) {
  const { b, l } = c, X = c.cx * 16, Z = c.cz * 16, tops = new Int16Array(256);
  for (let i = 0; i < 256; i++) { let y = CH - 1, lv = 15; for (; y >= 0; y--) { const q = (y << 8) | i, a = ATT[b[q]]; if (a) { if (a === 15) break; lv = Math.max(0, lv - a - 1); if (!tops[i]) tops[i] = y; } l[q] = lv << 4; } if (!tops[i]) tops[i] = Math.max(0, y); }
  for (let i = 0; i < 256; i++) {
    const x = i & 15, z = i >> 4; let m = tops[i];
    if (x) m = Math.max(m, tops[i - 1]); if (x < 15) m = Math.max(m, tops[i + 1]); if (z) m = Math.max(m, tops[i - 16]); if (z < 15) m = Math.max(m, tops[i + 16]);
    if (x === 0 || z === 0 || x === 15 || z === 15) m = Math.max(m, c.maxY);
    for (let y = Math.min(CH - 1, m + 1); y >= 0; y--) { const q = (y << 8) | i; if (ATT[b[q]] === 15) break; if (l[q] >> 4 > 1) Q.push(X + x, y, Z + z); }
  }
  const border = (sky) => {
    for (let k = 0; k < 16; k++) for (const [cx, cz, x, z] of [[c.cx - 1, c.cz, 15, k], [c.cx + 1, c.cz, 0, k], [c.cx, c.cz - 1, k, 15], [c.cx, c.cz + 1, k, 0]]) {
      const o = chunks.get(ckey(cx, cz)); if (!o) continue;
      for (let y = 0; y <= Math.min(CH - 1, Math.max(o.maxY, c.maxY) + 1); y++) { const v = o.l[(y << 8) | (z << 4) | x]; if (sky ? v >> 4 > 1 : (v & 15) > 1) Q.push(cx * 16 + x, y, cz * 16 + z); }
    }
  };
  border(true); spread(true);
  for (let i = 0; i < b.length; i++) if (LUM[b[i]]) { l[i] = (l[i] & 240) | LUM[b[i]]; Q.push(X + (i & 15), i >> 8, Z + ((i >> 4) & 15)); }
  border(false); spread(false); c.lit = true;
}
function unlight(x, y, z, sky) {
  const sh = sky ? 4 : 0, st = [[x, y, z, (getL(x, y, z) >> sh) & 15]], re = [];
  const put = (a, b, d, v) => { const c = chunkAt(a >> 4, d >> 4); if (!c) return; const q = (b << 8) | ((d & 15) << 4) | (a & 15); c.l[q] = sky ? (c.l[q] & 15) | (v << 4) : (c.l[q] & 240) | v; touch(c, a, d); };
  put(x, y, z, 0);
  for (let i = 0; i < st.length; i++) {
    const [a, b, d, lv] = st[i];
    for (let f = 0; f < 6; f++) {
      const nx = a + DX[f], ny = b + DY[f], nz = d + DZ[f]; if (ny < 0 || ny >= CH || !chunkAt(nx >> 4, nz >> 4)) continue;
      const nl = (getL(nx, ny, nz) >> sh) & 15; if (!nl) continue;
      if (nl < lv || (sky && lv === 15 && nl === 15 && f === 3)) { put(nx, ny, nz, 0); st.push([nx, ny, nz, nl]); if (!sky && LUM[getB(nx, ny, nz)]) re.push([nx, ny, nz, LUM[getB(nx, ny, nz)]]); }
      else re.push([nx, ny, nz, 0]);
    }
  }
  for (const [a, b, d, v] of re) { if (v) put(a, b, d, v); Q.push(a, b, d); }
}
function setB(x, y, z, id, save = true) {
  const c = chunkAt(x >> 4, z >> 4); if (!c || y < 0 || y >= CH) return;
  const q = (y << 8) | ((z & 15) << 4) | (x & 15); if (c.b[q] === id) return;
  c.b[q] = id; if (y > c.maxY) c.maxY = y;
  if (save) { const k = c.cx + ',' + c.cz; (EDITS[k] || (EDITS[k] = {}))[q] = id; }
  touch(c, x, z);
  unlight(x, y, z, true);
  if (y === CH - 1 && ATT[id] !== 15) { c.l[q] = (c.l[q] & 15) | 240; Q.push(x, y, z); }
  spread(true);
  unlight(x, y, z, false);
  if (LUM[id]) { c.l[q] = (c.l[q] & 240) | LUM[id]; Q.push(x, y, z); }
  spread(false);
}

const FACES = [
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] }, { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] }, { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] }, { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }
];
const FT = [1, 1, 0, 2, 1, 1], pB = new Uint8Array(18 * 18 * (CH + 2)), pL = new Uint8Array(18 * 18 * (CH + 2));
const PI = (x, y, z) => (y + 1) * 324 + (z + 1) * 18 + x + 1;
const AOFF = FACES.map(f => f.c.map(c => {
  const ax = [0, 1, 2].filter(i => !f.n[i]), o = [[...f.n], [...f.n], [...f.n], [...f.n]], s = ax.map(i => c[i] ? 1 : -1);
  o[1][ax[0]] = s[0]; o[2][ax[1]] = s[1]; o[3][ax[0]] = s[0]; o[3][ax[1]] = s[1];
  return o.map(v => v[1] * 324 + v[2] * 18 + v[0]);
}));
let VBUF = new Uint32Array(1 << 19), WBUF = new Uint32Array(1 << 17);
function meshChunk(c) {
  const top = Math.min(CH - 1, c.maxY + 1);
  pL.fill(240); pB.fill(0);
  for (let i = 0; i < 324; i++) { pB[i] = B.stone; pL[i] = 0; }
  for (let z = -1; z <= 16; z++) for (let x = -1; x <= 16; x++) {
    const o = chunks.get(ckey(c.cx + (x >> 4), c.cz + (z >> 4))), q0 = ((z & 15) << 4) | (x & 15);
    let p = PI(x, 0, z); if (!o) continue;
    for (let y = 0, q = q0; y <= top; y++, q += 256, p += 324) { pB[p] = o.b[q]; pL[p] = o.l[q]; }
  }
  let n = 0, w = 0;
  const S = [0, 0, 0, 0], L = [0, 0, 0, 0], A = [0, 0, 0, 0];
  const vert = (X, Y, Z, nr, lay, u, v, sk, bl, ao, wat) => {
    const a = X | (Z << 9) | (Y << 18) | (nr << 29), b = lay | (u << 8) | (v << 13);
    if (wat) { WBUF[w++] = a; WBUF[w++] = b; WBUF[w++] = sk | (bl << 6) | (ao << 12); } else { VBUF[n++] = a; VBUF[n++] = b; VBUF[n++] = sk | (bl << 6) | (ao << 12); }
  };
  for (let y = 0; y <= top; y++) for (let z = 0; z < 16; z++) {
    let p = PI(0, y, z);
    for (let x = 0; x < 16; x++, p++) {
      const id = pB[p]; if (!id || (OPQ[pB[p + 1]] && OPQ[pB[p - 1]] && OPQ[pB[p + 324]] && OPQ[pB[p - 324]] && OPQ[pB[p + 18]] && OPQ[pB[p - 18]])) continue; const bl = BLOCKS[id];
      if (n > VBUF.length - 400) { const t = new Uint32Array(VBUF.length * 2); t.set(VBUF); VBUF = t; }
      if (w > WBUF.length - 100) { const t = new Uint32Array(WBUF.length * 2); t.set(WBUF); WBUF = t; }
      if (bl.shape === 'cube') {
        for (let f = 0; f < 6; f++) {
          const F = FACES[f], np = p + F.n[1] * 324 + F.n[2] * 18 + F.n[0], nb = pB[np];
          if (OPQ[nb] || (nb === id && !bl.leaf)) continue;
          const ly = bl.tex[FT[f]];
          for (let k = 0; k < 4; k++) {
            const o = AOFF[f][k], q0 = p + o[0], q1 = p + o[1], q2 = p + o[2], q3 = p + o[3], s1 = OPQ[pB[q1]], s2 = OPQ[pB[q2]], s3 = s1 && s2 ? 1 : OPQ[pB[q3]];
            A[k] = 3 - s1 - s2 - s3;
            const l0 = pL[q0]; let sk = l0 >> 4, bk = l0 & 15, m = 1;
            if (!s1) { sk += pL[q1] >> 4; bk += pL[q1] & 15; m++; } if (!s2) { sk += pL[q2] >> 4; bk += pL[q2] & 15; m++; } if (!s3) { sk += pL[q3] >> 4; bk += pL[q3] & 15; m++; }
            S[k] = sk / m * 4 | 0; L[k] = bk / m * 4 | 0;
          }
          const fl = A[0] + A[2] < A[1] + A[3] ? 1 : 0;
          for (let j = 0; j < 4; j++) { const k = (j + fl) & 3, C = F.c[k], u = k === 1 || k === 2 ? 16 : 0, v = k < 2 ? 16 : 0; vert((x + C[0]) * 16, (y + C[1]) * 16, (z + C[2]) * 16, f, ly, u, v, S[k], L[k], A[k], 0); }
        }
      } else if (bl.shape === 'cross') {
        const lt = pL[p], sk = (lt >> 4) * 4, bk = (lt & 15) * 4, ox = bl.still ? 0 : ((hash2(x + c.cx * 16, z + c.cz * 16, 21) * 6) | 0) - 3, oz = bl.still ? 0 : ((hash2(x + c.cx * 16, z + c.cz * 16, 22) * 6) | 0) - 3;
        for (const [x0, z0, x1, z1] of [[2, 2, 14, 14], [14, 2, 2, 14], [14, 14, 2, 2], [2, 14, 14, 2]]) {
          const g = [[x0, 0, z0, 0, 16], [x1, 0, z1, 16, 16], [x1, 16, z1, 16, 0], [x0, 16, z0, 0, 0]];
          for (const [a, b, d, u, v] of g) vert(clamp(x * 16 + a + ox, 0, 511), y * 16 + b, clamp(z * 16 + d + oz, 0, 511), 6, bl.tex[0], u, v, sk, bk, b ? 3 : 1, 0);
        }
      } else if (bl.shape === 'water') {
        const up = pB[p + 324], hgt = up === B.water ? 16 : 14;
        for (let f = 0; f < 6; f++) {
          const F = FACES[f], nb = pB[p + F.n[1] * 324 + F.n[2] * 18 + F.n[0]]; if (nb === B.water || OPQ[nb] || (f !== 2 && nb === B.ice)) continue;
          const lt = pL[p + F.n[1] * 324 + F.n[2] * 18 + F.n[0]];
          for (let k = 0; k < 4; k++) { const C = F.c[k]; vert((x + C[0]) * 16, y * 16 + (C[1] ? hgt : 0), (z + C[2]) * 16, f, bl.tex[0], C[0] * 16, C[2] * 16, (lt >> 4) * 4, (lt & 15) * 4, 3, 1); }
        }
      } else {
        const bx = bl.box, lt = pL[p]; let sk = lt >> 4, bk = lt & 15;
        for (let f = 0; f < 6; f++) { const F = FACES[f], q = pL[p + F.n[1] * 324 + F.n[2] * 18 + F.n[0]]; sk = Math.max(sk, (q >> 4) - 1); bk = Math.max(bk, (q & 15) - 1); }
        for (let f = 0; f < 6; f++) {
          const F = FACES[f], nb = pB[p + F.n[1] * 324 + F.n[2] * 18 + F.n[0]];
          const flush = f === 0 ? bx[3] === 16 : f === 1 ? bx[0] === 0 : f === 2 ? bx[4] === 16 : f === 3 ? bx[1] === 0 : f === 4 ? bx[5] === 16 : bx[2] === 0;
          if (flush && OPQ[nb]) continue;
          for (let k = 0; k < 4; k++) { const C = F.c[k], X = C[0] ? bx[3] : bx[0], Y = C[1] ? bx[4] : bx[1], Z = C[2] ? bx[5] : bx[2]; let u, v; if (f < 2) { u = Z; v = 16 - Y; } else if (f < 4) { u = X; v = Z; } else { u = X; v = 16 - Y; } if (id === B.torch && f !== 2 && f !== 3) v = 16 - Y - 6; vert(x * 16 + X, y * 16 + Y, z * 16 + Z, f, bl.tex[FT[f]], u, v, sk * 4, bk * 4, 3, 0); }
        }
      }
    }
  }
  c.dirty = false;
  return [VBUF.subarray(0, n), WBUF.subarray(0, w)];
}

function raycast(ox, oy, oz, dx, dy, dz, max, liquids) {
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz), t = 0, f = -1;
  const sx = Math.sign(dx) || 1, sy = Math.sign(dy) || 1, sz = Math.sign(dz) || 1, ix = Math.abs(1 / dx), iy = Math.abs(1 / dy), iz = Math.abs(1 / dz);
  let tx = (dx > 0 ? x + 1 - ox : ox - x) * ix, ty = (dy > 0 ? y + 1 - oy : oy - y) * iy, tz = (dz > 0 ? z + 1 - oz : oz - z) * iz;
  while (t <= max) {
    const id = getB(x, y, z), b = BLOCKS[id];
    if (id && (!b.liquid || liquids)) {
      if (b.shape === 'cube' || b.liquid) return { x, y, z, id, t, f };
      const bx = b.box || [2, 0, 2, 14, 14, 14]; let a = -1e9, e = 1e9, hf = f;
      for (const [o, d, lo, hi, k] of [[ox - x, dx, bx[0] / 16, bx[3] / 16, 0], [oy - y, dy, bx[1] / 16, bx[4] / 16, 1], [oz - z, dz, bx[2] / 16, bx[5] / 16, 2]]) {
        if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) a = 1e9; continue; }
        let p = (lo - o) / d, q = (hi - o) / d; if (p > q) [p, q] = [q, p]; if (p > a) { a = p; hf = k * 2 + (d > 0 ? 1 : 0); } e = Math.min(e, q);
      }
      if (a <= e && e > 0 && a <= max) return { x, y, z, id, t: Math.max(0, a), f: hf };
    }
    if (tx < ty && tx < tz) { t = tx; tx += ix; x += sx; f = sx > 0 ? 1 : 0; } else if (ty < tz) { t = ty; ty += iy; y += sy; f = sy > 0 ? 3 : 2; } else { t = tz; tz += iz; z += sz; f = sz > 0 ? 5 : 4; }
  }
  return null;
}
function boxHits(x0, y0, z0, x1, y1, z1, fn) {
  for (let y = Math.floor(y0) - 0; y <= Math.floor(y1); y++) for (let z = Math.floor(z0); z <= Math.floor(z1); z++) for (let x = Math.floor(x0); x <= Math.floor(x1); x++) {
    const id = getB(x, y, z); if (!SOLID[id]) continue; const b = BLOCKS[id].box;
    if (!b) { if (fn(x, y, z, x + 1, y + 1, z + 1)) return true; }
    else if (x + b[0] / 16 < x1 && x + b[3] / 16 > x0 && y + b[1] / 16 < y1 && y + b[4] / 16 > y0 && z + b[2] / 16 < z1 && z + b[5] / 16 > z0 && fn(x + b[0] / 16, y + b[1] / 16, z + b[2] / 16, x + b[3] / 16, y + b[4] / 16, z + b[5] / 16)) return true;
  }
  return false;
}
const EPS = 1e-4;
function moveBody(e, dt) {
  const w = e.w / 2; e.ground = false; e.wall = false;
  const free = (x, y, z) => !boxHits(x - w + EPS, y + EPS, z - w + EPS, x + w - EPS, y + e.h - EPS, z + w - EPS, () => true);
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(e.vx), Math.abs(e.vy), Math.abs(e.vz)) * dt / .4)), d = dt / steps;
  for (let i = 0; i < steps; i++) {
    let ny = e.y + e.vy * d;
    if (free(e.x, ny, e.z)) e.y = ny;
    else {
      if (e.vy <= 0) { let t = -1; boxHits(e.x - w + EPS, ny + EPS, e.z - w + EPS, e.x + w - EPS, e.y + e.h - EPS, e.z + w - EPS, (a, b, c, dd, y1) => { if (y1 <= e.y + .02 && y1 > t) t = y1; return false; }); if (t > -1) e.y = t; e.ground = true; }
      e.vy = 0;
    }
    for (const ax of ['x', 'z']) {
      const v = e['v' + ax]; if (!v) continue; const o = e[ax], nx = ax === 'x' ? o + v * d : e.x, nz = ax === 'z' ? o + v * d : e.z;
      if (free(nx, e.y, nz)) { e.x = nx; e.z = nz; }
      else if (e.vy <= .1 && free(nx, e.y + .52, nz) && free(e.x, e.y + .52, e.z)) { let up = 0; for (let s = .05; s <= .55; s += .05) if (free(nx, e.y + s, nz)) { up = s; break; } e.y += up; e.stepped = (e.stepped || 0) + up; e.x = nx; e.z = nz; e.ground = true; }
      else { e['v' + ax] = 0; e.wall = true; }
    }
  }
}
