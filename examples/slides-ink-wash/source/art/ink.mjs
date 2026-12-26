/* A small ink painter. A Sheet holds how much ink lies on each point of the paper, black and vermilion apart, at twice
   the picture's size. Strokes, washes and mountains add to it; `save` turns the ink into colour, on the deck's rice
   paper or on nothing. Everything comes from fixed seeds, so a picture is the same each time it is drawn. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Value noise on a fixed lattice, 0..1.
const N = 256, P = new Uint8Array(N * 2), V = new Float32Array(N);
{ const r = rng(20261); for (let i = 0; i < N; i++) { P[i] = i; V[i] = r(); }
  for (let i = N - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [P[i], P[j]] = [P[j], P[i]]; }
  for (let i = 0; i < N; i++) P[i + N] = P[i]; }
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = P[xi & 255], b = P[(xi + 1) & 255], j = yi & 255, k = (yi + 1) & 255;
  const p = V[P[a + j]], q = V[P[b + j]], r = V[P[a + k]], s = V[P[b + k]];
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
export const fbm = (x, y, o = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); t += a; a *= 0.5; const nx = 1.6 * x + 1.2 * y + 7.3; y = -1.2 * x + 1.6 * y + 3.1; x = nx; } return s / t; };
let dx = 0, dy = 0; // the slope of the last noised()
function noised(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const du = 30 * fx * fx * (fx * (fx - 2) + 1), dv = 30 * fy * fy * (fy * (fy - 2) + 1);
  const a = P[xi & 255], b = P[(xi + 1) & 255], j = yi & 255, k = (yi + 1) & 255;
  const p = V[P[a + j]], q = V[P[b + j]], r = V[P[a + k]], s = V[P[b + k]], m = p - q - r + s;
  dx = du * (q - p + m * v); dy = dv * (r - p + m * u);
  return p + (q - p) * u + (r - p) * v + m * u * v;
}
/** Eroded hills, about 0..1: steep where they are high, smooth in the valleys. */
export function hills(x, y, octaves = 8) {
  let h = 0, b = 1, gx = 0, gy = 0;
  for (let i = 0; i < octaves; i++) {
    const n = noised(x, y); gx += dx; gy += dy;
    h += (b * n) / (1 + gx * gx + gy * gy);
    b *= 0.5; const nx = 1.6 * x - 1.2 * y; y = 1.2 * x + 1.6 * y; x = nx;
  }
  return h;
}

// The rice paper: its tooth, 0..1, which ink catches on, and its fibres.
const T = 2048, tooth = new Float32Array(T * T), fibre = new Float32Array(T * T);
{ for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) tooth[y * T + x] = clamp(0.5 + 1.5 * (0.55 * noise(x * 0.62, y * 0.62) + 0.45 * noise(x * 0.27 + 40, y * 0.27) - 0.5));
  const r = rng(5);
  for (let i = 0; i < 5200; i++) {
    let x = r() * T, y = r() * T, a = r() * 6.283, bend = (r() - 0.5) * 0.03; const len = 24 + r() * r() * 190, v = (r() < 0.62 ? 1 : -1) * (0.25 + r() * 0.75);
    for (let s = 0; s < len; s += 0.7) { x += Math.cos(a) * 0.7; y += Math.sin(a) * 0.7; a += bend; fibre[((y | 0) & (T - 1)) * T + ((x | 0) & (T - 1))] = v * Math.sin((s / len) * Math.PI); }
  } }
export const toothAt = (x, y) => tooth[((y | 0) & (T - 1)) * T + ((x | 0) & (T - 1))];
const fibreAt = (x, y) => fibre[((y | 0) & (T - 1)) * T + ((x | 0) & (T - 1))];
export const PAPER = [244, 235, 218];
function paperAt(x, y, out) {
  const cloud = fbm(x / 420, y / 420, 3) - 0.5, k = cloud * 5 + (toothAt(x, y) - 0.5) * 2.6 + fibreAt(x, y) * 4.2;
  out[0] = PAPER[0] + k; out[1] = PAPER[1] + k; out[2] = PAPER[2] + k;
}

/** A path through points [x, y, width], evenly stepped. */
function trace(pts, step) {
  const dense = [], at = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(6, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 6));
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; dense.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
  }
  dense.push([...pts.at(-1)]);
  const out = []; let left = 0, s = 0;
  for (let i = 0; i < dense.length - 1; i++) {
    const [x0, y0, w0] = dense[i], [x1, y1, w1] = dense[i + 1], len = Math.hypot(x1 - x0, y1 - y0); if (!len) continue;
    for (; left < len; left += step) { const t = left / len; out.push({ x: mix(x0, x1, t), y: mix(y0, y1, t), w: Math.max(0, mix(w0, w1, t)), s: s + left, nx: -(y1 - y0) / len, ny: (x1 - x0) / len }); }
    left -= len; s += len;
  }
  // Soften the normals: a brush turns, it doesn't snap.
  const soft = Math.max(1, Math.round(6 / step));
  for (let k = 0; k < 2; k++) { let ax = 0, ay = 0; const nx = out.map((p) => p.nx), ny = out.map((p) => p.ny), n = out.length;
    for (let i = -soft; i < n; i++) { if (i + soft < n) { ax += nx[i + soft]; ay += ny[i + soft]; } if (i - soft - 1 >= 0) { ax -= nx[i - soft - 1]; ay -= ny[i - soft - 1]; } if (i >= 0) { const l = Math.hypot(ax, ay) || 1; out[i].nx = ax / l; out[i].ny = ay / l; } } }
  return { points: out, length: s };
}
/** A soft blur: two running means each way. */
export function blur(a, W, H, r) {
  let from = a, to = new Float32Array(a.length);
  for (let pass = 0; pass < 4; pass++) { const down = pass % 2, n = down ? H : W, m = down ? W : H, step = down ? W : 1, jump = down ? 1 : W;
    for (let j = 0; j < m; j++) { let sum = 0; const o = j * jump; for (let i = -r; i < n; i++) { if (i + r < n) sum += from[o + (i + r) * step]; if (i - r - 1 >= 0) sum -= from[o + (i - r - 1) * step]; if (i >= 0) to[o + i * step] = sum / (2 * r + 1); } }
    from = to; to = new Float32Array(a.length); }
  return from;
}
const over = (v, t) => (typeof v === 'function' ? v(t) : Array.isArray(v) ? mix(v[0], v[1], t) : v);

export class Sheet {
  /** `ox`, `oy`: where the picture lies on the slide, so that its grain is the paper's. */
  constructor(w, h, { ox = 0, oy = 0, ss = 2 } = {}) {
    Object.assign(this, { w, h, ox, oy, ss, W: w * ss, H: h * ss });
    this.black = new Float32Array(this.W * this.H); this.red = new Float32Array(this.W * this.H); this.tmp = new Float32Array(this.W * this.H);
  }
  tooth(X, Y) { return toothAt(X / this.ss + this.ox, Y / this.ss + this.oy); }

  /** One pull of a brush along [x, y, width] points. ink: how dark; dry: 0 soaked … 1 almost empty; both may be [start, end]
      or a function of 0..1. head/tail: round, flat, dry or point. pool: ink left where the brush stops. */
  stroke(pts, { ink = 1.6, dry = 0.2, head = 'round', tail = 'round', wet = 0.35, pool = 0.25, red = false, seed = 1, ragged = 1, hollow = 0, hair = 1 } = {}) {
    const { ss, W, H, tmp } = this, { points, length } = trace(pts, 0.62 / ss), so = seed * 17.37;
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (const p of points) {
      const hw = p.w / 2; if (hw < 0.12) continue;
      const t = p.s / length, D = over(ink, t), dr = over(dry, t), n = Math.max(1, Math.ceil((hw * 2.2 * ss) / 0.62)), thin = clamp(hw / 5);
      const sway = Math.min(0.16, 5 / hw) * ragged, wob = (fbm(p.s / 60 + so, 3.3, 3) - 0.5) * 1.5 * sway, wob2 = (fbm(p.s / 60 + so, 9.7, 3) - 0.5) * 1.5 * sway, wide = 1 + sway * 0.8;
      for (let i = 0; i <= n; i++) {
        const u = ((i / n) * 2 - 1) * wide, au = Math.abs(u), across = u * hw;
        const lim = 1 + (u < 0 ? wob : wob2) - ((1.5 + 5 * dr) / (hw + 6)) * ragged * noise(p.s / (4 + 5 * dr) + so, u < 0 ? 1.5 : 7.5) * thin;
        if (au > lim) continue;
        // Bristles: fine hairs in loose clumps, each with its own ink, drifting slowly along the stroke.
        const fine = noise(across * 0.85 * hair + so, p.s / 210 + so), clump = noise(across * 0.19 * hair + so * 1.7, p.s / 420 + 5);
        const own = 0.56 * fine + 0.44 * clump;
        // Ends.
        const round = (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)))) * hw + (0.5 + 0.5 * u) * hw * 0.42 + noise(across / 5 + so, 2.2) * hw * 0.1;
        const from = head === 'round' ? round * 0.95 : head === 'flat' ? (own * 0.5 + 0.12 * au) * hw * 0.5 : head === 'dry' ? own * hw * 1.8 : 0;
        const to = tail === 'round' ? round * 0.95 : tail === 'flat' ? (own * 0.6) * hw * 0.5 : tail === 'dry' ? Math.pow(own * 1.25, 2.2) * hw * 5.5 : 0;
        const a = p.s - from, b = length - p.s - to; if (a < 0 || b < 0) continue;
        const X = Math.round((p.x + p.nx * across) * ss), Y = Math.round((p.y + p.ny * across) * ss); if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const grain = this.tooth(X, Y), lack = dr * 1.12 + 0.2 * au ** 5 * dr;
        const cover = dr <= 0.02 ? 1 : smooth(lack - 0.17, lack + 0.13, 0.7 * own + 0.42 * grain - 0.02);
        if (cover <= 0.004) continue;
        const rim = Math.min((lim - au) * hw, a, b), edge = wet * (1 - dr) * Math.exp(-Math.max(0, rim) / 2.2);
        const stop = pool * (Math.exp(-((a / (hw + 2)) ** 2)) + Math.exp(-((b / (hw + 2)) ** 2)));
        const body = (0.42 + 0.95 * own * own + 0.55 * noise(p.s / 160 + so, across / 60 + so)) * (hollow ? mix(1, 0.3 + 1.05 * Math.abs(u + 0.15) ** 1.6, hollow) : 1);
        const d = D * cover * (body + edge + stop - 0.2 * (grain - 0.5)), at = Y * W + X;
        if (d > tmp[at]) tmp[at] = d;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
    }
    const to = red ? this.red : this.black;
    for (let y = y0; y <= y1; y++) for (let x = x0, at = y * W + x0; x <= x1; x++, at++) { to[at] += tmp[at]; tmp[at] = 0; }
    return this;
  }

  /** A pool of thinned ink. `f(x, y)` says how far inside its edge a point is, in px. */
  wash(f, { ink = 0.4, soft = 1.2, edge = 0.5, edgeW = 3, grain = 0.22, cloud = 0.5, cloudSize = 120, wobble = 5, wobbleSize = 46, red = false, seed = 1, box, clip } = {}) {
    const { ss, W, H } = this, to = red ? this.red : this.black, so = seed * 31.7, [bx, by, bw, bh] = box ?? [0, 0, this.w, this.h];
    for (let Y = Math.max(0, by * ss | 0); Y < Math.min(H, (by + bh) * ss); Y++) for (let X = Math.max(0, bx * ss | 0); X < Math.min(W, (bx + bw) * ss); X++) {
      const x = X / ss, y = Y / ss; let d = f(x, y); if (d < -wobble * 2 - soft * 3) continue;
      d += (fbm(x / wobbleSize + so, y / wobbleSize, 4) - 0.5) * 2.6 * wobble + (noise(x / 2.6 + so, y / 2.6) - 0.5) * Math.min(1.6, wobble);
      const m = smooth(-soft, soft, d) * (clip ? smooth(-1, 1.5, clip(x, y)) : 1); if (m <= 0) continue;
      const c = fbm(x / cloudSize + so, y / cloudSize + so, 4) - 0.5;
      to[Y * W + X] += ink * m * Math.max(0.05, 1 + edge * Math.exp(-Math.max(0, d) / edgeW) + cloud * 2.2 * c - grain * 2 * (this.tooth(X, Y) - 0.5));
    }
    return this;
  }

  /** Mountains: the ground is `height(x, z)`, seen from `eye` high, `f` px of picture to one unit at distance 1. */
  land({ height, eye = 1.4, horizon, f, cx = this.w / 2, near = 3, far = 60, light = [-0.62, 0.5, -0.6], mist = () => 1, tone = () => 1, strokes = 1, line = 1, pale = 1, veil = 0.3, seed = 1, water = -1e9 }) {
    const W = this.w, H = this.h, n = W * H, depth = new Float32Array(n), wx = new Float32Array(n), wz = new Float32Array(n);
    const ratio = 1 + 1.9 / Math.max(900, f);
    for (let px = 0; px < W; px++) {
      let top = H, psy = H + 1, pz = near;
      for (let z = near; z < far; z *= ratio) {
        const x = ((px - cx) * z) / f, h = height(x, z), sy = horizon - (f * (Math.max(h, water) - eye)) / z;
        if (sy < top) { const from = Math.max(0, Math.ceil(sy));
          for (let y = top - 1; y >= from; y--) { const t = psy > sy && psy - sy > 0 ? clamp((psy - y) / (psy - sy)) : 1, zz = z - pz < z * 0.02 ? mix(pz, z, t) : z, i = y * W + px; if (h > water) { depth[i] = zz; wx[i] = ((px - cx) * zz) / f; wz[i] = zz; } else depth[i] = -z; }
          top = Math.min(top, from); }
        psy = sy; pz = z; if (top <= 0) break;
      }
    }
    // Light and the way down, per point.
    const shade = new Float32Array(n), hgt = new Float32Array(n), vx = new Float32Array(n), vy = new Float32Array(n), l = Math.hypot(...light);
    for (let i = 0; i < n; i++) { const z = depth[i]; if (z <= 0) continue;
      const e = 0.0016 * z + 0.002, x = wx[i], h = height(x, z), hx = (height(x + e, z) - h) / e, hz = (height(x, z + e) - h) / e, m = Math.hypot(hx, 1, hz);
      hgt[i] = h; shade[i] = clamp((-hx * light[0] + light[1] - hz * light[2]) / (m * l), 0, 1);
      const g = Math.hypot(hx, hz) + 1e-4, sx = -hx / g, sz = -hz / g, drop = -g; // one step downhill
      const X0 = (f * x) / z, Y0 = (-f * (h - eye)) / z, z1 = z + sz * 0.01 * z, X1 = (f * (x + sx * 0.01 * z)) / z1, Y1 = (-f * (h + drop * 0.01 * z - eye)) / z1, q = Math.hypot(X1 - X0, Y1 - Y0) || 1;
      vx[i] = (X1 - X0) / q; vy[i] = (Y1 - Y0) / q;
    }
    // Brush hairs that run downhill: noise smeared along the slope.
    const r = rng(seed * 991 + 7), white = new Float32Array(n); for (let i = 0; i < n; i++) white[i] = r();
    const hairs = (reach, size) => { const out = new Float32Array(n), src = new Float32Array(n);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) src[y * W + x] = size > 1 ? noise(x / size + seed * 9, y / size) : white[y * W + x];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (depth[i] <= 0) continue; let s = src[i], c = 1;
        for (const dir of [1, -1]) { let X = x, Y = y, j = i; for (let k = 0; k < reach; k++) { X += vx[j] * dir * 1.4; Y += vy[j] * dir * 1.4; if (X < 0 || Y < 0 || X >= W - 1 || Y >= H - 1) break; const m = (Y | 0) * W + (X | 0); if (depth[m] <= 0 || Math.abs(depth[m] - depth[i]) > 0.1 * depth[i]) break; j = m; s += src[m]; c++; } }
        out[i] = 0.5 + (s / c - 0.5) * Math.sqrt(c) * 0.62; }
      return out; };
    const thin = hairs(13, 1), broad = hairs(16, 3.4), ss = this.ss, W2 = this.W, ink = new Float32Array(n);
    // The first, thinned wash: the shadows, let run into each other.
    const have = Float32Array.from(depth, (z) => (z > 0 ? 1 : 0)), run = blur(Float32Array.from(shade, (v, i) => have[i] * clamp(1.1 - v * 1.3)), W, H, 7), part = blur(have, W, H, 7);
    // How far each point lies below the crest over it: the wash starts there and thins out downwards.
    const below = new Float32Array(n); for (let i = 0; i < n; i++) { if (depth[i] <= 0) continue; const up = i < W ? 0 : depth[i - W], gap = up <= 0 ? 1 : clamp((up - depth[i]) / (0.3 * depth[i])); below[i] = i < W ? 400 : mix(up > 0 ? below[i - W] + 1 : 0, 0, smooth(0.1, 0.6, gap)); }
    const fallen = blur(Float32Array.from(below, (d, i) => have[i] * Math.exp(-d / (f * 0.075))), W, H, 3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, z = depth[i]; if (z <= 0) continue;
      const t = tone(z, x, y), m = mist(hgt[i], z, wx[i], x, y), dark = clamp(1.12 - shade[i] * 1.35), g = this.tooth(x * ss, y * ss);
      const wash = pale * (0.09 + 0.62 * smooth(0.05, 1, run[i] / (part[i] + 1e-4)) * (0.6 + 0.8 * fbm(x / 90 + seed, y / 90, 3))) + veil * fallen[i] * (0.5 + 1.0 * fbm(x / 70 + seed, y / 70, 3)), mid = smooth(0.5, 0.86, dark * 0.95 + (broad[i] - 0.5) * 0.75 * strokes + (g - 0.5) * 0.16), deep = smooth(0.66, 0.96, dark * 0.98 + (thin[i] - 0.5) * 0.62 * strokes + (broad[i] - 0.5) * 0.3 + (g - 0.5) * 0.2);
      ink[i] = t * m * smooth(0, 0.3, hgt[i] - Math.max(water, 0)) * (wash * (0.8 + 0.4 * (1 - g)) + 0.5 * mid + 1.05 * deep);
    }
    // What lies behind these mountains is hidden by them, and pales in their mist.
    for (let Y = 0; Y < this.H; Y++) for (let X = 0; X < W2; X++) { const i = ((Y / ss) | 0) * W + ((X / ss) | 0); if (depth[i] <= 0) continue; const keep = 1 - 0.985 * smooth(0, 0.3, hgt[i] - Math.max(water, 0)); this.black[Y * W2 + X] *= keep; this.red[Y * W2 + X] *= keep; }
    // The brush goes once more along every crest.
    const crest = new Float32Array(n);
    for (let y = 2; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, z = depth[i]; if (z <= 0) continue; const up = depth[i - W], gap = up === 0 ? 1 : up < 0 ? 0 : clamp((up - z) / (0.3 * z));
      if (gap <= 0.1) continue; const thick = (0.7 + 5.2 * noise(x / 46 + z, z * 1.7 + seed) ** 2) * (0.5 + 0.5 * clamp(9 / z)), k = gap * line * tone(z, x, y) * mist(hgt[i], z, wx[i], x, y) * smooth(0.18, 0.62, noise(x / 74 + z * 3, 4.4 + seed) + 0.12 * this.tooth(x * ss, y * ss));
      for (let q = 0; q < 9; q++) { const j = i + q * W; if (j >= n || depth[j] <= 0) break; crest[j] = Math.max(crest[j], k * (1 - smooth(thick - 1, thick + 1.4, q))); } }
    for (let Y = 0; Y < this.H; Y++) for (let X = 0; X < W2; X++) { const x = Math.min(W - 2, X / ss), y = Math.min(H - 2, Y / ss), xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = yi * W + xi;
      const s = (a) => mix(mix(a[i], a[i + 1], fx), mix(a[i + W], a[i + W + 1], fx), fy); this.black[Y * W2 + X] += s(ink) + 1.15 * s(crest); }
    this.view = { depth, W, H, project: (x, y, z) => [cx + (f * x) / z, horizon - (f * (y - eye)) / z], seen: (x, y, z) => { const X = Math.round(cx + (f * x) / z), Y = Math.round(horizon - (f * (y - eye)) / z); if (X < 0 || Y < 0 || X >= W || Y >= H) return false; const d = Math.abs(depth[Y * W + X]); return d === 0 || d > z * 0.985; }, f };
    return this;
  }

  /** Ink to colour. `paper`: on the deck's paper, else transparent. */
  pixels(paper) {
    const { w, h, ss } = this, out = Buffer.alloc(w * h * 4), on = [0, 0, 0], n = ss * ss;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let k = 0, r = 0, a = 0;
      for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const at = (y * ss + j) * this.W + x * ss + i, K = this.black[at], R = this.red[at]; k += K; r += R; a += 1 - Math.exp(-K - R); }
      k /= n; r /= n; a /= n;
      const deep = clamp(k / 1.6), kr = mix(82, 24, deep), kg = mix(78, 22, deep), kb = mix(74, 21, deep), full = clamp(r / 1.5), rr = mix(233, 196, full), rg = mix(92, 48, full), rb = mix(62, 28, full), q = k + r > 0 ? (k * 1.6) / (k * 1.6 + r) : 1;
      const c = [mix(rr, kr, q), mix(rg, kg, q), mix(rb, kb, q)], i = (y * w + x) * 4;
      if (paper) { paperAt(x + this.ox, y + this.oy, on); for (let j = 0; j < 3; j++) out[i + j] = clamp(on[j] * (1 - a) + c[j] * a, 0, 255); out[i + 3] = 255; }
      else { for (let j = 0; j < 3; j++) out[i + j] = c[j]; out[i + 3] = a < 0.006 ? 0 : clamp(a * 255, 0, 255); }
    }
    return out;
  }
  save(file, { paper = false, quality = 84 } = {}) {
    const raw = this.pixels(paper), dir = mkdtempSync(join(tmpdir(), 'oa-ink-')), made = join(dir, 'a.png');
    writeFileSync(made, png(this.w, this.h, raw));
    if (file.endsWith('.png')) writeFileSync(file, png(this.w, this.h, raw));
    else { const r = spawnSync('cwebp', ['-quiet', '-q', String(quality), '-alpha_q', '70', '-sharp_yuv', '-m', '6', made, '-o', file], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`cwebp: ${r.error?.message ?? r.stderr}`); }
    rmSync(dir, { recursive: true, force: true });
  }
}

const CRC = Int32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? -306674912 ^ (n >>> 1) : n >>> 1; return n; });
const crc = (b) => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function png(w, h, rgba) {
  const rows = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) rgba.copy(rows, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const part = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(b.length + 8); out.writeUInt32BE(data.length, 0); b.copy(out, 4); out.writeUInt32BE(crc(b), b.length + 4); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(rows, { level: 4 })), part('IEND', Buffer.alloc(0))]);
}
