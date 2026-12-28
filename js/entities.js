'use strict';
const mobs = [], shots = [], parts = [], drops = [], waves = [], spikes = [], rings = [], floats = [];
const MOB = {
  waxen: { name: 'Waxen', hp: 42, dmg: 11, spd: 2.7, w: .6, h: 1.85, reach: 2.1, aggro: 18, xp: 14, wax: 1, coins: [0, 5], loot: [['wax', .8, 1, 3], ['coal', .25, 1, 2], ['arrow', .2, 2, 5]] },
  chanter: { name: 'Waxen chanter', hp: 34, dmg: 13, spd: 2.3, w: .6, h: 1.9, reach: 15, ranged: 'frost', aggro: 22, xp: 20, wax: 1, coins: [2, 9], loot: [['wax', .9, 1, 3], ['dust', .35, 1, 1], ['emberdraught', .12, 1, 1]] },
  warden: { name: 'Barrow warden', hp: 135, dmg: 21, spd: 2.8, w: .8, h: 2.35, reach: 3, aggro: 16, xp: 60, wax: 1, big: 1.25, coins: [14, 34], loot: [['wax', 1, 3, 5], ['shard', .9, 1, 3], ['silver', .3, 1, 2]] },
  snuffer: { name: 'Snuffer', hp: 50, dmg: 12, spd: 3.3, w: .6, h: 1.85, reach: 2.3, aggro: 20, xp: 18, coins: [5, 16], loot: [['roast', .3, 1, 1], ['iron', .25, 1, 2], ['torch', .3, 1, 3]] },
  snuffbow: { name: 'Snuffer archer', hp: 38, dmg: 11, spd: 3, w: .6, h: 1.85, reach: 18, ranged: 'arrow', aggro: 24, xp: 18, coins: [5, 14], loot: [['arrow', .9, 3, 8], ['hide', .3, 1, 2]] },
  wolf: { name: 'Rime wolf', hp: 28, dmg: 8, spd: 5.2, w: .8, h: 1, reach: 1.9, aggro: 17, xp: 12, coins: [0, 0], loot: [['hide', .85, 1, 2], ['meat', .6, 1, 1]] },
  goat: { name: 'Fell goat', hp: 18, dmg: 0, spd: 3.6, w: .8, h: 1.2, passive: 1, xp: 3, coins: [0, 0], loot: [['meat', 1, 1, 3], ['hide', .8, 1, 2]] },
  moth: { name: 'Night moth', hp: 14, dmg: 6, spd: 4.4, w: .7, h: .6, reach: 1.7, aggro: 24, fly: 1, xp: 9, coins: [0, 0], loot: [['dust', .75, 1, 2]] },
  drowned: { name: 'Drowned chorister', hp: 60, dmg: 14, spd: 2.5, w: .6, h: 1.9, reach: 2.2, aggro: 18, xp: 24, wax: 1, coins: [4, 14], loot: [['wax', .9, 1, 3], ['silver', .2, 1, 1], ['tonic', .1, 1, 1]] },
  cinder: { name: 'Cinder miner', hp: 78, dmg: 17, spd: 2.9, w: .7, h: 1.9, reach: 2.4, aggro: 18, xp: 28, coins: [6, 18], loot: [['coal', 1, 1, 3], ['iron', .5, 1, 2], ['shard', .2, 1, 1]] },
  grub: { name: 'Dusk grub', hp: 24, dmg: 9, spd: 4.6, w: .7, h: .65, reach: 1.7, aggro: 18, xp: 11, coins: [0, 0], loot: [['dust', .5, 1, 1]] },
  spitter: { name: 'Silk spitter', hp: 44, dmg: 13, spd: 2.4, w: .8, h: 1.1, reach: 14, ranged: 'ash', aggro: 20, xp: 26, coins: [0, 0], loot: [['dust', 1, 1, 3], ['shard', .2, 1, 1]] },
  cantor: { name: 'The Sunken Cantor', hp: 1220, dmg: 30, spd: 2.5, w: 1.1, h: 3.4, reach: 4, aggro: 40, boss: 1, wax: 1, xp: 260, coins: [120, 170], loot: [['shard', 1, 3, 5], ['tonic', 1, 2, 2]] },
  thrall: { name: 'Halvar, the Iron Thrall', hp: 2230, dmg: 46, spd: 2.8, w: 1.5, h: 3.5, reach: 4.2, aggro: 40, boss: 1, xp: 300, coins: [130, 190], loot: [['iron', 1, 5, 9], ['shard', 1, 3, 6]] },
  widow: { name: 'The Dusk Widow', hp: 1850, dmg: 50, spd: 3.4, w: 2, h: 2, reach: 4, aggro: 40, boss: 1, xp: 340, coins: [140, 200], loot: [['dust', 1, 4, 8], ['shard', 1, 4, 6]] },
  ringer: { name: 'The Drowned Ringer', hp: 800, dmg: 33, spd: 2.5, w: 1.3, h: 3.4, reach: 4, aggro: 40, boss: 1, wax: 1, xp: 160, coins: [90, 130], loot: [['shard', 1, 3, 4], ['tonic', 1, 2, 2]] },
  hulk: { name: 'Old Rootback', hp: 1370, dmg: 32, spd: 2.7, w: 1.9, h: 3.8, reach: 4.4, aggro: 40, boss: 1, xp: 200, coins: [90, 150], loot: [['shard', 1, 3, 5], ['silver', 1, 2, 4]] },
  priest: { name: 'Abbess Hoar', hp: 820, dmg: 22, spd: 2.6, w: .9, h: 2.7, reach: 24, aggro: 44, boss: 1, wax: 1, xp: 220, coins: [110, 160], loot: [['shard', 1, 4, 6], ['tonic', 1, 2, 3]] },
  ashwing: { name: 'Ashwing', hp: 850, dmg: 45, spd: 11, w: 2.4, h: 1.9, reach: 4, aggro: 999, boss: 1, fly: 1, xp: 180, coins: [60, 110], loot: [['dust', 1, 3, 6], ['shard', 1, 2, 4], ['silver', 1, 1, 3]] },
  vael: { name: 'Vaelith, the Hollow Moth', hp: 1950, dmg: 56, spd: 11, w: 3.4, h: 2.6, reach: 5, aggro: 999, boss: 1, fly: 1, xp: 600, coins: [300, 400], loot: [] }
};
const NPCS = {
  tamsin: { name: 'Elder Tamsin', role: 'Keeper of the hearth', coat: '#7c3b26', trim: '#d9a24a', hair: '#cfcac0', skin: '#b98a68', hood: 1 },
  bram: { name: 'Bram Orrick', role: 'Smith', coat: '#4a3b30', trim: '#8c6b45', hair: '#5a2d1a', skin: '#c99a78', beard: 1, apron: 1 },
  pell: { name: 'Pell', role: 'Trader', coat: '#2f5a55', trim: '#d6b45c', hair: '#20180f', skin: '#8a5a3c', hat: 1 },
  sefa: { name: 'Sefa', role: 'Hunter', coat: '#55613a', trim: '#8a6440', hair: '#a9662e', skin: '#d0a484', cloak: '#6d5640' },
  dorrit: { name: 'Dorrit', role: 'Innkeeper', coat: '#7a5a6b', trim: '#e6dcc4', hair: '#7a5230', skin: '#d8ae90', apron: 1 },
  corin: { name: 'Corin', role: 'Bounty clerk', coat: '#34465e', trim: '#b8c3c9', hair: '#3a3a40', skin: '#a87650', beard: 1 }
};
NPCS.pet = { name: 'Wolf', role: 'Your companion' };
let mobId = 1;
function spawnMob(type, x, y, z, o = {}) {
  const t = MOB[type] || {}, lvl = o.npc ? 1 : 1 + Math.min(2.2, (P.level - 1) * .055);
  const m = { id: mobId++, type, t, x, y, z, vx: 0, vy: 0, vz: 0, w: t.w || .6, h: t.h || 1.85, yaw: rand(TAU), hp: (t.hp || 100) * lvl, maxHp: (t.hp || 100) * lvl, dmg: (t.dmg || 0) * (1 + (lvl - 1) * .6), walk: 0, atk: 0, cd: rand(.5, 1.5), hurt: 0, state: 'idle', think: rand(2), hx: x, hz: z, burn: 0, stag: 0, age: 0, seed: Math.random() * 100, ...o };
  mobs.push(m); return m;
}
const aim = (m, x, z) => Math.atan2(-(x - m.x), -(z - m.z));
function puff(x, y, z, n, col, o = {}) {
  for (let i = 0; i < n && parts.length < 900; i++) { const s = o.spd || 2; parts.push({ x: x + rand(-.5, .5) * (o.area || .4), y: y + rand(-.5, .5) * (o.areaY || o.area || .4), z: z + rand(-.5, .5) * (o.area || .4), vx: rand(-s, s), vy: rand(-s * .3, s) + (o.up || 0), vz: rand(-s, s), life: rand(.5, 1) * (o.life || .7), max: o.life || .7, s: rand(.6, 1.3) * (o.size || .09), c: Array.isArray(col) ? pick(col) : col, em: o.em || 0, g: o.g === undefined ? 12 : o.g }); }
}
function dropItem(x, y, z, key, n) { drops.push({ x, y, z, vx: rand(-1.5, 1.5), vy: 3, vz: rand(-1.5, 1.5), w: .3, h: .3, key, n, age: 0 }); }
const isSoft = m => { if (!m.t.wax) return false; const [s, b] = lightAt(m.x, m.y + 1, m.z); return b > .6 || s * G.day > .8 || rings.some(r => Math.hypot(r.x - m.x, r.z - m.z) < r.r); };

const widowLit = m => (getL(Math.floor(m.x), Math.floor(m.y + 1), Math.floor(m.z)) & 15) >= 9 || rings.some(r => Math.hypot(r.x - m.x, r.z - m.z) < r.r);
function hitMob(m, dmg, o = {}) {
  if (m.npc || m.dead) return false;
  let k = 1; if (isSoft(m) || m.soft > 0) k *= 1.35; if (o.silver && m.t.wax) k *= 1.33; if (m.type === 'vael' && m.state === 'feed') k *= 1.3;
  if (m.ward) { if (!m.told || m.age - m.told > 6) { m.told = m.age; toast('The drowned sing him whole. Ring a choir bell!'); } floats.push({ x: m.x, y: m.y + m.h + .2, z: m.z, t: 0, s: 'Warded', c: '#8fd0e6' }); SFX.play('block'); return true; }
  if (m.daze > 0) k *= 1.5; if (m.type === 'widow' && !(m.soft > 0) && !widowLit(m)) { k *= .3; if (!m.told || m.age - m.told > 9) { m.told = m.age; toast('Her scales drink the blow. She is weak in the light.'); } }
  if (o.pet && m.t.boss) k *= .6; if (o.sneak && m.state === 'idle' && !m.t.boss && !m.wary) { k *= o.sneak; toast('Unseen strike, x' + o.sneak); skillUp('shadow', 12); }
  dmg = Math.max(1, dmg * k * level()[2] * rand(.92, 1.08)); m.hp -= dmg; m.hurt = .22; m.lastHit = 4;
  floats.push({ x: m.x + rand(-.3, .3), y: m.y + m.h + .2, z: m.z + rand(-.3, .3), t: 0, s: String(Math.round(dmg)), c: o.fire ? '#ffb04a' : k > 1.2 ? '#fff0b8' : '#efe6d2' });
  puff(m.x, m.y + m.h * .6, m.z, 7, m.t.wax ? ['#e5dabf', '#c7b999', '#9fd8ee'] : m.type === 'hulk' ? ['#4e3b2f', '#2d5641'] : m.type === 'vael' || m.type === 'ashwing' || m.type === 'moth' ? ['#aaa5b4', '#807a8c', '#d5d0dc'] : ['#8c2a22', '#5f1a18'], { spd: 3 });
  if (o.fire) m.burn = 3;
  if (!m.t.boss) { const kb = o.kb || 4; if (o.kx !== undefined) { m.vx += o.kx * kb; m.vz += o.kz * kb; m.vy = Math.max(m.vy, 2.4); } if (o.stag || dmg > m.maxHp * .3) { m.stag = .55; m.wind = 0; } }
  if (m.state === 'idle') { m.state = 'chase'; if (!m.t.passive) for (const q of mobs) if (q !== m && !q.npc && q.site && q.site === m.site && Math.hypot(q.x - m.x, q.z - m.z) < 9) q.state = 'chase'; }
  if (m.t.passive) { m.flee = 6; }
  SFX.play(m.t.wax ? 'wax' : 'hit', m);
  if (m.hp <= 0) killMob(m);
  return true;
}
function killMob(m) {
  m.dead = true; m.deadT = 0; SFX.play(m.t.boss ? 'bossdie' : 'die', m); gainXp(m.t.xp);
  puff(m.x, m.y + m.h * .5, m.z, m.t.boss ? 90 : 22, m.t.wax ? ['#e5dabf', '#c7b999'] : ['#8a8090', '#5b575a'], { spd: 4, area: m.w, areaY: m.h, life: 1.2 });
  const c = Math.round(rand(m.t.coins[0], m.t.coins[1]) * (P.perks.purse ? 1.5 : 1)); if (c > 0) { P.coins += c; toast(`+${c} ${c === 1 ? 'mark' : 'marks'}`); }
  for (const [k, ch, a, b] of m.t.loot) if (Math.random() < ch) dropItem(m.x, m.y + m.h * .5, m.z, k, Math.round(rand(a, b)));
  P.kills[m.type] = (P.kills[m.type] || 0) + 1; if (m.spawn) P.dead[m.spawn] = P.clock;
  onKill(m);
}
function hurtPlayer(d, src, o = {}) {
  if (P.dead_ || P.inv > 0 || P.won && !P.seenEnd) return; let g = src ? d *= level()[1] : d;
  if (o.warmable && P.equip.armor && ITEMS[P.equip.armor].warm) g = 0;
  if (P.guard && src && Math.abs(angDiff(aim(P, src.x, src.z), P.yaw)) < 1.1 && !o.wave) { if (P.st > 4) { P.st -= d * .9; const perfect = P.guardT < .22; g *= perfect ? 0 : .28; SFX.play('block'); shake(.12); if (perfect) { floats.push({ x: P.x, y: P.y + 1.8, z: P.z, t: 0, s: 'Perfect guard', c: '#9fd8ee' }); if (src.hp && !src.t.boss) { src.stag = 1.1; src.wind = 0; } } skillUp('grit', 6); } }
  const a = P.equip.armor ? armorOf(ITEMS[P.equip.armor]) : 0; g *= (1 - a) * (1 - .025 * (P.skills.grit.lv - 1)) * (P.perks.thick ? .88 : 1);
  if (g <= 0) return; P.hp -= g; P.hurtT = 5; G.hurt = Math.min(1, G.hurt + .3 + g / 60); shake(.12 + g / 120); SFX.play('hurt'); skillUp('grit', 4 + g * .3);
  if (src && !o.noKb) { const l = Math.hypot(P.x - src.x, P.z - src.z) || 1; P.vx += (P.x - src.x) / l * 5; P.vz += (P.z - src.z) / l * 5; }
  if (P.hp <= 0) die();
}
function sees(m, q = P, h1 = 1.4) { const dx = q.x - m.x, dy = q.y + h1 - (m.y + m.h * .85), dz = q.z - m.z, l = Math.hypot(dx, dy, dz); const h = raycast(m.x, m.y + m.h * .85, m.z, dx / l, dy / l, dz / l, l - .3); return !h || BLOCKS[h.id].plant || !BLOCKS[h.id].opaque && !(DOORS[h.id] && SOLID[h.id]); }
// True when no solid shape, a shut door included, stands between a point and your chest or head.
function reaches(x, y, z) { return [1.1, 1.7].some(h => { const dx = P.x - x, dy = P.y + h - y, dz = P.z - z, n = Math.ceil(Math.hypot(dx, dy, dz) / .1); for (let i = 1; i < n; i++) { const a = x + dx * i / n, b = y + dy * i / n, c = z + dz * i / n; if (boxHits(a - .01, b - .01, c - .01, a + .01, b + .01, c + .01, () => true)) return false; } return true; }); }
function roofed() { const x = Math.floor(P.x), z = Math.floor(P.z); for (let y = Math.floor(P.y + 2); y < CH; y++) { const id = getB(x, y, z); if (SOLID[id] && !BLOCKS[id].leaf && !/log$/.test(BLOCKS[id].key)) return true; } return false; }
function shoot(o) { shots.push({ life: 6, g: 0, r: .3, ...o }); }
function fire(m, kind, spd, spread = 0, dy = 0) {
  const x = m.x - Math.sin(m.yaw) * m.w, y = m.y + m.h * .72 + dy, z = m.z - Math.cos(m.yaw) * m.w, tx = P.x + P.vx * .25, ty = P.y + 1.1, tz = P.z + P.vz * .25, d = Math.hypot(tx - x, tz - z);
  const a = Math.atan2(tz - z, tx - x) + spread, g = kind === 'arrow' ? 9 : 0, T = d / spd; shoot({ x, y, z, vx: Math.cos(a) * spd, vy: (ty - y) / Math.max(T, .05) + g * T * .5, vz: Math.sin(a) * spd, kind, dmg: m.dmg, src: m, g });
  SFX.play(kind === 'arrow' ? 'bow' : 'frost', m);
}

function updateMobs(dt) {
  for (let i = mobs.length - 1; i >= 0; i--) {
    const m = mobs[i], dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz); m.age += dt; m.hurt = Math.max(0, m.hurt - dt); m.lastHit = Math.max(0, (m.lastHit || 0) - dt); m.soft = Math.max(0, (m.soft || 0) - dt);
    if (m.dead) { m.deadT += dt; m.vy -= 20 * dt; if (chunkAt(Math.floor(m.x) >> 4, Math.floor(m.z) >> 4)) { m.vx *= .9; m.vz *= .9; moveBody(m, dt); } if (m.deadT > (m.t.boss ? 3 : 1.1)) mobs.splice(i, 1); continue; }
    if (!chunkAt(Math.floor(m.x) >> 4, Math.floor(m.z) >> 4)) { if (!m.npc) mobs.splice(i, 1); else if (m.npc === 'pet' && P.pet && !P.pet.stay) petHome(m); continue; }
    if (!m.npc && !m.t.boss && d > 95) { mobs.splice(i, 1); continue; }
    if (m.y < 0) { m.hp = 0; mobs.splice(i, 1); continue; }
    if (m.ward) m.burn = 0; if (m.burn > 0) { m.burn -= dt; m.btick = (m.btick || 0) + dt; if (m.btick > .5) { m.btick = 0; m.hp -= (4 + P.skills.kindling.lv * .5) * level()[2]; puff(m.x, m.y + m.h * .5, m.z, 4, ['#ff9a2e', '#ffdc92'], { em: 1, g: -4, up: 1 }); if (m.hp <= 0) { killMob(m); continue; } } }
    if (m.npc === 'pet') { petAI(m, dt, d); continue; } if (m.npc) { npcAI(m, dt, d); continue; }
    if (m.t.boss) { bossAI(m, dt, d); continue; }
    m.stag = Math.max(0, m.stag - dt); m.cd -= dt; if (lured(m, d)) { lureAI(m, dt, d); continue; } m.sit = false;
    const inW = BLOCKS[getB(Math.floor(m.x), Math.floor(m.y + .4), Math.floor(m.z))].liquid;
    let mx = 0, mz = 0, sp = m.t.spd * (isSoft(m) ? .78 : 1);
    if (m.t.passive) {
      if (m.flee > 0) { m.flee -= dt; mx = -dx / d; mz = -dz / d; sp *= 1.5; }
      else { m.think -= dt; if (m.think < 0) { m.think = rand(2, 6); m.dir = Math.random() < .5 ? null : rand(TAU); } if (m.dir != null) { mx = Math.cos(m.dir); mz = Math.sin(m.dir); sp *= .35; } }
    } else {
      const ag = m.t.aggro * (P.sneak ? .42 * (P.perks.hush ? .6 : 1) * .96 ** (P.skills.shadow.lv - 1) : 1) * (P.inVillage ? .4 : 1);
      if (m.state === 'idle') {
        m.think -= dt; if (m.think < 0) { m.think = rand(2, 6); m.dir = Math.random() < .55 ? null : Math.atan2(m.hz - m.z, m.hx - m.x) + rand(-1.6, 1.6); }
        if (m.dir != null) { mx = Math.cos(m.dir); mz = Math.sin(m.dir); sp *= .3; }
        if (d < ag && Math.abs(P.y - m.y) < 9 && !P.dead_ && (m.look = (m.look || 0) + dt) > .3) { m.look = 0; if (sees(m)) { m.state = 'chase'; SFX.play('alert', m); } }
      } else {
        if (P.dead_ || d > m.t.aggro * 2.2 || (P.inVillage && !m.site && d > 7)) { m.state = 'idle'; m.hx = m.x; m.hz = m.z; }
        const want = aim(m, P.x, P.z); if (!(m.wind > 0 && m.wind < .2)) m.yaw += angDiff(want, m.yaw) * Math.min(1, dt * 9);
        const rng_ = m.t.ranged, hi = Math.abs(P.y - m.y);
        if (m.wind > 0) { m.wind -= dt; m.atk = 1 - m.wind / m.windMax; if (m.wind <= 0) { m.atk = 0; m.sw = .25; if (rng_) fire(m, rng_, rng_ === 'arrow' ? 24 : 13); else { SFX.play('swing', m); if (d < m.t.reach + .5 && hi < 2.4 && Math.abs(angDiff(want, m.yaw)) < 1 && reaches(m.x, m.y + m.h * .85, m.z)) hurtPlayer(m.dmg, m); } m.cd = rng_ ? rand(1.8, 2.8) : rand(.7, 1.5); } }
        else if (m.stag <= 0) {
          if (rng_ && d < m.t.reach && (m.vis = (m.vis || 0) - dt) < 0) { m.vis = .4; m.canSee = sees(m); }
          if (rng_ ? (d < m.t.reach && m.canSee) : d < m.t.reach && hi < 2.2) { if (m.cd <= 0) { m.windMax = m.wind = m.t.big ? .75 : rng_ ? .7 : .42; } else if (rng_ && d < 6) { mx = -dx / d; mz = -dz / d; } else if (!rng_ && d < 1.55) { mx = -dx / d * .7; mz = -dz / d * .7; } else if (!rng_ && d > 1.9) { mx = dx / d * .4; mz = dz / d * .4; } else { const s = Math.sin(m.seed + m.age) > 0 ? 1 : -1; mx = -dz / d * .5 * s; mz = dx / d * .5 * s; } }
          else { mx = dx / d; mz = dz / d; if (m.detour > 0) { m.detour -= dt; const s = m.dsign; const t = mx; mx = mx * .3 - mz * s; mz = mz * .3 + t * s; } }
        }
      }
    }
    if (m.stag > 0) mx = mz = 0;
    m.sw = Math.max(0, (m.sw || 0) - dt);
    const acc = Math.min(1, dt * (m.ground || m.t.fly ? 9 : 2)); m.vx += (mx * sp - m.vx) * acc; m.vz += (mz * sp - m.vz) * acc;
    if (m.t.fly) { const ty = m.state === 'chase' ? P.y + 1.1 + Math.sin(m.age * 3 + m.seed) * .9 : groundH(m.x, m.z) + 4 + Math.sin(m.age + m.seed); m.vy += (clamp((ty - m.y) * 2, -4, 4) - m.vy) * Math.min(1, dt * 4); if (m.wall) m.vy = 3; }
    else { m.vy -= (inW ? 6 : 24) * dt; if (inW) m.vy = clamp(m.vy, -2, 3) + (P.y > m.y ? 12 : 8) * dt; }
    if (m.t.passive || m.state === 'idle') { if (Math.hypot(m.vx, m.vz) > .3) m.yaw += angDiff(Math.atan2(-m.vx, -m.vz), m.yaw) * Math.min(1, dt * 6); }
    const ox = m.x, oz = m.z; moveBody(m, dt); m.walk += Math.hypot(m.x - ox, m.z - oz) * 2.6; m.mv = Math.hypot(m.vx, m.vz);
    if (m.wall && m.ground && !m.t.fly) { m.vy = 8.2; m.stuck = (m.stuck || 0) + 1; if (m.stuck > 3 && !(m.detour > 0)) { m.detour = rand(.6, 1.4); m.dsign = Math.random() < .5 ? -1 : 1; m.stuck = 0; } } else if (m.mv > 1) m.stuck = 0;
    if (m.t.wax && isSoft(m) && Math.random() < dt * 5) puff(m.x, m.y + 1, m.z, 1, ['#f2e8cc'], { spd: .4, life: .8 });
  }
  for (let i = 0; i < mobs.length; i++) for (let j = i + 1; j < mobs.length; j++) { const a = mobs[i], b = mobs[j]; if (a.npc || b.npc) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), r = (a.w + b.w) * .55; if (d < r && d > .001 && Math.abs(a.y - b.y) < 2) { const k = (r - d) * 4; if (!a.t.boss) { a.vx -= dx / d * k; a.vz -= dz / d * k; } if (!b.t.boss) { b.vx += dx / d * k; b.vz += dz / d * k; } } }
}
// A wild wolf comes close and sits when the player sneaks with raw meat in hand.
const lured = (m, d) => m.type === 'wolf' && P.sneak && d < 11 && !P.pet && !(m.stag > 0) && (handItem() || {}).key === 'meat';
function walkTo(m, dt, x, z, sp) {
  const dx = x - m.x, dz = z - m.z, l = Math.hypot(dx, dz) || 1, a = Math.min(1, dt * 9); m.vx += (dx / l * sp - m.vx) * a; m.vz += (dz / l * sp - m.vz) * a; if (sp > .5) m.yaw += angDiff(aim(m, x, z), m.yaw) * Math.min(1, dt * 8);
  const wet = BLOCKS[getB(Math.floor(m.x), Math.floor(m.y + .4), Math.floor(m.z))].liquid; m.vy = wet ? clamp(m.vy + 8 * dt, -2, 3) : m.vy - 24 * dt; const ox = m.x, oz = m.z; moveBody(m, dt); m.walk += Math.hypot(m.x - ox, m.z - oz) * 2.6; m.mv = Math.hypot(m.vx, m.vz); if (m.wall && (m.ground || wet)) m.vy = 8.2;
}
function lureAI(m, dt, d) { m.state = 'idle'; m.wary = 1; m.look = m.wind = m.atk = 0; m.cd = 1.2; m.sit = d < 2.4; walkTo(m, dt, P.x, P.z, m.sit ? 0 : 3); m.yaw += angDiff(aim(m, P.x, P.z), m.yaw) * Math.min(1, dt * 6); }
function petAI(m, dt, d) {
  m.cd -= dt; m.sw = Math.max(0, m.sw - dt || 0); m.atk = m.sw * 3; const stay = P.pet.stay;
  if (!stay && (d > 26 || Math.abs(P.y - m.y) > 12) || boxHits(m.x - .28, m.y + .05, m.z - .28, m.x + .28, m.y + .9, m.z + .28, () => true)) { petHome(m); return; }
  const foe = !stay && !P.sneak && mobs.filter(q => !q.npc && !q.dead && !q.t.passive && !q.ward && q.state !== 'idle' && Math.hypot(q.x - P.x, q.z - P.z) < 13 && Math.abs(q.y - m.y) < 3).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0];
  if (foe) { const l = Math.hypot(foe.x - m.x, foe.z - m.z), r = 1.3 + foe.w / 2; m.sit = false; walkTo(m, dt, foe.x, foe.z, l > r ? 7.6 : 0); if (l <= r + .3 && m.cd <= 0 && sees(m, foe, foe.h * .6)) { m.cd = 1.2; m.sw = .3; m.yaw = aim(m, foe.x, foe.z); hitMob(foe, 6 + P.level * .8, { pet: 1 }); } }
  else { const far = stay ? 0 : d; m.sit = far < 3.2 && (m.still = (m.still || 0) + dt) > 1.5 || !!stay; if (far >= 3.2) m.still = 0; walkTo(m, dt, P.x, P.z, far > 3.2 ? Math.min(8.4, 2 + far) : 0); }
}
function petHome(m) { const s = P.pet.stay || [P.x, P.y, P.z]; m.x = s[0]; m.y = s[1] + .05; m.z = s[2]; m.vx = m.vy = m.vz = 0; }
function petSpawn() { if (!P.pet || P.dead_ || mobs.some(m => m.npc === 'pet')) return; const s = P.pet.stay || [P.x, P.y, P.z]; if (!chunkAt(Math.floor(s[0]) >> 4, Math.floor(s[2]) >> 4)) return; spawnMob('wolf', s[0], s[1] + .05, s[2], { npc: 'pet', w: .56 }); }
const PETNAMES = ['Ash', 'Bracken', 'Cinder', 'Dusk', 'Fen', 'Juniper', 'Moss', 'Rook', 'Tallow', 'Wick'];
function feedWolf(m) { take('meat', 1); m.fed = (m.fed || 0) + 1; SFX.play('eat'); puff(m.x, m.y + 1, m.z, 8, ['#ffdc92', '#e0605a'], { em: .8, g: -3, spd: 1 }); if (m.fed < 3) return toast(`The wolf eats from your hand, ${m.fed} of 3`); mobs.splice(mobs.indexOf(m), 1); P.pet = { name: pick(PETNAMES), stay: null }; petSpawn(); Object.assign(mobs[mobs.length - 1], { x: m.x, y: m.y, z: m.z, yaw: m.yaw }); toast(P.pet.name + ' is your wolf now', true); SFX.play('quest'); if (!P.tamed) { P.tamed = 1; gainXp(60); } save(); }
function npcAI(m, dt, d) {
  const home = NPCPOS[m.npc]; m.think -= dt;
  if (d < 4.5) { m.yaw += angDiff(aim(m, P.x, P.z), m.yaw) * Math.min(1, dt * 5); m.dir = null; m.vx = m.vz = 0; }
  else { if (m.think < 0) { m.think = rand(3, 8); const far = Math.hypot(m.x - home[0], m.z - home[2]) > 1.6; m.dir = far ? Math.atan2(home[2] - m.z, home[0] - m.x) : Math.random() < .6 ? null : rand(TAU); } if (m.dir != null) { m.vx = Math.cos(m.dir) * .9; m.vz = Math.sin(m.dir) * .9; m.yaw += angDiff(Math.atan2(-m.vx, -m.vz), m.yaw) * Math.min(1, dt * 5); } else m.vx = m.vz = 0; }
  if (Math.hypot(m.x - home[0], m.z - home[2]) > 5) { m.x = home[0]; m.y = home[1]; m.z = home[2]; }
  m.vy -= 24 * dt; const ox = m.x, oz = m.z; moveBody(m, dt); m.walk += Math.hypot(m.x - ox, m.z - oz) * 2.6; m.mv = Math.hypot(m.vx, m.vz); if (m.wall) m.dir = null;
}
function bossAI(m, dt, d) {
  if (m.type === 'ashwing') { m.cd -= dt; return ashAI(m, dt, d); } const home = SITE[m.site], dx = P.x - m.x, dz = P.z - m.z; m.cd -= dt; m.sw = Math.max(0, (m.sw || 0) - dt);
  if (m.type === 'vael') return vaelAI(m, dt, d);
  const far = Math.hypot(P.x - home.arena[0], P.z - home.arena[2]);
  if (far > 42 || P.dead_) { m.out = (m.out || 0) + dt; if (m.out > 4) { mobs.splice(mobs.indexOf(m), 1); toast(m.t.name + ' sinks back into the dark.'); return; } } else m.out = 0;
  if (m.daze > 0) { m.daze -= dt; m.wind = m.charge = m.atk = 0; m.vx = m.vz = 0; m.vy -= 24 * dt; moveBody(m, dt); if (Math.random() < dt * 14) puff(m.x, m.y + m.h, m.z, 1, ['#ffdc92'], { em: 1, spd: 1, g: 0 }); return; }
  if (m.type === 'cantor') { const f = m.hp / m.maxHp, n = f < .34 ? 2 : f < .67 ? 1 : 0; if (n > (m.wards || 0)) { m.wards = n; m.ward = 1; m.wind = 0; m.cd = .6; SFX.play('roar', m); toast('The drowned sing. He cannot be hurt until a choir bell rings.'); for (let k = 0; k < 2; k++) spawnMob('drowned', m.x + (k ? 3 : -3), m.y + .2, m.z, { state: 'chase', minion: 1 }); } if (m.ward && Math.random() < dt * 30) { const a = rand(TAU); puff(m.x + Math.cos(a) * 1.6, m.y + rand(0, 3), m.z + Math.sin(a) * 1.6, 1, ['#8fd0e6'], { em: 1.4, spd: .3, g: -1 }); } }
  let mx = 0, mz = 0; const rage = m.hp < m.maxHp * .45, want = aim(m, P.x, P.z);
  if (!(m.wind > 0 && m.wind < .25)) m.yaw += angDiff(want, m.yaw) * Math.min(1, dt * 4);
  if (m.wind > 0) {
    m.wind -= dt; m.atk = 1 - m.wind / m.windMax;
    if (m.wind <= 0) {
      m.atk = 0; m.sw = .3; m.cd = rand(.8, 1.6) * (rage ? .65 : 1);
      if (m.move === 'slam') { SFX.play('slam', m); shake(.3); puff(m.x - Math.sin(m.yaw) * 2.4, m.y + .2, m.z - Math.cos(m.yaw) * 2.4, 24, ['#737b81', '#56402d'], { spd: 5, area: 2 }); if (Math.hypot(P.x - (m.x - Math.sin(m.yaw) * 2), P.z - (m.z - Math.cos(m.yaw) * 2)) < m.t.reach * .75 && P.y - m.y < 2.6) hurtPlayer(m.dmg, m); }
      if (m.move === 'toll') { SFX.play('toll', m); shake(.35); for (let k = 0; k < (rage ? 3 : 2); k++) waves.push({ x: m.x, y: m.y, z: m.z, r: 1, spd: 9, max: 24, dmg: m.dmg * .8, delay: k * .85, c: m.type === 'hulk' || m.type === 'thrall' ? '#a87f4a' : '#8fd0e6', src: m }); }
      if (m.move === 'rock') { fire(m, 'rock', 17, 0, .6); if (rage) { fire(m, 'rock', 15, .3, .6); fire(m, 'rock', 15, -.3, .6); } }
      if (m.move === 'bolts') for (let k = -2; k <= 2; k++) if (rage || Math.abs(k) < 2) fire(m, 'frost', 14, k * .2);
      if (m.move === 'spikes') for (let k = 0; k < (rage ? 9 : 6); k++) spikes.push({ x: P.x + (k ? rand(-5, 5) : 0), z: P.z + (k ? rand(-5, 5) : 0), y: P.y, t: -k * .13, dmg: m.dmg });
      if (m.move === 'call') { SFX.play('alert', m); for (let k = 0; k < 2; k++) { const a = rand(TAU), q = spawnMob({ priest: 'chanter', cantor: 'drowned', widow: 'grub' }[m.type] || 'waxen', m.x + Math.cos(a) * 4, m.y + 1, m.z + Math.sin(a) * 4, { state: 'chase', minion: 1 }); puff(q.x, q.y + 1, q.z, 20, ['#9fd8ee'], { em: .8 }); } }
      if (m.move === 'ash') for (let k = -2; k <= 2; k++) if (rage || Math.abs(k) < 2) fire(m, 'ash', 11, k * .3);
      if (m.move === 'snuff') { const l = ARENALAMPS.filter(q => getB(...q) === B.dusklit).sort((a, b) => Math.hypot(a[0] - m.x, a[2] - m.z) - Math.hypot(b[0] - m.x, b[2] - m.z))[0]; if (l) { setB(...l, B.dusklamp); puff(l[0] + .5, l[1] + .8, l[2] + .5, 30, ['#807a8c', '#d5d0dc'], { spd: 3 }); SFX.play('frost', m); toast('She drinks a lamp dark.'); } }
      if (m.move === 'charge') { m.charge = 1.1; m.hitC = false; SFX.play('roar', m); }
    }
  } else if (m.charge > 0) {
    m.charge -= dt; m.vx = -Math.sin(m.yaw) * 13; m.vz = -Math.cos(m.yaw) * 13; if (!m.hitC && d < 2.6 && Math.abs(P.y - m.y) < 3) { m.hitC = true; hurtPlayer(m.dmg * 1.2, m); } if (m.wall) { m.charge = 0; m.cd = 2.2; shake(.4); SFX.play('slam', m); if (m.type === 'thrall') { m.daze = 3.2; toast('Halvar cracks against the stone. Strike now!'); } }
  } else if (m.cd <= 0) {
    const go = (mv, t) => { m.move = mv; m.wind = m.windMax = t * (rage ? .82 : 1); }, r = Math.random(), few = mobs.filter(q => q.minion).length < 3;
    if (m.type === 'ringer') { if (rage && few && r < .2) go('call', 1); else if (d < 4.4 && r < .6) go('slam', .75); else if (r < .85 || d < 9) go('toll', 1.1); else m.cd = .4; }
    if (m.type === 'hulk') { if (d < 4.8 && r < .6) go('slam', .8); else if (d > 7 && r < .4) go('charge', .8); else if (d > 6 && r < .8) go('rock', .8); else go('toll', 1); }
    if (m.type === 'cantor') { if (m.ward) go(r < .5 ? 'toll' : 'bolts', 1); else if (d < 4.4 && r < .55) go('slam', .75); else if (few && r < .7) go('call', 1); else go(r < .85 ? 'toll' : 'bolts', .9); }
    if (m.type === 'thrall') { if (d > 5 && r < .6) go('charge', .85); else if (d < 4.8 && r < .75) go('slam', .8); else go(r < .88 ? 'toll' : 'rock', .95); }
    if (m.type === 'widow') { const lit = ARENALAMPS.some(q => getB(...q) === B.dusklit); if (lit && r < .22) go('snuff', 1.3); else if (few && r < .36) go('call', .9); else if (d < 4.4 && r < .7) go('slam', .6); else if (r < .82) go('ash', .8); else go('spikes', .8); }
    if (m.type === 'priest') { if (few && r < .16) go('call', 1); else if (r < .55) go('bolts', .75); else if (r < .85) go('spikes', .8); else { puff(m.x, m.y + 1.4, m.z, 40, ['#dff3fb', '#9fd8ee'], { em: .7, areaY: 2.4 }); const a = rand(TAU); m.x = home.arena[0] + Math.cos(a) * 5; m.z = home.arena[2] + Math.sin(a) * 2; m.y = home.h + 1.2; m.cd = .5; SFX.play('frost', m); } }
  } else if (m.type === 'priest') { const s = d < 8 ? -1 : d > 15 ? 1 : 0; mx = dx / d * s - dz / d * .5; mz = dz / d * s + dx / d * .5; }
  else if (d > 2.6) { mx = dx / d; mz = dz / d; }
  if (!(m.charge > 0)) { const s = m.t.spd * (rage ? 1.3 : 1); m.vx += (mx * s - m.vx) * Math.min(1, dt * 6); m.vz += (mz * s - m.vz) * Math.min(1, dt * 6); }
  m.vy -= 24 * dt; const ox = m.x, oz = m.z; moveBody(m, dt); if (m.wall && m.ground) m.vy = 8.6; m.walk += Math.hypot(m.x - ox, m.z - oz) * 1.4; m.mv = Math.hypot(m.vx, m.vz);
}
// An Ashwing circles, spits ash, dives, then rests on the ground. Three Flares bring it down early.
function ashAI(m, dt, d) {
  m.t_ = (m.t_ || 0) + dt; m.glare = Math.max(0, (m.glare || 0) - dt * 2); m.cov = roofed() ? (m.cov || 0) + dt : 0; const floor = Math.max(SEA, groundH(m.x, m.z)) + 1.1, go = s => { m.state = s; m.t_ = 0; }; let tx = m.x, ty = m.y, tz = m.z, sp = m.t.spd;
  if (m.state !== 'leave' && (P.dead_ || d > 75 || G.day > .5 || P.inVillage || nearHome(P.x, P.z, 20) || m.cov > 2 || P.y < groundH(P.x, P.z) - 7 || mobs.some(q => q !== m && q.t.boss && !q.dead))) { go('leave'); toast('The Ashwing turns away.'); }
  if (m.state === 'idle' || m.state === 'chase') { go('circle'); m.n = 0; m.ang = Math.atan2(m.z - P.z, m.x - P.x); }
  if (m.glare >= 100 && (m.state === 'circle' || m.state === 'dive')) { go('fall'); m.glare = 0; SFX.play('roar', m); toast('The flare blinds it!'); }
  if (m.state === 'leave') { tx = m.x + (m.x - P.x || 1); tz = m.z + (m.z - P.z || 1); ty = floor + 60; sp = 20; if (m.t_ > 6) { mobs.splice(mobs.indexOf(m), 1); return; } }
  else if (m.state === 'circle') {
    m.ang += dt * .6; tx = P.x + Math.cos(m.ang) * 14; tz = P.z + Math.sin(m.ang) * 14; ty = Math.max(P.y, floor) + 8 + Math.sin(m.age * .8) * 1.5;
    if (m.cd <= 0) { m.n++; m.cd = 2.6; if (m.n % 3 === 0) { go('dive'); m.hitC = false; m.dir2 = null; SFX.play('roar', m); } else for (const a of [-.2, 0, .2]) fire(m, 'ash', 14, a); }
  } else if (m.state === 'dive') {
    if (m.t_ < .8) ty = m.y + 3; else { if (!m.dir2) { const l = Math.hypot(P.x - m.x, P.z - m.z) || 1; m.dir2 = [(P.x - m.x) / l, (P.z - m.z) / l]; } sp = 21; tx = m.x + m.dir2[0] * 10; tz = m.z + m.dir2[1] * 10; ty = m.t_ < 1.2 ? P.y + .6 : floor; if (!m.hitC && d < 2.8 && Math.abs(P.y - m.y) < 2.6 && reaches(m.x, m.y + 1, m.z)) { m.hitC = true; hurtPlayer(m.dmg, m); } if (m.t_ > 1.9) { go('down'); m.rest = 4.5; } }
  } else if (m.state === 'fall') { m.vy = Math.max(-20, m.vy - 18 * dt); m.y += m.vy * dt; if (m.y <= floor) { m.y = floor; m.vy = 0; go('down'); m.rest = 6; shake(.35); SFX.play('slam', m); } return; }
  else if (m.state === 'down') { m.vx = m.vz = 0; m.y += (floor - m.y) * Math.min(1, dt * 8); if (m.t_ > m.rest) { go('circle'); m.cd = 1.4; } return; }
  const dx = tx - m.x, dy = ty - m.y, dz = tz - m.z, l = Math.hypot(dx, dy, dz) || 1, v = Math.min(sp, l * 2.5), a = Math.min(1, dt * 3.5);
  m.vx += (dx / l * v - m.vx) * a; m.vy += (dy / l * v - m.vy) * a; m.vz += (dz / l * v - m.vz) * a; m.x += m.vx * dt; m.y = Math.max(floor - .4, m.y + m.vy * dt); m.z += m.vz * dt;
  m.yaw += angDiff(m.state === 'circle' ? aim(m, P.x, P.z) : Math.atan2(-m.vx, -m.vz), m.yaw) * Math.min(1, dt * 4);
}
function vaelAI(m, dt, d) {
  const c = SITE.crown, cx = c.x + .5, cz = c.z + .5, rage = m.hp < m.maxHp * .5; m.t_ = (m.t_ || 0) + dt; m.glare = Math.max(0, (m.glare || 0) - dt * 2);
  if (P.dead_ || Math.hypot(P.x - cx, P.z - cz) > 70) { mobs.splice(mobs.indexOf(m), 1); return; }
  if (rage && !m.raged) { m.raged = true; toast('Vaelith drinks the light from the sky.'); SFX.play('roar', m); G.time = .76; for (let k = 0; k < 4; k++) spawnMob('moth', m.x + rand(-4, 4), m.y, m.z + rand(-4, 4), { state: 'chase', minion: 1 }); }
  if (m.glare >= 100 && m.state !== 'fall' && m.state !== 'down') { m.state = 'fall'; m.glare = 0; SFX.play('roar', m); toast('The flare blinds the moth!'); }
  let tx = m.x, ty = m.y, tz = m.z, sp = m.t.spd;
  if (m.state === 'idle' || m.state === 'chase') { m.state = 'circle'; m.t_ = 0; m.n = 0; }
  if (m.state === 'circle') {
    m.ang = (m.ang || 0) + dt * (rage ? .75 : .55); tx = cx + Math.cos(m.ang) * 17; tz = cz + Math.sin(m.ang) * 17; ty = c.h + 9 + Math.sin(m.age * .8) * 2;
    if (m.cd <= 0) { m.n++; m.cd = rage ? 1.7 : 2.4; if (m.n % 5 === 0) { m.state = 'feed'; m.t_ = 0; toast('Vaelith drops to feed on the brazier. Strike now!'); } else if (m.n % 5 === 3) { m.state = 'dive'; m.t_ = 0; m.hitC = false; m.dvx = P.x; m.dvz = P.z; SFX.play('roar', m); } else for (let k = 0; k < (rage ? 5 : 3); k++) { const a = (k - (rage ? 2 : 1)) * .22; fire(m, 'ash', 15, a); } }
  } else if (m.state === 'dive') {
    if (m.t_ < .7) { ty = m.y + 3; m.dvx = P.x; m.dvz = P.z; } else { sp = 24; const l = Math.hypot(m.dvx - m.x, m.dvz - m.z); if (!m.dir2 || m.t_ < .75) m.dir2 = [(m.dvx - m.x) / l, (m.dvz - m.z) / l, l]; tx = m.x + m.dir2[0] * 10; tz = m.z + m.dir2[1] * 10; ty = m.t_ < 1.7 ? c.h + 1.4 : c.h + 12; if (!m.hitC && d < 3.6 && Math.abs(P.y - m.y) < 3) { m.hitC = true; hurtPlayer(m.dmg, m); } if (m.t_ > 2.6) { m.state = 'circle'; m.dir2 = null; m.cd = 1.2; } }
  } else if (m.state === 'feed') {
    tx = cx; tz = cz + 3; ty = c.h + 1; sp = 14; if (m.t_ > 2 && m.cd <= 0) { m.cd = 2.2; waves.push({ x: m.x, y: c.h + 1, z: m.z, r: 1, spd: 10, max: 20, dmg: m.dmg * .6, delay: .5, c: '#aaa5b4', src: m }); SFX.play('slam', m); }
    if (m.t_ > 8) { m.state = 'circle'; m.cd = 1.5; }
  } else if (m.state === 'fall') { const q = Math.hypot(m.x - cx, m.z - cz); if (q > 9) { m.x -= (m.x - cx) / q * 14 * dt; m.z -= (m.z - cz) / q * 14 * dt; } m.vy = Math.max(-22, m.vy - 18 * dt); m.y += m.vy * dt; if (m.y <= c.h + 1.1) { m.y = c.h + 1; m.vy = 0; m.state = 'down'; m.t_ = 0; shake(.5); SFX.play('slam', m); } return; }
  else if (m.state === 'down') { m.vx = m.vz = 0; if (m.t_ > 7) { m.state = 'circle'; m.cd = 1; } return; }
  const dx = tx - m.x, dy = ty - m.y, dz = tz - m.z, l = Math.hypot(dx, dy, dz) || 1, v = Math.min(sp, l * 2.5), a = Math.min(1, dt * 3.5);
  m.vx += (dx / l * v - m.vx) * a; m.vy += (dy / l * v - m.vy) * a; m.vz += (dz / l * v - m.vz) * a; m.x += m.vx * dt; m.y = Math.max(c.h + 1, m.y + m.vy * dt); m.z += m.vz * dt;
  const w = m.state === 'circle' || m.state === 'feed' ? aim(m, P.x, P.z) : Math.atan2(-m.vx, -m.vz); m.yaw += angDiff(w, m.yaw) * Math.min(1, dt * 4);
}

function updateStuff(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.life -= dt; let end = s.life <= 0;
    if (s.stuck) { if (s.mine && Math.hypot(P.x - s.x, P.y + 1 - s.y, P.z - s.z) < 1.6) { if (s.free || give('arrow', 1, true)) end = true; } if (end) shots.splice(i, 1); continue; }
    s.vy -= s.g * dt; if (s.kind === 'ash') { const dx = P.x - s.x, dy = P.y + 1 - s.y, dz = P.z - s.z, l = Math.hypot(dx, dy, dz); s.vx += dx / l * 6 * dt; s.vy += dy / l * 6 * dt; s.vz += dz / l * 6 * dt; }
    const sp = Math.hypot(s.vx, s.vy, s.vz), h = raycast(s.x, s.y, s.z, s.vx / sp, s.vy / sp, s.vz / sp, sp * dt);
    if (s.mine) { for (const m of mobs) { if (m.npc || m.dead) continue; const steps = Math.ceil(sp * dt / .5); let hit = false; for (let k = 0; k <= steps && !hit; k++) { const f = k / steps * dt, x = s.x + s.vx * f, y = s.y + s.vy * f, z = s.z + s.vz * f; hit = Math.hypot(x - m.x, z - m.z) < m.w * .62 + s.r && y > m.y - .2 && y < m.y + m.h + .3; } if (hit) { hitMob(m, s.dmg, { kx: s.vx / sp, kz: s.vz / sp, kb: 3, fire: s.fire, sneak: s.sneak }); if (m.type === 'vael' || m.type === 'ashwing') m.glare = (m.glare || 0) + (s.kind === 'flare' ? m.type === 'ashwing' ? 40 : 34 : 9); if (s.kind === 'flare') { m.soft = 5; boom(s); } if (s.kind === 'arrow') { skillUp('archery', 9); } else skillUp('kindling', 9); end = true; break; } } }
    else if (Math.hypot(P.x - s.x - s.vx * dt * .5, P.z - s.z - s.vz * dt * .5) < .55 + s.r * .4 && s.y > P.y - .1 && s.y < P.y + 1.9 && reaches(s.x, Math.max(s.y, P.y + .4), s.z)) { hurtPlayer(s.dmg, s.src || s, { warmable: s.kind === 'frost' }); if (s.kind === 'frost') P.chill = 2; end = true; }
    if (h && !end) { if (s.kind === 'arrow') { s.x += s.vx / sp * h.t; s.y += s.vy / sp * h.t; s.z += s.vz / sp * h.t; s.stuck = true; s.life = 25; SFX.play('thunk', s); continue; } if (s.kind === 'flare') { s.x += s.vx / sp * (h.t - .1); s.y += s.vy / sp * (h.t - .1); s.z += s.vz / sp * (h.t - .1); boom(s); } end = true; }
    if (s.kind !== 'arrow' && Math.random() < dt * 40) puff(s.x, s.y, s.z, 1, s.kind === 'flare' ? ['#ff9a2e', '#ffdc92'] : s.kind === 'rock' ? ['#737b81'] : s.kind === 'ash' ? ['#807a8c', '#d2a6e8'] : ['#9fd8ee', '#dff3fb'], { em: s.kind === 'rock' ? 0 : 1, spd: .5, g: 0, life: .5 });
    if (end) { if (s.kind !== 'arrow') puff(s.x, s.y, s.z, 12, s.kind === 'flare' ? ['#ff9a2e', '#ffdc92'] : s.kind === 'rock' ? ['#737b81', '#56402d'] : ['#9fd8ee', '#dff3fb'], { em: s.kind === 'rock' ? 0 : 1, spd: 3 }); shots.splice(i, 1); continue; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
  }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g > 0 && SOLID[getB(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))]) { p.y -= p.vy * dt; p.vy = 0; p.vx *= .6; p.vz *= .6; } }
  for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.age += dt; const l = Math.hypot(P.x - d.x, P.y + .8 - d.y, P.z - d.z); if (d.age > .5 && l < 2.6 && !P.dead_) { d.x += (P.x - d.x) * dt * 9; d.y += (P.y + .8 - d.y) * dt * 9; d.z += (P.z - d.z) * dt * 9; if (l < .8 && give(d.key, d.n, true)) { SFX.play('pop'); drops.splice(i, 1); } continue; } d.vy -= 18 * dt; d.vx *= .97; d.vz *= .97; moveBody(d, dt); if (d.ground) d.vx = d.vz = 0; if (d.age > 240 && !d.keep && !ITEMS[d.key].quest || d.y < 0) drops.splice(i, 1); }
  for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; if (w.delay > 0) { w.delay -= dt; continue; } w.r += w.spd * dt; if (!w.hit && Math.abs(Math.hypot(P.x - w.x, P.z - w.z) - w.r) < .7 && P.y - w.y < .55 && P.y - w.y > -2) { w.hit = true; hurtPlayer(w.dmg, w.src, { wave: 1 }); } if (w.r > w.max) waves.splice(i, 1); }
  for (let i = spikes.length - 1; i >= 0; i--) { const s = spikes[i], o = s.t; s.t += dt; if (o < .8 && s.t >= .8) { SFX.play('frost', s); puff(s.x, s.y + .5, s.z, 10, ['#dff3fb', '#9fd8ee'], { em: .6 }); if (Math.hypot(P.x - s.x, P.z - s.z) < 1.3 && Math.abs(P.y - s.y) < 2.4) hurtPlayer(s.dmg, { x: s.x + .1, z: s.z }, { wave: 1, warmable: 1 }); } if (s.t > 1.6) spikes.splice(i, 1); }
  for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.life -= dt; if (r.life <= 0) { rings.splice(i, 1); continue; } r.tick = (r.tick || 0) + dt; if (r.tick > .5) { r.tick = 0; if (Math.hypot(P.x - r.x, P.z - r.z) < r.r) P.hp = Math.min(P.maxHp, P.hp + 3 + P.skills.kindling.lv * .4); for (const m of mobs) if (!m.npc && !m.dead && Math.hypot(m.x - r.x, m.z - r.z) < r.r && Math.abs(m.y - r.y) < 4) hitMob(m, 5 + P.skills.kindling.lv, { fire: 1 }); } if (Math.random() < dt * 30) { const a = rand(TAU); puff(r.x + Math.cos(a) * r.r, r.y + .1, r.z + Math.sin(a) * r.r, 1, ['#ff9a2e', '#ffdc92'], { em: 1, g: -3, spd: .3 }); } }
  for (let i = floats.length - 1; i >= 0; i--) if ((floats[i].t += dt) > 1) floats.splice(i, 1);
}
function boom(s) { SFX.play('boom', s); puff(s.x, s.y, s.z, 26, ['#ff7a1c', '#ffb347', '#ffe7b0'], { em: 1.2, spd: 5, g: 3 }); flashes.push({ x: s.x, y: s.y, z: s.z, t: .3, c: [4, 2.1, .7], r: 11 }); for (const m of mobs) if (!m.npc && !m.dead && Math.hypot(m.x - s.x, m.y + m.h / 2 - s.y, m.z - s.z) < 2.6 + (P.perks.wildfire ? 1.4 : 0)) { m.soft = 5; if (P.perks.wildfire) hitMob(m, s.dmg * .5, { fire: 1 }); } }
const flashes = [];

const SRUNS = {};
function spriteRuns(key) {
  if (SRUNS[key]) return SRUNS[key]; const it = ITEMS[key], [s, col = '#a1784e'] = spriteFor(it), g = SPR[s], hexk = (h, k) => { const n = parseInt(h.slice(1), 16); return '#' + [16, 8, 0].map(q => Math.min(255, ((n >> q) & 255) * k | 0).toString(16).padStart(2, '0')).join(''); };
  const cm = { h: hexk(col, .86), H: hexk(col, 1.2), s: it.tool || it.weapon || s === 'stick' || s === 'arrow' ? '#7b5836' : hexk(col, .6), b: '#5a4030', w: '#d9e3e6' }, o = [];
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12;) { const c = g[y][x]; let n = 1; while (x + n < 12 && g[y][x + n] === c) n++; if (c !== '.') o.push([(x + n / 2 - 6) / 12, (5.5 - y) / 12, n / 12, cm[c]]); x += n; }
  return SRUNS[key] = o;
}
const BAVG = {}; const blockCol = (id, k = 0) => { const q = id * 4 + k; if (!BAVG[q]) { const d = TEXDATA[BLOCKS[id].tex[k]]; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < 1024; i += 4) if (d[i + 3] > 99) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } BAVG[q] = '#' + [r, g, b].map(v => (v / Math.max(n, 1) | 0).toString(16).padStart(2, '0')).join(''); } return BAVG[q]; };
function drawItem(m, key, s, sk, bl) {
  const it = ITEMS[key], em = it.fire || key === 'shard' || key === 'heartwick' ? .35 : 0;
  if (it.block && BLOCKS[it.block].shape !== 'cross') { const b = BLOCKS[it.block], x = b.box || [0, 0, 0, 16, 16, 16], k = s / 16 * .62, w = (x[3] - x[0]) * k, h = (x[4] - x[1]) * k, d = (x[5] - x[2]) * k; box(m, 0, 0, 0, w, h * .8, d, blockCol(b.id, 1), b.glow ? .5 : 0, sk, bl); box(m, 0, h * .45, 0, w, h * .12, d, blockCol(b.id, 0), b.glow ? .8 : 0, sk, bl); return; }
  if (it.block) { box(m, 0, 0, 0, s * .5, s * .6, s * .06, blockCol(it.block), 0, sk, bl); return; }
  for (const [x, y, w, c] of spriteRuns(key)) box(m, x * s, y * s, 0, w * s, s / 12, s / 14, c, em && c !== '#7b5836' ? em : 0, sk, bl);
}
function mat(x, y, z, yaw, s = 1) { const c = Math.cos(yaw) * s, n = Math.sin(yaw) * s; return new Float32Array([c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, x, y, z, 1]); }
const joint = (m, x, y, z, rx, ry = 0, rz = 0) => { let o = M4.mul(m, M4.tr(x, y, z)); if (ry) o = M4.mul(o, M4.ry(ry)); if (rx) o = M4.mul(o, M4.rx(rx)); if (rz) o = M4.mul(o, M4.rz(rz)); return o; };
function humanoid(e, o, sk, bl) {
  const s = o.s || 1, t = e.hurt > 0 ? .55 : 0, sw = Math.sin(e.walk) * Math.min(1, (e.mv || 0) * .4) * .75, br = Math.sin(e.age * 1.8 + e.seed) * .012, fall = e.dead ? Math.min(1, e.deadT * 2.4) * 1.45 : 0;
  let m = mat(e.x, e.y, e.z, e.yaw, s); if (fall) m = M4.mul(m, M4.rx(fall));
  const Bx = (M, x, y, z, w, h, d, c, em = 0) => box(M, x, y, z, w, h, d, c, em, sk, bl, t);
  const L = joint(m, -.13, .74, 0, sw), R_ = joint(m, .13, .74, 0, -sw); Bx(L, 0, -.33, 0, .22, .68, .24, o.legs); Bx(R_, 0, -.33, 0, .22, .68, .24, o.legs); Bx(L, 0, -.66, -.03, .24, .16, .32, o.boots || '#2b211a'); Bx(R_, 0, -.66, -.03, .24, .16, .32, o.boots || '#2b211a');
  const T = joint(m, 0, .74, 0, o.lean || 0); Bx(T, 0, .34 + br, 0, .52, .68, .3, o.coat); Bx(T, 0, .05, 0, .55, .1, .33, o.trim); if (o.skirt) Bx(T, 0, -.16, 0, .56, .4, .36, o.coat); if (o.apron) Bx(T, 0, .16, -.17, .38, .62, .03, '#a08a68'); if (o.cloak) { const K = joint(T, 0, .66, .17, .12 + Math.abs(sw) * .3); Bx(K, 0, -.55, .03, .56, 1.1, .05, o.cloak); } Bx(T, 0, .66, 0, .56, .08, .34, o.trim);
  const H = joint(T, 0, .7, 0, o.look || 0, 0, o.tilt || 0); o.head(H, Bx);
  const at = e.atk > 0 ? -2.5 * Math.min(1, e.atk * 1.6) : e.sw > 0 ? -2.5 + (1 - e.sw / .3) * 3 : 0;
  const A = joint(T, -.36, .6, 0, o.armL != null ? o.armL : -sw * .9), D = joint(T, .36, .6, 0, at || (o.armR != null ? o.armR : sw * .9 + .05)); Bx(A, 0, -.28, 0, .19, .64, .22, o.sleeve || o.coat); Bx(D, 0, -.28, 0, .19, .64, .22, o.sleeve || o.coat); Bx(A, 0, -.63, 0, .16, .12, .18, o.skin); Bx(D, 0, -.63, 0, .16, .12, .18, o.skin);
  if (o.hand) o.hand(D, Bx, A);
}
const sword = (c, l = .95) => (D, Bx) => { Bx(D, 0, -.66, -.1, .06, .07, .28, '#5a4030'); Bx(D, 0, -.66, -.25, .24, .06, .05, '#8a7a5a'); Bx(D, 0, -.66, -.27 - l / 2, .05, .11, l, c); };
function drawMob(e) {
  const [sk, bl] = lightAt(e.x, e.y + e.h * .6, e.z), t = e.type;
  if (e.npc && e.npc !== 'pet') {
    const n = NPCS[e.npc]; humanoid(e, { legs: '#3a332c', coat: n.coat, trim: n.trim, skin: n.skin, apron: n.apron, cloak: n.cloak, skirt: n.hood || n.apron, hand: e.npc === 'tamsin' ? (D, Bx) => { Bx(D, 0, -.3, -.12, .06, 1.9, .06, '#5a4030'); Bx(D, 0, .72, -.12, .2, .26, .2, '#ffcf73', .9); Bx(D, 0, .88, -.12, .26, .06, .26, '#3a3030'); } : e.npc === 'bram' ? (D, Bx) => { Bx(D, 0, -.66, -.2, .06, .06, .5, '#7b5836'); Bx(D, 0, -.66, -.45, .16, .2, .14, '#5c636c'); } : null,
      head: (H, Bx) => { Bx(H, 0, .24, 0, .42, .44, .42, n.skin); Bx(H, -.1, .25, -.215, .07, .07, .02, '#241c18'); Bx(H, .1, .25, -.215, .07, .07, .02, '#241c18'); Bx(H, 0, .17, -.23, .08, .1, .05, n.skin); Bx(H, 0, .46, .02, .46, .1, .46, n.hair); Bx(H, 0, .28, .2, .46, .4, .08, n.hair); if (n.beard) Bx(H, 0, .04, -.2, .36, .2, .1, n.hair); if (n.hood) { Bx(H, 0, .5, .03, .52, .1, .52, n.coat); Bx(H, 0, .22, .24, .52, .56, .08, n.coat); Bx(H, -.24, .22, .04, .06, .56, .46, n.coat); Bx(H, .24, .22, .04, .06, .56, .46, n.coat); } if (n.hat) { Bx(H, 0, .5, 0, .74, .06, .74, '#3b2a1c'); Bx(H, 0, .62, 0, .42, .2, .42, '#3b2a1c'); Bx(H, 0, .55, 0, .44, .06, .44, n.trim); } } }, sk, bl); return;
  }
  if (t === 'drowned' || t === 'cantor') {
    const C = t === 'cantor', w = '#a9c4bd', w2 = '#7f9c96', gl = e.ward ? 2.4 : 1.5;
    humanoid(e, { s: C ? 1.8 : 1, legs: '#2f4644', boots: '#26383a', coat: C ? '#28404c' : '#3f5a58', trim: C ? '#b8934a' : '#5f7a3f', skin: w, sleeve: C ? '#28404c' : '#4f6d68', skirt: 1, cloak: C ? '#1f3038' : null, lean: -.08, armL: e.state === 'chase' && !C ? -1.1 : e.ward ? -2.4 : null, armR: e.ward ? -2.4 : null,
      head: (H, Bx) => { Bx(H, 0, .22, 0, .4, .42, .4, w); Bx(H, 0, .06, -.21, .16, .14, .03, '#152022'); Bx(H, -.1, .27, -.205, .09, .07, .03, '#152022'); Bx(H, .1, .27, -.205, .09, .07, .03, '#152022'); Bx(H, -.1, .27, -.225, .05, .05, .02, '#8fe6d0', gl); Bx(H, .1, .27, -.225, .05, .05, .02, '#8fe6d0', gl); for (const [a, b] of [[-.18, .34], [.05, .42], [.2, .28]]) Bx(H, a, .3 - b / 3, .2, .07, b, .05, '#5f7a3f'); if (C) { Bx(H, 0, .5, 0, .48, .12, .48, '#b8934a'); for (const a of [-.18, 0, .18]) Bx(H, a, .64, -.18, .07, a ? .16 : .28, .07, '#cda95a'); } else Bx(H, 0, .45, .02, .43, .08, .43, w2); },
      hand: C ? (D, Bx) => { Bx(D, 0, -.3, -.12, .06, 1.9, .06, '#6d5530'); Bx(D, 0, .7, -.12, .3, .3, .3, '#b8934a'); Bx(D, 0, .5, -.12, .38, .08, .38, '#cda95a'); } : null }, sk, bl); return;
  }
  if (t === 'cinder' || t === 'thrall') {
    const C = t === 'thrall', hot = e.daze > 0 ? .5 : 1.6, a = C ? '#4b4f55' : '#3a3331';
    humanoid(e, { s: C ? 1.8 : 1, legs: '#2b2725', coat: a, trim: '#d9572e', skin: C ? '#5c636c' : '#4a3b34', sleeve: C ? '#5c636c' : '#4a3b34', apron: !C, lean: C ? -.12 : -.05,
      head: (H, Bx) => { Bx(H, 0, .2, 0, .4, .38, .4, C ? '#5c636c' : '#4a3b34'); Bx(H, 0, .42, 0, .48, .14, .48, C ? '#7e868b' : '#8a7a5a'); Bx(H, -.1, .24, -.21, .09, .05, .02, '#ff8a3a', hot); Bx(H, .1, .24, -.21, .09, .05, .02, '#ff8a3a', hot); if (C) { Bx(H, 0, .08, -.19, .34, .2, .08, '#3a3d42'); for (const q of [-1, 1]) { Bx(H, q * .42, -.08, 0, .34, .24, .5, '#7e868b'); Bx(H, q * .42, -.08, -.26, .16, .08, .02, '#ff8a3a', hot); } } else Bx(H, 0, .46, -.26, .14, .12, .06, '#ffcf73', 1.4); },
      hand: (D, Bx) => { Bx(D, 0, -.66, -.3, .07, .07, .9, '#5a4030'); if (C) { Bx(D, 0, -.66, -.8, .5, .36, .34, '#6b7278'); Bx(D, 0, -.66, -.98, .4, .28, .04, '#ff8a3a', hot); } else { Bx(D, 0, -.66, -.72, .07, .6, .08, '#8d959b'); } } }, sk, bl); return;
  }
  if (t === 'waxen' || t === 'chanter' || t === 'warden') {
    const sft = isSoft(e), w = sft ? '#f0dfb4' : '#d2c5a6', w2 = sft ? '#d9b877' : '#a89b7c', ch = t === 'chanter', wd = t === 'warden';
    humanoid(e, { s: wd ? 1.25 : 1, legs: w2, boots: w2, coat: ch ? '#3d4a63' : wd ? '#4b4a4c' : '#6a5f50', trim: wd ? '#a5713f' : '#4a4036', skin: w, sleeve: ch ? '#3d4a63' : w, skirt: ch, lean: -.14, armL: e.state === 'chase' && !wd ? -1.1 : null,
      head: (H, Bx) => { Bx(H, 0, .22, 0, .4, .42, .4, w); Bx(H, -.07, .47, .03, .22, .12, .26, w); Bx(H, .15, .02, -.1, .1, .26, .14, w2); Bx(H, -.17, .06, .05, .09, .3, .12, w2); Bx(H, .02, .58, 0, .05, .14, .05, '#26211f'); Bx(H, -.1, .24, -.205, .1, .08, .03, '#26211f'); Bx(H, .1, .22, -.205, .1, .1, .03, '#26211f'); Bx(H, -.1, .24, -.225, .05, .05, .02, '#8fdcff', 1.5); Bx(H, .1, .22, -.225, .05, .05, .02, '#8fdcff', 1.5); if (ch) { Bx(H, 0, .3, .2, .5, .6, .1, '#3d4a63'); Bx(H, 0, .52, .06, .5, .08, .4, '#3d4a63'); } if (wd) { Bx(H, 0, .42, 0, .5, .16, .5, '#584e4d'); for (const a of [-.2, 0, .2]) Bx(H, a, .58, -.2, .07, .18, .07, '#a5713f'); } },
      hand: ch ? (D, Bx) => { Bx(D, 0, -.4, -.12, .06, 1.6, .06, '#3a2b22'); Bx(D, 0, .46, -.12, .16, .22, .16, '#9fd8ee', 1.3); } : sword(wd ? '#7e868b' : '#8a7f6a', wd ? 1.35 : .8) }, sk, bl); return;
  }
  if (t === 'snuffer' || t === 'snuffbow') {
    const bow = t === 'snuffbow'; humanoid(e, { legs: '#2f2a28', coat: '#3b3437', trim: '#7a2f33', skin: '#b98a68', cloak: '#5e2529', armL: bow && e.wind > 0 ? -1.5 : null, armR: bow && e.wind > 0 ? -1.4 : null,
      head: (H, Bx) => { Bx(H, 0, .2, 0, .38, .38, .38, '#b98a68'); Bx(H, 0, .1, -.18, .4, .18, .08, '#5e2529'); Bx(H, -.09, .24, -.2, .07, .05, .02, '#1c1614'); Bx(H, .09, .24, -.2, .07, .05, .02, '#1c1614'); Bx(H, 0, .37, 0, .52, .08, .52, '#8a7a5a'); Bx(H, 0, .47, 0, .4, .14, .4, '#a08c62'); Bx(H, 0, .6, 0, .27, .14, .27, '#a08c62'); Bx(H, 0, .73, 0, .14, .14, .14, '#b59f70'); },
      hand: bow ? (D, Bx, A) => { Bx(A, 0, -.68, 0, .05, .06, .9, '#7b5836'); Bx(A, 0, -.6, -.45, .05, .14, .06, '#7b5836'); Bx(A, 0, -.6, .45, .05, .14, .06, '#7b5836'); } : sword('#aeb8bf', .8) }, sk, bl); return;
  }
  const T = e.hurt > 0 ? .55 : 0, fall = e.dead ? Math.min(1, e.deadT * 2.4) * 1.5 : 0, Bx = (M, x, y, z, w, h, d, c, em = 0) => box(M, x, y, z, w, h, d, c, em, sk, bl, T);
  let m = mat(e.x, e.y, e.z, e.yaw); if (fall && !e.t.fly) m = M4.mul(M4.mul(m, M4.tr(0, .3, 0)), M4.rz(fall));
  const g = Math.sin(e.walk * 1.2) * Math.min(1, (e.mv || 0) * .3) * .8;
  if (t === 'grub' || t === 'spitter' || t === 'widow') {
    const W = t === 'widow', s = W ? 2 : t === 'spitter' ? 1.05 : .75, lit = W && (e.soft > 0 || widowLit(e)), c = W ? (lit ? '#a89ec0' : '#3c3849') : t === 'spitter' ? '#8a8496' : '#cfc9d6', c2 = W ? (lit ? '#d9d2e6' : '#5a5568') : '#aaa5b4', dk = '#2c2838', eye = t === 'grub' ? '#d2a6e8' : '#ffb04a', rear = e.atk * -.5;
    m = mat(e.x, e.y, e.z, e.yaw, s); if (e.dead) m = M4.mul(M4.mul(m, M4.tr(0, .5, 0)), M4.rz(Math.min(1, e.deadT * 2) * 2.6));
    for (let k = 0; k < 4; k++) { const y = .42 + Math.sin(e.walk * 1.4 - k) * .04, z = .1 + k * .3, r = [.6, .74, .66, .4][k]; Bx(m, 0, y, z, r, r * .8, .32, k & 1 ? c2 : c); if (W) for (const q of [-.2, .2]) Bx(m, q, y + r * .42, z, .1, .06, .1, eye, lit ? 1.2 : .3); }
    const H = joint(m, 0, .46, -.12, rear); Bx(H, 0, 0, -.14, .5, .44, .36, c2); for (const q of [-1, 1]) { Bx(H, q * .13, .1, -.33, .1, .1, .04, eye, 1.6); Bx(H, q * .22, .02, -.33, .06, .06, .04, eye, 1.6); Bx(H, q * .1, -.2, -.36, .06, .18, .1, dk); }
    for (const q of [-1, 1]) for (let k = 0; k < (t === 'grub' ? 3 : 4); k++) { const L = joint(m, q * .3, .42, -.05 + k * .24, 0, q * (k - 1.5) * -.28, q * (.75 + Math.sin(e.walk * 1.6 + k * 2 + q) * .18)), n = t === 'grub' ? .3 : .75; Bx(L, q * n / 2, 0, 0, n, .07, .07, dk); if (t !== 'grub') { const K = joint(L, q * n, 0, 0, 0, 0, -q * 1.75); Bx(K, q * .38, 0, 0, .76, .055, .055, dk); } }
    if (W) for (const q of [-1, 1]) { const A = joint(m, q * .2, .78, .2, .25, q * .5, q * (.35 + Math.sin(e.age * 2) * .06)); Bx(A, q * .4, 0, .15, .8, .03, .5, c2); Bx(A, q * .55, .02, .15, .2, .02, .2, dk); } return;
  }
  if (t === 'wolf') {
    const pet = e.npc === 'pet', c = pet ? '#a99c8a' : '#9fb0bd', c2 = pet ? '#6e6152' : '#6f8290', W = e.atk * .3; if (e.sit) m = M4.mul(m, M4.mul(M4.tr(0, -.16, .1), M4.rx(.38))); Bx(m, 0, .66, .05, .42, .42, .95, c); Bx(m, 0, .72, -.28, .5, .5, .42, '#b9c8d2'); for (const a of [-.12, 0, .12]) Bx(m, a, .98, -.1 + a, .07, .2, .12, '#dff3fb');
    const H = joint(m, 0, .86, -.5, -W + Math.sin(e.age * 2) * .04); Bx(H, 0, .06, -.14, .32, .3, .34, c); if (pet) Bx(H, 0, -.06, .02, .38, .12, .3, '#b5522d', .15); Bx(H, 0, -.02, -.4, .17, .16, .26, c2); Bx(H, -.11, .27, -.06, .09, .15, .07, c2); Bx(H, .11, .27, -.06, .09, .15, .07, c2); Bx(H, -.08, .1, -.32, .05, .05, .02, '#8fdcff', 1.5); Bx(H, .08, .1, -.32, .05, .05, .02, '#8fdcff', 1.5);
    for (const [a, b, q] of [[-.15, -.32, g], [.15, -.32, -g], [-.15, .4, -g], [.15, .4, g]]) { const L = joint(m, a, .5, b, q); Bx(L, 0, -.24, 0, .13, .5, .15, c2); } const Q = joint(m, 0, .8, .5, -.6 + g * .2); Bx(Q, 0, 0, .24, .14, .14, .5, c2); return;
  }
  if (t === 'goat') {
    const c = '#d8cfbd', c2 = '#8f8370'; Bx(m, 0, .78, .05, .5, .52, .95, c); Bx(m, 0, .48, .05, .44, .14, .8, c2); const H = joint(m, 0, 1.05, -.5, e.mv < .3 ? Math.max(0, Math.sin(e.age * .5 + e.seed)) * -.9 : 0); Bx(H, 0, .12, -.1, .26, .3, .4, c); Bx(H, 0, -.1, -.26, .1, .16, .08, c2); for (const a of [-.1, .1]) { Bx(H, a, .32, 0, .07, .18, .09, '#5d5146'); Bx(H, a * 1.5, .42, .1, .07, .08, .24, '#5d5146'); Bx(H, a * 1.31, .16, -.18, .02, .06, .06, '#241c18'); }
    for (const [a, b, q] of [[-.16, -.3, g], [.16, -.3, -g], [-.16, .4, -g], [.16, .4, g]]) { const L = joint(m, a, .52, b, q); Bx(L, 0, -.26, 0, .12, .54, .13, c2); } return;
  }
  if (t === 'moth' || t === 'vael' || t === 'ashwing') {
    const Q_ = t === 'ashwing', V = t === 'vael' || Q_, GL = V ? .06 : 0, s = Q_ ? 2.1 : V ? 3.1 : .62, down = e.state === 'down' || e.dead; m = mat(e.x, e.y + (V ? 1.1 : .3), e.z, e.yaw, s); if (V && e.state === 'dive') m = M4.mul(m, M4.rx(-.35)); if (down) m = M4.mul(m, M4.rz(.25));
    const c = Q_ ? '#7a4a3c' : V ? '#77718a' : '#aaa5b4', c2 = Q_ ? '#c98a5a' : V ? '#cfc8dc' : '#d5d0dc', dk = Q_ ? '#2a1c1a' : V ? '#2c2838' : '#5a5566', eye = V ? '#ffb04a' : '#d2a6e8', f = down ? 1.0 : Math.sin(e.age * (V ? 4.2 : 16) + e.seed) * (e.state === 'feed' ? .3 : .65) + .12;
    Bx(m, 0, 0, .1, .34, .34, .5, c); Bx(m, 0, 0, -.18, .44, .42, .3, c2); Bx(m, 0, -.04, .52, .26, .26, .5, dk); Bx(m, 0, -.05, .62, .28, .22, .08, c2); Bx(m, 0, -.06, .46, .3, .25, .07, c2);
    Bx(m, 0, .04, -.42, .3, .28, .22, dk); Bx(m, -.12, .08, -.52, .12, .14, .08, eye, 1.6); Bx(m, .12, .08, -.52, .12, .14, .08, eye, 1.6);
    for (const q of [-1, 1]) { const A = joint(m, q * .08, .2, -.48, .7, 0, -q * .4); Bx(A, 0, .22, 0, .03, .44, .03, dk); for (let k = 1; k < 4; k++) Bx(A, 0, k * .11, 0, .16 - k * .025, .02, .03, c2);
      const W = joint(m, q * .18, .1, -.12, 0, q * .15, q * f); Bx(W, q * .42, 0, -.06, .84, .03, .54, c, GL); Bx(W, q * .98, 0, -.14, .4, .03, .46, c2, GL); Bx(W, q * 1.24, 0, -.2, .16, .03, .28, dk); Bx(W, q * .72, .02, -.1, .24, .02, .24, dk); Bx(W, q * .72, .035, -.1, .13, .02, .13, eye, .9); Bx(W, q * .5, 0, -.34, .9, .035, .05, dk); Bx(W, q * .3, .018, .05, .3, .01, .05, c2);
      const Z = joint(m, q * .16, .02, .18, 0, -q * .35, q * f * .8); Bx(Z, q * .34, 0, .12, .62, .03, .5, c2, GL); Bx(Z, q * .6, 0, .32, .3, .03, .28, c); Bx(Z, q * .42, .02, .16, .16, .02, .16, dk); Bx(Z, q * .42, .035, .16, .08, .02, .08, eye, .8);
      for (let k = 0; k < 3; k++) { const L = joint(m, q * .14, -.14, -.22 + k * .16, 0, 0, q * .5); Bx(L, 0, -.16, 0, .035, .32, .035, dk); } }
    return;
  }
  if (t === 'ringer') {
    m = mat(e.x, e.y, e.z, e.yaw, 1.85); const f2 = e.dead ? Math.min(1, e.deadT) * 1.4 : 0; if (f2) m = M4.mul(m, M4.rx(f2)); const at = e.atk > 0 ? -2.3 * Math.min(1, e.atk * 1.5) : e.sw > 0 ? .5 : -.25, ws = Math.sin(e.walk) * .4;
    for (const q of [-1, 1]) { const L = joint(m, q * .15, .62, 0, q * ws); Bx(L, 0, -.3, 0, .24, .64, .26, '#3f5a58'); } Bx(m, 0, .86, 0, .62, .62, .4, '#4f6d68'); Bx(m, 0, .6, 0, .68, .3, .46, '#2f4644'); for (const [a, b] of [[-.2, .3], [.1, .4], [.24, .25]]) Bx(m, a, .5 - b / 3, -.24, .08, b, .04, '#5f7a3f');
    const sway = Math.sin(e.age * 1.4) * .08 + (e.move === 'toll' && e.wind > 0 ? Math.sin(e.age * 26) * .14 : 0), H = joint(m, 0, 1.2, 0, 0, 0, sway); Bx(H, 0, .1, 0, .7, .16, .7, '#a5813f'); Bx(H, 0, .28, 0, .56, .26, .56, '#b8934a'); Bx(H, 0, .48, 0, .42, .2, .42, '#a5813f'); Bx(H, 0, .62, 0, .16, .12, .16, '#6d5530'); Bx(H, 0, .3, 0, .6, .05, .6, '#5f8a78'); Bx(H, -.13, .1, -.36, .1, .07, .03, '#8fdcff', 2); Bx(H, .13, .1, -.36, .1, .07, .03, '#8fdcff', 2);
    for (const q of [-1, 1]) { const A = joint(m, q * .42, 1.1, 0, at, 0, q * .12); Bx(A, 0, -.36, 0, .22, .78, .24, '#4f6d68'); Bx(A, 0, -.8, 0, .28, .24, .3, '#d2c5a6'); if (q > 0) { Bx(A, 0, -.86, -.4, .1, .1, 1, '#5a4030'); Bx(A, 0, -.86, -.95, .4, .4, .34, '#6d5530'); } } return;
  }
  if (t === 'hulk') {
    m = mat(e.x, e.y, e.z, e.yaw, 1.7); const f2 = e.dead ? Math.min(1, e.deadT) * 1.4 : 0; if (f2) m = M4.mul(m, M4.rx(f2)); const at = e.atk > 0 ? -2.6 * Math.min(1, e.atk * 1.5) : e.sw > 0 ? .4 : 0, ws = Math.sin(e.walk) * .45;
    for (const q of [-1, 1]) { const L = joint(m, q * .3, .66, .05, q * ws); Bx(L, 0, -.32, 0, .4, .7, .44, '#443329'); Bx(L, 0, -.6, -.06, .5, .16, .6, '#3a2b22'); } Bx(m, 0, 1.06, .04, 1.1, .86, .8, '#4e3b2f'); Bx(m, 0, 1.5, .14, 1.24, .4, .9, '#36634a'); Bx(m, -.3, 1.8, .24, .5, .36, .5, '#2d5641'); Bx(m, .34, 1.76, .1, .44, .3, .44, '#36634a'); Bx(m, .1, 2.0, .24, .12, .6, .12, '#443329'); Bx(m, .1, 2.3, .24, .5, .24, .5, '#264a39'); Bx(m, 0, 1, -.4, .5, .4, .06, '#5a783a');
    const H = joint(m, 0, 1.3, -.46, Math.sin(e.age) * .05); Bx(H, 0, 0, -.1, .5, .46, .36, '#584436'); Bx(H, 0, -.2, -.24, .4, .14, .16, '#3a2b22'); Bx(H, -.12, .06, -.3, .1, .08, .03, '#ffb04a', 2); Bx(H, .12, .06, -.3, .1, .08, .03, '#ffb04a', 2); Bx(H, -.28, .3, -.05, .08, .4, .08, '#7b5836'); Bx(H, .28, .3, -.05, .08, .4, .08, '#7b5836');
    for (const q of [-1, 1]) { const A = joint(m, q * .72, 1.36, 0, at || q * -ws * .6, 0, q * .12); Bx(A, 0, -.4, 0, .36, .86, .38, '#4e3b2f'); Bx(A, 0, -.98, -.04, .5, .46, .52, '#687077'); Bx(A, q * .04, -.2, 0, .46, .3, .46, '#36634a'); } return;
  }
  if (t === 'priest') {
    m = mat(e.x, e.y + .25 + Math.sin(e.age * 1.5) * .12, e.z, e.yaw, 1.45); if (e.dead) m = M4.mul(m, M4.sc(1, Math.max(.05, 1 - e.deadT / 2.6), 1)); const at = e.atk > 0 ? -2.7 * Math.min(1, e.atk * 1.4) : -.5;
    Bx(m, 0, .34, 0, .74, .5, .6, '#c7dbe6'); Bx(m, 0, .74, 0, .6, .44, .46, '#a9c6d6'); Bx(m, 0, 1.1, 0, .52, .4, .34, '#c7dbe6'); Bx(m, 0, .7, -.24, .14, 1.1, .04, '#4b7f9a'); for (let k = -3; k < 4; k++) Bx(m, k * .1, .04 - (k & 1) * .06, -.26, .07, .22, .06, '#dff3fb');
    const H = joint(m, 0, 1.32, 0, .1); Bx(H, 0, .2, 0, .36, .4, .36, '#e5dabf'); Bx(H, 0, .2, .16, .5, .62, .12, '#a9c6d6'); Bx(H, -.09, .22, -.19, .08, .05, .02, '#6fd0ff', 2.4); Bx(H, .09, .22, -.19, .08, .05, .02, '#6fd0ff', 2.4); for (let k = 0; k < 7; k++) { const a = (k - 3) * .36, K = joint(H, Math.sin(a) * .2, .42, .04, 0, 0, -a * .8); Bx(K, 0, .16, 0, .05, .36 - Math.abs(k - 3) * .05, .05, '#9fdcf5', .5); }
    for (const q of [-1, 1]) { const A = joint(m, q * .34, 1.22, 0, at, 0, q * .3); Bx(A, 0, -.3, 0, .24, .64, .26, '#a9c6d6'); Bx(A, 0, -.66, 0, .12, .16, .14, '#e5dabf'); Bx(A, 0, -.84, 0, .14, .14, .14, '#8fdcff', e.atk > 0 ? 2.5 : .8); }
  }
}
function drawWorldStuff() {
  for (const e of mobs) if (Math.hypot(e.x - P.x, e.z - P.z) < 110) drawMob(e);
  for (const d of drops) { const [s, b] = lightAt(d.x, d.y + .3, d.z); drawItem(mat(d.x, d.y + .28 + Math.sin(d.age * 2.5) * .06, d.z, d.age * 1.6), d.key, .42, s, b); }
  for (const p of parts) { const s = p.s * Math.min(1, p.life / p.max * 2), q = rgb(p.c); const m = M4.sc(s, s, s); m[12] = p.x; m[13] = p.y; m[14] = p.z; cube(m, q[0], q[1], q[2], p.em, .9, .3); }
  for (const s of shots) {
    if (s.kind === 'arrow') { const l = Math.hypot(s.vx, s.vy, s.vz) || 1, m = M4.mul(M4.mul(M4.tr(s.x, s.y, s.z), M4.ry(Math.atan2(-s.vx, -s.vz))), M4.rx(Math.asin(s.vy / l))); box(m, 0, 0, .3, .04, .04, .7, '#7b5836'); box(m, 0, 0, -.08, .08, .08, .12, s.fire ? '#ffb04a' : '#aeb8bf', s.fire ? 1 : 0); box(m, 0, 0, .6, .14, .14, .12, '#d9e3e6'); }
    else { const c = { flare: ['#ffcf73', '#ff7a1c', .3], frost: ['#dff3fb', '#6fc4ea', .24], rock: ['#737b81', '#5d646c', .75], ash: ['#e6c8f5', '#8a5aa8', .34] }[s.kind]; const m = M4.mul(M4.mul(M4.tr(s.x, s.y, s.z), M4.ry(G.t * 9)), M4.rx(G.t * 7)); box(m, 0, 0, 0, c[2], c[2], c[2], c[0], s.kind === 'rock' ? 0 : 2.4); const n = M4.mul(m, M4.rz(.8)); box(n, 0, 0, 0, c[2] * 1.35, c[2] * .7, c[2] * 1.35, c[1], s.kind === 'rock' ? 0 : 1.2); }
  }
  for (const w of waves) if (!(w.delay > 0)) { const n = Math.min(64, 18 + w.r * 4 | 0); for (let i = 0; i < n; i++) { const a = i / n * TAU, h = .5 + .25 * Math.sin(i * 2.4 + G.t * 10); box(mat(w.x + Math.cos(a) * w.r, w.y + h * .4, w.z + Math.sin(a) * w.r, -a), 0, 0, 0, .35, h, w.r * TAU / n * .7, w.c, .75 * (1 - w.r / w.max * .6)); } }
  for (const s of spikes) { if (s.t < 0) continue; if (s.t < .8) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + G.t * 2; box(mat(s.x + Math.cos(a) * 1.3, s.y + .06, s.z + Math.sin(a) * 1.3, -a), 0, 0, 0, .1, .05, .5, '#8fdcff', 1 + s.t); } } else { const h = Math.min(1, (s.t - .8) * 9) * (s.t > 1.3 ? (1.6 - s.t) / .3 : 1); for (const [a, b, k] of [[0, 0, 2.4], [.5, .3, 1.5], [-.5, .2, 1.7], [.1, -.55, 1.3]]) box(mat(s.x + a, s.y + k * h / 2, s.z + b, a * 4), 0, 0, 0, .34, k * h, .34, '#bde4f2', .25); } }
  for (const r of rings) for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + G.t * .3; box(mat(r.x + Math.cos(a) * r.r, r.y + .12 + Math.sin(G.t * 6 + i) * .06, r.z + Math.sin(a) * r.r, -a), 0, 0, 0, .12, .2, .4, '#ffab3d', 1.4); }
}
