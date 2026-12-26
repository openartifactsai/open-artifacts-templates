/**
 * Cut paper, worked out pixel by pixel: shapes are polygons with the short straight facets scissors leave, filled with
 * fibre, mottling and the odd fold, lit from the top left, with a bright cut edge and a soft shadow that widens where the paper
 * lifts. No libraries and no browser: `draw.mjs` uses it to write the deck's pictures.
 */
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** A repeatable random number source. */
export function dice(seed) {
  let a = (seed * 2654435761) >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(next, { of: (lo, hi) => lo + (hi - lo) * next() });
}

const hash = (x, y, s) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y, s = 1) {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return mix(mix(hash(xi, yi, s), hash(xi + 1, yi, s), a), mix(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), a), b);
}
export const fbm = (x, y, s = 1, octaves = 4) => {
  let sum = 0, amp = 0.5, all = 0;
  for (let i = 0; i < octaves; i++) { sum += amp * noise(x, y, s + i * 17); all += amp; amp *= 0.5; x = x * 2.03 + 11.3; y = y * 2.03 + 7.7; }
  return sum / all;
};

/** One sheet of fibres, light and dark, that every piece takes its surface from. Repeats at its edges. */
const F = 1024;
const fibres = (() => {
  const field = new Float32Array(F * F), rnd = dice(77);
  for (let i = 0; i < 5200; i++) {
    let x = rnd() * F, y = rnd() * F, dir = rnd() * Math.PI * 2;
    const long = rnd.of(8, 46), weight = (rnd() < 0.55 ? -1 : 1) * rnd.of(0.25, 1), bend = rnd.of(-0.09, 0.09);
    for (let step = 0; step < long; step++) {
      const fade = Math.sin((Math.PI * (step + 0.5)) / long) * weight;
      const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
      for (const [dx, dy, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) field[((yi + dy + F) % F) * F + ((xi + dx + F) % F)] += fade * w;
      dir += bend + rnd.of(-0.06, 0.06);
      x += Math.cos(dir); y += Math.sin(dir);
    }
  }
  return field;
})();
export const fibre = (x, y) => fibres[(((y | 0) % F) + F) % F * F + ((((x | 0) % F) + F) % F)];

/** How light the paper is at a point: 0 is its plain colour. `strength` 1 is a cut-out, less is a calmer sheet. */
export function surface(x, y, seed) {
  const ox = seed * 131.7, oy = seed * 57.3;
  return 0.06 * (fbm((x + ox) / 120, (y + oy) / 120, seed) - 0.5) + 0.03 * (fbm((x + ox) / 9, (y + oy) / 11, seed + 3, 3) - 0.5)
    + 0.042 * clamp(fibre(x + ox * 3, y + oy * 5), -1.6, 1.6) + 0.05 * (hash(x | 0, y | 0, seed) - 0.5);
}

function blur(field, w, h, radius) {
  const r = Math.max(1, Math.round(radius)), tmp = new Float32Array(field.length);
  const pass = (src, dst, n, m, along, across) => {
    for (let j = 0; j < m; j++) {
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += i < 0 || i >= n ? 0 : src[j * across + i * along];
      for (let i = 0; i < n; i++) {
        dst[j * across + i * along] = sum / (2 * r + 1);
        sum += (i + r + 1 < n ? src[j * across + (i + r + 1) * along] : 0) - (i - r >= 0 ? src[j * across + (i - r) * along] : 0);
      }
    }
  };
  for (let k = 0; k < 2; k++) { pass(field, tmp, w, h, 1, w); pass(tmp, field, h, w, w, 1); }
  return field;
}

/** The distance from every pixel to the outline of a set of polygons, negative inside. `holes` are cut out. */
function distances(polys, holes, w, h) {
  const out = new Float32Array(w * h).fill(1e6);
  const run = (poly, join2) => {
    const n = poly.length;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + 0.5, py = y + 0.5;
      let best = 1e12, inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = poly[j][0], ay = poly[j][1], bx = poly[i][0], by = poly[i][1];
        const ex = bx - ax, ey = by - ay, qx = px - ax, qy = py - ay;
        const t = clamp((qx * ex + qy * ey) / (ex * ex + ey * ey || 1));
        const dx = qx - ex * t, dy = qy - ey * t, d = dx * dx + dy * dy;
        if (d < best) best = d;
        if (ay > py !== by > py && px < (ex * (py - ay)) / (by - ay) + ax) inside = !inside;
      }
      const at = y * w + x;
      out[at] = join2(out[at], (inside ? -1 : 1) * Math.sqrt(best));
    }
  };
  for (const p of polys) run(p, Math.min);
  for (const p of holes) run(p, (a, b) => Math.max(a, -b));
  return out;
}

/** An empty transparent picture, colours kept multiplied by their alpha. */
export const canvas = (w, h) => ({ w, h, px: new Float32Array(w * h * 4) });

/**
 * Lays one piece of paper on a picture. `polys` and `holes` are in pixels; `lift` 0–2 is how far it stands off what is
 * below; `fold` is [x, y, angle] of a crease; `torn` gives a torn white edge of about that many pixels; `ghost` leaves the shadow out.
 */
export function lay(pic, { polys, holes = [], color, seed = 1, lift = 1, fold, torn = 0, flat = 0, ghost = false }) {
  const { w, h, px } = pic, [r, g, b] = rgb(color), d = distances(polys, holes, w, h), mask = new Float32Array(w * h);
  const core = torn ? new Float32Array(w * h) : null;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (torn) {
      const rough = (fbm(x / 26, y / 26, seed + 5, 5) - 0.5) * 34 + (noise(x / 3.2, y / 3.2, seed + 9) - 0.5) * 4;
      mask[i] = smooth(0.9, -0.9, d[i] + rough);
      core[i] = smooth(1.2, -1.2, d[i] + rough + torn * (0.35 + 1.3 * fbm(x / 34 + 40, y / 34, seed + 21, 4)) + (noise(x / 2.4, y / 2.4, seed + 31) - 0.5) * 5);
    } else mask[i] = smooth(0.75, -0.75, d[i] + (noise(x / 2.6, y / 2.6, seed) - 0.5) * 0.5);
  }
  if (!ghost) {
    const near = blur(mask.slice(), w, h, 1.6), far = blur(mask.slice(), w, h, 7 + 3 * lift);
    const at = (field, x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : field[y * w + x]);
    const nx = 2, ny = 3, fx = Math.round(6 + 5 * lift), fy = Math.round(8 + 7 * lift);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const up = fbm(x / 150, y / 150, seed + 40, 2);
      const s = clamp(0.3 * at(near, x - nx, y - ny) + (0.08 + 0.32 * up) * (0.6 + 0.4 * lift) * at(far, x - fx, y - fy), 0, 0.62), k = 1 - s, at4 = i * 4;
      // The shadow is a cool dark brown laid over what is there.
      px[at4] = px[at4] * k + 38 * s; px[at4 + 1] = px[at4 + 1] * k + 32 * s; px[at4 + 2] = px[at4 + 2] * k + 44 * s; px[at4 + 3] = px[at4 + 3] * k + s;
    }
  }
  const [foldX, foldY, foldTurn] = fold ?? [0, 0, 0], fc = Math.cos(foldTurn), fs = Math.sin(foldTurn);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const a = mask[i];
    if (a <= 0) continue;
    // Which way the outline faces here, for the light on the cut edge.
    const gx = (d[y * w + Math.min(w - 1, x + 1)] - d[y * w + Math.max(0, x - 1)]) / 2, gy = (d[Math.min(h - 1, y + 1) * w + x] - d[Math.max(0, y - 1) * w + x]) / 2;
    const facing = -(gx * 0.6 + gy * 0.8), edge = Math.exp(-Math.max(0, -d[i]) / 1.25);
    let light = surface(x, y, seed) * (flat ? 1 - flat : 1) + 0.045 * (0.5 - (x / w + y / h) / 2);
    if (!torn) light += edge * (facing > 0 ? 0.34 : 0.2) * facing;
    if (fold) {
      const off = (x - foldX) * -fs + (y - foldY) * fc;
      light += (off > 0 ? -0.075 : 0.055) * Math.exp(-Math.abs(off) / 46) + 0.09 * Math.exp(-Math.abs(off) / 1.6);
    }
    let cr = r, cg = g, cb = b;
    if (torn) { const c = core[i], fuzz = 246 + 60 * surface(x * 1.7, y * 1.7, seed + 7) - 16 * (1 - c) * noise(x / 4, y / 4, seed); cr = mix(fuzz, r, c); cg = mix(fuzz - 2, g, c); cb = mix(fuzz - 8, b, c); }
    const lit = (v) => clamp(light >= 0 ? v + (255 - v) * light * 0.9 + v * light * 0.35 : v * (1 + light * 1.25), 0, 255), at4 = i * 4, k = 1 - a;
    px[at4] = px[at4] * k + lit(cr) * a; px[at4 + 1] = px[at4 + 1] * k + lit(cg) * a; px[at4 + 2] = px[at4 + 2] * k + lit(cb) * a; px[at4 + 3] = px[at4 + 3] * k + a;
  }
  return pic;
}

function png(w, h, bytes, channels) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13), rows = Buffer.alloc(h * (w * channels + 1));
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = channels === 4 ? 6 : 2;
  for (let y = 0; y < h; y++) bytes.copy(rows, y * (w * channels + 1) + 1, y * w * channels, (y + 1) * w * channels);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 1 })), chunk('IEND', Buffer.alloc(0))]);
}

/** Writes a picture as .webp, its transparency kept. */
export function save(pic, file, quality = 90, alpha = 90) {
  const { w, h, px } = pic, bytes = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = px[i * 4 + 3];
    for (let c = 0; c < 3; c++) bytes[i * 4 + c] = a > 0.002 ? clamp(Math.round(px[i * 4 + c] / a), 0, 255) : 0;
    bytes[i * 4 + 3] = Math.round(clamp(a) * 255);
  }
  const tmp = join(tmpdir(), `oa-paper-${process.pid}.png`);
  writeFileSync(tmp, png(w, h, bytes, 4));
  const made = spawnSync('cwebp', ['-quiet', '-m', '6', '-q', String(quality), '-alpha_q', String(alpha), tmp, '-o', file], { encoding: 'utf8' });
  rmSync(tmp);
  if (made.status !== 0) throw new Error(`cwebp: ${made.error?.message ?? made.stderr}`);
}

// Outlines. All of them return a list of [x, y]; angles are in radians.

const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/** Scissors along a smooth outline: short straight cuts of uneven length, each a little off. */
export function snip(points, rnd, cut = 46, off = 1.4) {
  const at = [0];
  for (let i = 1; i <= points.length; i++) { const a = points[i - 1], b = points[i % points.length]; at.push(at[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const all = at[points.length], out = [], start = rnd() * cut;
  let i = 1;
  for (let s = start; s < all + start - cut * 0.4; s += cut * rnd.of(0.55, 1.45)) {
    const where = s % all;
    if (where < at[i - 1]) i = 1;
    while (at[i] < where) i++;
    const p = lerp(points[i - 1], points[i % points.length], (where - at[i - 1]) / (at[i] - at[i - 1] || 1));
    out.push([p[0] + rnd.of(-off, off), p[1] + rnd.of(-off, off)]);
  }
  return out;
}
/** Scissors along straight sides: the corners stay, a long side bows a little. */
export function shear(corners, rnd, off = 2) {
  return corners.flatMap((p, i) => {
    const q = corners[(i + 1) % corners.length], long = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(long / 120);
    const at = [[p[0] + rnd.of(-off, off), p[1] + rnd.of(-off, off)]];
    for (let k = 1; k <= n; k++) { const m = lerp(p, q, (k + rnd.of(-0.25, 0.25)) / (n + 1)), nx = -(q[1] - p[1]) / long, ny = (q[0] - p[0]) / long, o = rnd.of(-off, off); at.push([m[0] + nx * o, m[1] + ny * o]); }
    return at;
  });
}
export const oval = (cx, cy, rx, ry = rx, turn = 0, n = 120) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
  return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)];
});
/** A closed smooth curve through points (Catmull-Rom). */
export const curve = (pts, closed = true, per = 16) => {
  const n = pts.length, out = [], get = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < per; k++) {
    const t = k / per, [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
};
/** A strip of paper along a line; `width` is a number or a function of 0–1. */
export function strip(line, width) {
  const w = typeof width === 'function' ? width : () => width, left = [], right = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = w(i / (line.length - 1)) / 2;
    left.push([p[0] - ((b[1] - a[1]) / l) * k, p[1] + ((b[0] - a[0]) / l) * k]);
    right.push([p[0] + ((b[1] - a[1]) / l) * k, p[1] - ((b[0] - a[0]) / l) * k]);
  });
  return [...left, ...right.reverse()];
}
export const move = (poly, dx, dy, turn = 0, size = 1) => poly.map(([x, y]) => [dx + size * (x * Math.cos(turn) - y * Math.sin(turn)), dy + size * (x * Math.sin(turn) + y * Math.cos(turn))]);
