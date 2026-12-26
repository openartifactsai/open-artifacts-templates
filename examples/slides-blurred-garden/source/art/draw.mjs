#!/usr/bin/env node
/**
 * Draws the flowers that lie over the blurred pictures: thin pen lines as .svg, and thick, dry chalk lines as .webp with a
 * transparent background, which a screenshot could not keep. Run it by hand; `deck-templates.mjs art` draws only the blurs.
 *
 *   node examples/slides-blurred-garden/source/art/draw.mjs          # all of them
 *   node examples/slides-blurred-garden/source/art/draw.mjs chalk    # only the ones whose name begins so
 *
 * The .webp files need `cwebp`. The same seeds draw the same flowers.
 */
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url)), only = process.argv.slice(2);
const PAPER = '#fffdf5', TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function dice(seed) {
  let a = Math.imul(seed, 2654435761) >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Object.assign(next, { of: (lo, hi) => lo + (hi - lo) * next() });
}
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s = 1) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j, s), hash(i + 1, j, s), a), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); };

const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
const bezier = (p, a, b, q, n = 90) => Array.from({ length: n }, (_, i) => { const t = i / n, k = 1 - t; return [0, 1].map((j) => k * k * k * p[j] + 3 * k * k * t * a[j] + 3 * k * t * t * b[j] + t * t * t * q[j]); });
/** Points an even step apart along a line, a little unsteady, as a hand draws it. */
function even(points, step, seed, shake) {
  const out = [points[0]]; let left = step;
  for (let i = 1; i < points.length; i++) {
    let [x, y] = points[i - 1]; const [bx, by] = points[i]; let l = Math.hypot(bx - x, by - y);
    while (l >= left) { x += ((bx - x) / l) * left; y += ((by - y) / l) * left; out.push([x, y]); l = Math.hypot(bx - x, by - y); left = step; }
    left -= l;
  }
  return out.map(([x, y], i) => [x + (noise(i * step / 60, 3, seed) - 0.5) * shake, y + (noise(i * step / 60, 9, seed) - 0.5) * shake]);
}

/**
 * A flower in one line. `petals` lists each petal as [length, width, tip]: length in parts of the radius, width in parts of its share of the
 * circle, tip 0 (pointed) to 1 (round), and optionally a lean. The line runs from notch to notch and ends a little past its start.
 */
function bloom({ petals, R = 400, core = 0.3, turn = 0, seed = 1, close = true, share }) {
  const rnd = dice(seed), n = petals.length, step = share ?? TAU / n, line = [];
  const notch = Array.from({ length: n + 1 }, (_, i) => polar(turn + i * step + rnd.of(-0.07, 0.07), R * core * rnd.of(0.72, 1.28)));
  if (close) notch[n] = [notch[0][0] + rnd.of(-14, 14), notch[0][1] + rnd.of(-14, 14)];
  petals.forEach(([long, wide, tip, lean = 0], i) => {
    const mid = turn + (i + 0.5) * step + lean, half = (step / 2) * wide, r = R * long, top = polar(mid, r), a = notch[i], b = notch[i + 1];
    // A round tip is left along the rim, so it has no corner; a pointed one falls straight back.
    const side = (d) => { const p = polar(mid + d * half * 1.1, r * 0.62), out = polar(mid, 1), back = 1 - smooth(0.1, 0.62, tip), wide = d * half * r * mix(0.2, 0.72, smooth(0, 0.9, tip)); return [p, [top[0] - out[1] * wide - out[0] * r * 0.24 * back, top[1] + out[0] * wide - out[1] * r * 0.24 * back]]; };
    const [p1, q1] = side(-1), [p2, q2] = side(1);
    line.push(...bezier(a, p1, q1, top), ...bezier(top, q2, p2, b));
  });
  if (close) line.push(...bezier(notch[n], [notch[n][0] * 1.2, notch[n][1] * 1.2], [notch[n][0] * 0.8, notch[n][1] * 0.9], [notch[n][0] * 0.5, notch[n][1] * 0.6], 40));
  return line;
}
/** The way a pen presses: thinner where it is quick, thick where it turns, a taper at both ends. */
const press = (u, long, seed) => mix(0.5, 1.25, noise(u / 150, 1, seed)) * smooth(-6, 40, u) * smooth(-10, 60, long - u) + 0.12;

const jobs = new Map();
function pen(name, lines, { width = 8, seed = 1, color = PAPER, pad = 14 } = {}) {
  jobs.set(`${name}.svg`, () => {
    const all = lines.map((l, i) => even(l, 9, seed + i, 7)), xs = all.flat().map((p) => p[0]), ys = all.flat().map((p) => p[1]);
    const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.ceil(Math.max(...xs) - x0 + pad), h = Math.ceil(Math.max(...ys) - y0 + pad);
    const paths = all.map((pts, k) => {
      const left = [], right = [], long = pts.length * 9;
      pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, half = (width / 2) * press(i * 9, long, seed + k + 20); const nx = (-(b[1] - a[1]) / l) * half, ny = ((b[0] - a[0]) / l) * half; left.push([p[0] + nx, p[1] + ny]); right.push([p[0] - nx, p[1] - ny]); });
      return `M${[...left, ...right.reverse()].map(([x, y]) => `${(x - x0).toFixed(1)} ${(y - y0).toFixed(1)}`).join('L')}Z`;
    });
    // Drawn as a filled outline with a hair of round stroke, so that sharp turns stay closed.
    writeFileSync(join(here, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="${paths.join('')}" fill="${color}" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/></svg>\n`);
    return `${w}×${h}`;
  });
}

function png(w, h, bytes) {
  const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4); return out; };
  const head = Buffer.alloc(13), rows = Buffer.alloc(h * (w * 4 + 1));
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  for (let y = 0; y < h; y++) bytes.copy(rows, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}
/** A thick line of chalk: ragged at its sides, and dry in places, where the tooth of the wall shows through. */
function chalk(name, lines, { width = 40, dry = 0.5, seed = 1, color = PAPER, pad = 40 } = {}) {
  jobs.set(`${name}.webp`, () => {
    const all = lines.map((l, i) => even(l, 6, seed + i, 10)), xs = all.flat().map((p) => p[0]), ys = all.flat().map((p) => p[1]);
    const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.ceil(Math.max(...xs) - x0 + pad), h = Math.ceil(Math.max(...ys) - y0 + pad), alpha = new Float32Array(w * h);
    all.forEach((pts, k) => {
      const long = pts.length * 6, near = new Float32Array(w * h).fill(1e9), where = new Float32Array(w * h), across = new Float32Array(w * h), reach = Math.ceil(width * 0.95);
      for (let i = 1; i < pts.length; i++) {
        const ax = pts[i - 1][0] - x0, ay = pts[i - 1][1] - y0, ex = pts[i][0] - x0 - ax, ey = pts[i][1] - y0 - ay, ll = ex * ex + ey * ey || 1;
        for (let y = Math.max(0, Math.floor(Math.min(ay, ay + ey) - reach)); y < Math.min(h, Math.max(ay, ay + ey) + reach); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, ax + ex) - reach)); x < Math.min(w, Math.max(ax, ax + ex) + reach); x++) {
          const t = clamp(((x - ax) * ex + (y - ay) * ey) / ll), dx = x - ax - ex * t, dy = y - ay - ey * t, d = dx * dx + dy * dy, at = y * w + x;
          if (d < near[at]) { near[at] = d; where[at] = (i - 1 + t) * 6; across[at] = Math.sign(ex * dy - ey * dx) * Math.sqrt(d); }
        }
      }
      for (let y = 0, at = 0; y < h; y++) for (let x = 0; x < w; x++, at++) {
        if (near[at] > 1e8) continue;
        const u = where[at], v = across[at], half = (width / 2) * mix(0.42, 1.2, noise(u / 210, 1, seed + k)) * smooth(-4, 46, u) * smooth(-4, 70, long - u) + 1.5;
        const ragged = (noise(x / 5, y / 5, seed + 2) - 0.5) * 7 + (noise(x / 14, y / 14, seed + 3) - 0.5) * 7, body = smooth(1.2, -1.2, Math.sqrt(near[at]) - half + ragged * clamp(half / 12));
        // How dry the chalk is here, more on one side of the line than on the other, and where the wall is rough enough to miss.
        const thirst = smooth(0.42, 0.86, noise(u / 170, 5, seed + 11)) * dry * (0.65 + 0.5 * (v / half)), tooth = 0.6 * noise(x / 5.5, y / 5.5, seed + 6) + 0.4 * noise(x / 2.2, y / 2.2, seed + 7);
        alpha[at] = Math.max(alpha[at], body * smooth(thirst * 0.98 - 0.09, thirst * 0.98 + 0.05, tooth));
      }
    });
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)), bytes = Buffer.alloc(w * h * 4);
    for (let i = 0; i < w * h; i++) { bytes[i * 4] = r; bytes[i * 4 + 1] = g; bytes[i * 4 + 2] = b; bytes[i * 4 + 3] = Math.round(alpha[i] * 255); }
    const tmp = join(tmpdir(), `oa-chalk-${process.pid}.png`);
    writeFileSync(tmp, png(w, h, bytes));
    const made = spawnSync('cwebp', ['-quiet', '-m', '6', '-q', '60', '-alpha_q', '80', '-exact', tmp, '-o', join(here, `${name}.webp`)], { encoding: 'utf8' });
    rmSync(tmp);
    if (made.status !== 0) throw new Error(`cwebp: ${made.error?.message ?? made.stderr}`);
    return `${w}×${h}`;
  });
}

// Shapes that come back, thin and thick.
const lily = { petals: [[1, 0.8, 0.02, 0.06], [0.86, 0.72, 0.05], [1.06, 0.7, 0], [0.82, 0.8, 0.05, -0.08], [0.98, 0.72, 0.02], [0.8, 0.8, 0.04], [1.02, 0.66, 0]], core: 0.34, turn: -1.9 };
const clover = { petals: [[0.95, 0.98, 1], [0.74, 0.95, 0.95, 0.1], [1.05, 1.0, 0.92], [0.82, 0.95, 1, -0.06], [1.0, 0.9, 0.7]], core: 0.26, turn: -1.2 };
const tulip = { petals: [[1.12, 0.82, 0.12], [0.98, 0.8, 0.9, 0.05], [1.18, 0.7, 0.1], [0.72, 0.95, 1], [0.86, 0.98, 1]], core: 0.3, turn: -2.6 };
const daisy = { petals: Array.from({ length: 11 }, (_, i) => [[1, 0.9, 1.05, 0.84, 1.08, 0.95, 0.88, 1.04, 0.92, 1.06, 0.9][i], 0.84, 0.9, i % 3 ? 0 : 0.05]), core: 0.36, turn: 0.2 };
const poppy = { petals: [[1, 1.05, 0.86], [0.92, 1.04, 0.95, 0.06], [1.08, 1.0, 0.82], [0.86, 1.06, 1]], core: 0.2, turn: -0.5 };
const iris = { petals: [[1.15, 0.62, 0.35], [0.78, 0.9, 1], [1.08, 0.66, 0.2], [0.7, 0.9, 1, 0.08], [1.12, 0.62, 0.3], [0.8, 0.9, 0.95]], core: 0.24, turn: -2.2 };
const loop = (x, y, r, turn, n = 1.12) => Array.from({ length: 40 }, (_, i) => { const a = turn + (i / 39) * TAU * n; return [x + Math.cos(a) * r * (1 + 0.06 * Math.sin(a * 2)), y + Math.sin(a) * r * 0.86]; });
const stamen = (a, r0, r1, bend) => { const p = polar(a, r0), q = polar(a + bend, r1); return [...bezier(p, polar(a, r1 * 0.5), polar(a + bend * 0.6, r1 * 0.8), q, 20), ...loop(q[0], q[1], 13, a, 1.05).slice(0, 34)]; };
const sprig = (tall, seed) => { const rnd = dice(seed), stem = bezier([0, 0], [tall * 0.1, -tall * 0.35], [-tall * 0.12, -tall * 0.7], [tall * 0.05, -tall], 60), out = [stem]; for (let i = 0; i < 6; i++) { const [x, y] = stem[10 + i * 8], d = i % 2 ? 1 : -1, l = tall * mix(0.3, 0.16, i / 5) * rnd.of(0.9, 1.1), a = -Math.PI / 2 + d * mix(1.05, 0.6, i / 5), tip = [x + Math.cos(a) * l, y + Math.sin(a) * l], n = [-Math.sin(a) * l * 0.34, Math.cos(a) * l * 0.34]; out.push([...bezier([x, y], [x + n[0] + Math.cos(a) * l * 0.3, y + n[1] + Math.sin(a) * l * 0.3], [tip[0] + n[0] * 0.9 - Math.cos(a) * l * 0.25, tip[1] + n[1] * 0.9 - Math.sin(a) * l * 0.25], tip), ...bezier(tip, [tip[0] - n[0] * 0.9 - Math.cos(a) * l * 0.25, tip[1] - n[1] * 0.9 - Math.sin(a) * l * 0.25], [x - n[0] + Math.cos(a) * l * 0.3, y - n[1] + Math.sin(a) * l * 0.3], [x, y])]); } return out; };

pen('line-lily', [bloom({ ...lily, seed: 2 }), ...[-0.4, 0.7, 1.9].map((a, i) => stamen(a, 16, 78 + i * 12, 0.3))], { seed: 2 });
pen('line-clover', [bloom({ ...clover, seed: 5 })], { seed: 5 });
pen('line-tulip', [bloom({ ...tulip, seed: 7 }), bezier([-20, 40], [10, -40], [60, -120], [50, -210], 90)], { seed: 7 });
pen('line-daisy', [bloom({ ...daisy, seed: 9 }), loop(6, -4, 74, 0.4, 1.18)], { seed: 9 });
pen('line-poppy', [bloom({ ...poppy, seed: 12 }), loop(0, 0, 44, 1, 1.15), ...[0.2, 1.3, 2.6, 3.7, 5].map((a) => stamen(a, 52, 108, 0.16))], { seed: 12 });
pen('line-iris', [bloom({ ...iris, seed: 14 })], { seed: 14 });
pen('line-sprig', sprig(900, 3), { seed: 16 });
chalk('chalk-clover', [bloom({ ...clover, R: 640, seed: 31 })], { seed: 31, width: 46, dry: 0.62 });
chalk('chalk-lily', [bloom({ ...lily, R: 640, seed: 33 })], { seed: 33, width: 38, dry: 0.55 });
chalk('chalk-daisy', [bloom({ ...daisy, R: 620, seed: 35 }), loop(6, -4, 118, 0.4, 1.18)], { seed: 35, width: 30, dry: 0.5 });

for (const [name, draw] of jobs) if (!only.length || only.some((o) => name.startsWith(o))) console.log(name, draw());
