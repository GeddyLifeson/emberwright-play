'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function hash2(x, z, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PERM = new Uint8Array(512);
{
  const r = rng(90210), p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}
const G2 = [1, 1, -1, 1, 1, -1, -1, -1, 1.4, 0, -1.4, 0, 0, 1.4, 0, -1.4];
function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const g = (h, a, b) => { h = (h & 7) << 1; return G2[h] * a + G2[h + 1] * b; };
  const A = PERM[X] + Y, B = PERM[X + 1] + Y;
  return lerp(lerp(g(PERM[A], xf, yf), g(PERM[B], xf - 1, yf), u), lerp(g(PERM[A + 1], xf, yf - 1), g(PERM[B + 1], xf - 1, yf - 1), u), v);
}
function grad3(h, x, y, z) {
  h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
}
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  x -= xi; y -= yi; z -= zi;
  const X = xi & 255, Y = yi & 255, Z = zi & 255;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
  const A = PERM[X] + Y, AA = PERM[A] + Z, AB = PERM[A + 1] + Z, B = PERM[X + 1] + Y, BA = PERM[B] + Z, BB = PERM[B + 1] + Z;
  return lerp(
    lerp(lerp(grad3(PERM[AA], x, y, z), grad3(PERM[BA], x - 1, y, z), u), lerp(grad3(PERM[AB], x, y - 1, z), grad3(PERM[BB], x - 1, y - 1, z), u), v),
    lerp(lerp(grad3(PERM[AA + 1], x, y, z - 1), grad3(PERM[BA + 1], x - 1, y, z - 1), u), lerp(grad3(PERM[AB + 1], x, y - 1, z - 1), grad3(PERM[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
function fbm(x, y, o) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += noise2(x, y) * a; x = x * 2 + 17.3; y = y * 2 - 9.1; a *= .5; } return s; }
function ridged(x, y, o) { let s = 0, a = .55; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(noise2(x, y)) * 1.6; s += n * n * a * Math.sign(n); x = x * 2 + 31.7; y = y * 2 + 11.9; a *= .45; } return s; }

const M4 = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
  },
  ortho(w, h, n, f) { const o = new Float32Array(16); o[0] = 1 / w; o[5] = 1 / h; o[10] = -2 / (f - n); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  id() { const o = new Float32Array(16); o[0] = o[5] = o[10] = o[15] = 1; return o; },
  tr(x, y, z) { const o = M4.id(); o[12] = x; o[13] = y; o[14] = z; return o; },
  sc(x, y, z) { const o = M4.id(); o[0] = x; o[5] = y; o[10] = z; return o; },
  rx(a) { const o = M4.id(), c = Math.cos(a), s = Math.sin(a); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o; },
  ry(a) { const o = M4.id(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o; },
  rz(a) { const o = M4.id(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[1] = s; o[4] = -s; o[5] = c; return o; },
  view(x, y, z, yaw, pitch, roll = 0) { return M4.mul(M4.mul(M4.mul(M4.rz(-roll), M4.rx(-pitch)), M4.ry(-yaw)), M4.tr(-x, -y, -z)); },
  look(dir, cx, cy, cz) {
    const f = dir, l = Math.hypot(f[0], f[2]) || 1e-4, r = [-f[2] / l, 0, f[0] / l];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0,
      -(r[0] * cx + r[1] * cy + r[2] * cz), -(u[0] * cx + u[1] * cy + u[2] * cz), f[0] * cx + f[1] * cy + f[2] * cz, 1]);
  },
  inv(m) {
    const a = Array.from(m), o = Array.from(M4.id());
    for (let i = 0; i < 4; i++) {
      let p = i; for (let r = i; r < 4; r++) if (Math.abs(a[r * 4 + i]) > Math.abs(a[p * 4 + i])) p = r;
      if (p !== i) for (let c = 0; c < 4; c++) { let t = a[i * 4 + c]; a[i * 4 + c] = a[p * 4 + c]; a[p * 4 + c] = t; t = o[i * 4 + c]; o[i * 4 + c] = o[p * 4 + c]; o[p * 4 + c] = t; }
      const d = a[i * 4 + i]; for (let c = 0; c < 4; c++) { a[i * 4 + c] /= d; o[i * 4 + c] /= d; }
      for (let r = 0; r < 4; r++) if (r !== i) { const k = a[r * 4 + i]; for (let c = 0; c < 4; c++) { a[r * 4 + c] -= k * a[i * 4 + c]; o[r * 4 + c] -= k * o[i * 4 + c]; } }
    }
    return new Float32Array(o);
  }
};
