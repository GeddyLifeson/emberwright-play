const PADKEYS = {
  use: ['E', 'X', '□'], cast: ['Q', 'Y', '△'], swap: ['R', 'RS', 'R3'], skills: ['K', 'D-pad right', 'D-pad right'], pack: ['Tab', 'View', 'Create'], jump: ['Space', 'A', '✕'], sneak: ['C', 'B', '○'],
  pick: ['', 'A', '✕'], half: ['', 'X', '□'], quick: ['', 'Y', '△'], back: ['Esc', 'B', '○'], tabs: ['', 'LB / RB', 'L1 / R1'], item: ['1 to 9', 'LB / RB', 'L1 / R1'], hit: ['Left mouse', 'RT', 'R2'], place: ['Right mouse', 'LT', 'L2'], sprint: ['Shift', 'LS', 'L3'], pause: ['Esc', 'Menu', 'Options']
};
const PAD = { on: false, ps: false, f: 0, s: 0, sprint: false, id: null, gp: null, was: [], seen: {}, cur: null, sig: '', ctx: '', at: 0, dir: '', rep: 0 };
const keyName = k => PADKEYS[k][PAD.on ? PAD.ps ? 2 : 1 : 0];
const padBtn = k => `<kbd class="px">${PADKEYS[k][1]}</kbd><kbd class="ps">${PADKEYS[k][2]}</kbd>`, keyBtn = k => `<kbd class="kk">${PADKEYS[k][0]}</kbd>${padBtn(k)}`;
const padHelp = () => `<dl class="pp">${[['Left stick', 'Move'], ['Right stick', 'Look'], ['hit', 'Attack, dig, draw a bow (hold)'], ['place', 'Place a block, eat, equip, or guard'], ['jump', 'Jump, swim up'], ['use', 'Talk, open, use'], ['cast', 'Use kindling'], ['swap', 'Change kindling'], ['sneak', 'Sneak'], ['sprint', 'Sprint'], ['item', 'Choose item'], ['pack', 'Pack and crafting'], ['D-pad up', 'Journal'], ['D-pad left', 'Map'], ['D-pad right', 'Talents'], ['D-pad down', 'Drop one item'], ['pause', 'Pause']].map(([a, b]) => `<dt>${PADKEYS[a] ? padBtn(a) : a}</dt><dd>${b}</dd>`).join('')}</dl>`;

function setPad(on) { if (PAD.on === on) return; PAD.on = on; document.body.classList.toggle('pad', on); $('tip').hidden = true; if (on) padFocus(PAD.cur); else { padRelease(); $('cursor').hidden = true; } }
function padRelease() { PAD.f = PAD.s = 0; PAD.sprint = false; keys.Space = false; mouse.l = mouse.r = false; }
function rumble(a) {
  if (!PAD.on || !opts.vib || !PAD.gp || a < .08) return; const v = PAD.gp.vibrationActuator, h = PAD.gp.hapticActuators, p = Math.min(1, a * 1.6), ms = 80 + a * 320;
  try { const r = v && v.playEffect ? v.playEffect('dual-rumble', { duration: ms, strongMagnitude: p, weakMagnitude: p * .6 }) : h && h[0] && h[0].pulse(p, ms); if (r && r.catch) r.catch(() => { }); } catch (e) { }
}
function stick(x, y) { const m = Math.hypot(x, y), d = opts.dead; if (m <= d) return [0, 0, 0]; const k = Math.min(1, (m - d) / (1 - d)); return [x / m * k, y / m * k, k]; }

const padRoot = () => state === 'talk' ? $('dlg') : state === 'panel' ? $('panel') : state === 'title' ? $('title') : null;
const padList = () => { const r = padRoot(); return r ? [...r.querySelectorAll('button,input,.slot')].filter(e => e.offsetParent) : []; };
const padSig = e => e.tagName + JSON.stringify(e.dataset);
function padFocus(e, scroll) {
  if (PAD.cur && PAD.cur !== e) PAD.cur.classList.remove('padf'); PAD.cur = e; if (!e) return; e.classList.add('padf'); PAD.sig = padSig(e); PAD.at = padList().indexOf(e); if (scroll) e.scrollIntoView({ block: 'nearest' });
  const r = e.getBoundingClientRect(); if (PAD.on && state === 'panel') { showTip(e, r.right - 10, r.bottom - 10); if (held) cursorItem({ clientX: r.left + r.width / 2 + 14, clientY: r.top + r.height / 2 + 14 }); }
}
function padSync() {
  const ctx = state === 'panel' ? tab : state, L = padList(); if (!L.length) { PAD.cur = null; PAD.ctx = ctx; return; }
  const first = L.find(e => !e.closest('nav,.equip')) || L.find(e => e.className === 'on') || L[0]; if (ctx !== PAD.ctx) { PAD.ctx = ctx; return padFocus(first, true); }
  if (PAD.cur && L.includes(PAD.cur)) return; padFocus(state === 'talk' ? first : L.find(e => padSig(e) === PAD.sig) || L[Math.min(PAD.at, L.length - 1)] || first, true);
}
function padMove(dir) {
  const c = PAD.cur; if (!c) return; if (c.type === 'range' && (dir === 'left' || dir === 'right')) { dir === 'right' ? c.stepUp() : c.stepDown(); c.dispatchEvent(new Event('input', { bubbles: true })); return; }
  const a = c.getBoundingClientRect(), box_ = c.closest('.recipes'), side = dir === 'left' || dir === 'right', neg = dir === 'left' || dir === 'up', [p0, p1, q0, q1] = side ? ['left', 'right', 'top', 'bottom'] : ['top', 'bottom', 'left', 'right']; let best = null, bd = 1e9;
  for (const e of padList()) {
    if (e === c) continue; const r = e.getBoundingClientRect(), o = e.closest('.recipes'); if (o && o !== box_) { const v = o.getBoundingClientRect(); if (r.bottom < v.top + 8 || r.top > v.bottom - 8) continue; }
    const gap = neg ? a[p0] - r[p1] : r[p0] - a[p1]; if (gap < -4) continue; const off = Math.max(0, r[q0] - a[q1], a[q0] - r[q1]), mid = Math.abs(r[q0] + r[q1] - a[q0] - a[q1]) / 2, d = Math.max(0, gap) + off * 3 + mid * .2; if (d < bd) { bd = d; best = e; }
  }
  if (best) { padFocus(best, true); SFX.play('ui'); } else if (!side && state === 'panel') $('panel').scrollBy(0, neg ? -90 : 90);
}
function padPick(e, o) { const r = e.getBoundingClientRect(); clickSlot(e.dataset.s, e.dataset.s === 'eq' ? e.dataset.i : +e.dataset.i, { shiftKey: false, button: 0, clientX: r.left + r.width / 2 + 14, clientY: r.top + r.height / 2 + 14, ...o }); }
const PADTABS = ['pack', 'skills', 'journal', 'map'];
function padMenu(hit, dir, ry, dt) {
  if (dir !== PAD.dir) { PAD.dir = dir; PAD.rep = .36; if (dir) padMove(dir); } else if (dir && (PAD.rep -= dt) <= 0) { PAD.rep = .1; padMove(dir); }
  if (ry && state === 'panel') { const b = PAD.cur && PAD.cur.closest('.recipes'); (b || $('panel')).scrollBy(0, ry * 900 * dt); }
  const c = PAD.cur, slot = c && c.classList.contains('slot'), locked = state === 'panel' && (tab === 'death' || tab === 'ending');
  if (hit(0) && c) slot ? padPick(c, {}) : c.click(); else if (hit(2) && slot) padPick(c, { button: 2 }); else if (hit(3) && slot) padPick(c, { shiftKey: true });
  else if (hit(1) && !locked) { if (state === 'talk') closeTalk(); else if (state === 'panel') backPanel(); } else if (state === 'panel' && !locked && (hit(9) || (hit(8) || hit(17)) && tab === 'pack')) backPanel();
  else if (state === 'panel' && PADTABS.includes(tab) && (hit(4) || hit(5))) { tab = PADTABS[(PADTABS.indexOf(tab) + (hit(5) ? 1 : 3)) % 4]; drawPanel(); SFX.play('ui'); }
}
function padPlay(hit, up, B, L, R, dt) {
  PAD.s = L[0]; PAD.f = -L[1]; if (L[2] < .3) PAD.sprint = false; if (hit(10)) PAD.sprint = !PAD.sprint;
  const v = R[2] * opts.psens * (1 - draw * .35) * dt; P.yaw -= R[0] * v * 3.6; P.pitch = clamp(P.pitch - R[1] * v * 2.5 * (opts.inv ? -1 : 1), -1.55, 1.55);
  if (hit(0)) { keys.Space = true; P.jumpT = .14; } if (up(0)) keys.Space = false; if (hit(7)) hitDown(); if (up(7)) mouse.l = false; if (hit(6)) useDown(); if (up(6)) mouse.r = false; if (state !== 'play') return;
  if (hit(4) || hit(5)) { P.sel = (P.sel + (hit(5) ? 1 : 8)) % 9; hotbar(); } if (hit(1)) P.sneak = !P.sneak; if (hit(3)) cast(); if (hit(11)) nextKind(); if (hit(13)) dropOne();
  if (hit(2)) interact(); else if (hit(8) || hit(17)) { craftF = 'all'; openPanel('pack'); } else if (hit(9)) openPanel('pause'); else if (hit(12)) openPanel('journal'); else if (hit(14)) openPanel('map'); else if (hit(15)) openPanel('skills');
}
function pollPad(dt) {
  let all = []; try { all = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected); } catch (e) { }
  const down = g => g.buttons.map((b, i) => i === 6 || i === 7 ? b.value > .35 : b.pressed), key = g => g.index + g.id, busy = g => down(g).some(Boolean) || g.axes.slice(0, 4).some(a => Math.abs(a) > .5);
  for (const g of all) if (!PAD.seen[key(g)]) { PAD.seen[key(g)] = 1; toast(g.mapping === 'standard' ? 'Controller connected' : 'Controller connected. The browser does not know its layout, so buttons can be wrong.'); }
  for (const k in PAD.seen) if (!all.some(g => key(g) === k)) { delete PAD.seen[k]; toast('Controller disconnected'); if (k === PAD.id) { PAD.id = PAD.gp = null; PAD.was = []; if (PAD.on) { setPad(false); if (state === 'play') openPanel('pause'); } } }
  let g = all.find(g => key(g) === PAD.id); if (!g || !busy(g)) { const o = all.find(o => o !== g && busy(o)); if (o) { g = o; PAD.id = key(g); PAD.was = []; padRelease(); } } if (!g) return; PAD.gp = g;
  if (busy(g)) { if (!PAD.on) { PAD.ps = /054c|sony|dualsense|dualshock|playstation/i.test(g.id); document.body.classList.toggle('ps', PAD.ps); setPad(true); } } if (!PAD.on) { PAD.was = down(g); return; }
  const B = down(g), was = PAD.was, hit = i => B[i] && !was[i], up = i => !B[i] && was[i], L = stick(g.axes[0] || 0, g.axes[1] || 0), R = stick(g.axes[2] || 0, g.axes[3] || 0); PAD.was = B; if (B.some((b, i) => b && !was[i])) SFX.wake();
  if (state === 'play') { PAD.ctx = ''; PAD.dir = ''; padPlay(hit, up, B, L, R, dt); }
  else if (padRoot()) { PAD.f = PAD.s = 0; padSync(); const d = B[12] ? 'up' : B[13] ? 'down' : B[14] ? 'left' : B[15] ? 'right' : L[2] > .5 ? Math.abs(L[0]) > Math.abs(L[1]) ? L[0] > 0 ? 'right' : 'left' : L[1] > 0 ? 'down' : 'up' : ''; padMenu(hit, d, R[1], dt); if (padRoot()) padSync(); }
}
for (const t of ['keydown', 'mousedown', 'wheel']) addEventListener(t, () => { setPad(false); SFX.wake(); }, true);
addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) setPad(false); }, true);
