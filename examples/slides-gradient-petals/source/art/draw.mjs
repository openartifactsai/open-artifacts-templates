#!/usr/bin/env node
/**
 * Draws the petals: tilted ovals that run into one another like drops, filled with a grainy gradient, on a transparent
 * background, which a screenshot could not keep. Run it by hand; `deck-templates.mjs art` draws only the pictures.
 *
 *   node examples/slides-gradient-petals/source/art/draw.mjs           # all of them
 *   node examples/slides-gradient-petals/source/art/draw.mjs drape     # only the ones whose name begins so
 *
 * It needs `cwebp`. The same seeds draw the same petals.
 */
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url)), only = process.argv.slice(2);
const CORAL = '#e4927c', ROSE = '#e6a09a', LILAC = '#dea9e2', SAND = '#ebc795', LEMON = '#f6ef58', GOLD = '#f0bd42', ORANGE = '#e69466';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j, s), hash(i + 1, j, s), a), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); };

/** About how far a point is from an oval's rim (inside is negative), and how far along the oval it lies, 0 to 1. */
const oval = ([cx, cy, rx, ry, turn]) => { const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180); return (x, y) => { const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s, a = Math.hypot(u / rx, v / ry), b = Math.hypot(u / (rx * rx), v / (ry * ry)); return [b < 1e-9 ? -Math.min(rx, ry) : (a * (a - 1)) / b, 0.5 + u / rx / 2]; }; };
const join2 = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

function png(w, h, bytes) {
  const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4); return out; };
  const head = Buffer.alloc(13), rows = Buffer.alloc(h * (w * 4 + 1));
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  for (let y = 0; y < h; y++) bytes.copy(rows, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

/**
 * One picture of w × h. `ovals`: [centre x, centre y, half length, half width, turn in degrees, and the parts of the gradient at its lower and
 * upper end]; an oval without the last two takes the gradient that runs from `from` to `to`. `melt`: how softly they run together, in px;
 * `from`, `to`: the two points the gradient runs between; `stops`: [part, colour] pairs. Drawn at `scale` of its size: grain hides the difference.
 */
function petals(name, { w, h, ovals, melt = 60, from = [0, 0], to = [w, 0], stops, grain = 0.15, seed = 1, scale = 0.8 }) {
  if (only.length && !only.some((o) => name.startsWith(o))) return;
  const W = Math.round(w * scale), H = Math.round(h * scale), bytes = Buffer.alloc(W * H * 4), shapes = ovals.map(oval), colors = stops.map(([at, color]) => [at, rgb(color)]);
  const gx = to[0] - from[0], gy = to[1] - from[1], gl = gx * gx + gy * gy;
  for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i += 4) {
    const x = (k + 0.5) / scale, y = (j + 0.5) / scale;
    let d = 1e9, sum = 0, all = 0;
    const flow = ((x - from[0]) * gx + (y - from[1]) * gy) / gl;
    shapes.forEach((s, m) => { const [far, along] = s(x, y); d = join2(d, far, melt); const near = Math.exp(-clamp(far + 40, 0, 400) / 26); all += near; sum += near * (ovals[m].length > 5 ? mix(ovals[m][5], ovals[m][6], clamp(along)) : flow); });
    const cover = clamp(0.5 - d * scale);
    // The gradient bends a little, and each grain takes its colour from a point nearby: that is what makes it look sprayed.
    const bend = (noise(x / 420, y / 420, seed) - 0.5) * 0.12, spray = (hash(k, j, seed + 5) + hash(k, j, seed + 6) - 1) * grain;
    const t = clamp(sum / all + bend + spray);
    let n = 0; while (n < colors.length - 2 && t > colors[n + 1][0]) n++;
    const [a, ca] = colors[n], [b, cb] = colors[n + 1], u = clamp((t - a) / (b - a)), e = u * u * (3 - 2 * u), dust = (hash(k, j, seed + 9) - 0.5) * 30;
    for (let c = 0; c < 3; c++) bytes[i + c] = Math.round(clamp(mix(ca[c], cb[c], e) + dust, 0, 255));
    bytes[i + 3] = Math.round(cover * 255);
  }
  const tmp = join(tmpdir(), `oa-petals-${process.pid}.png`);
  writeFileSync(tmp, png(W, H, bytes));
  const made = spawnSync('cwebp', ['-quiet', '-m', '6', '-q', '78', '-alpha_q', '100', '-exact', tmp, '-o', join(here, `${name}.webp`)], { encoding: 'utf8' });
  rmSync(tmp);
  if (made.status !== 0) throw new Error(`cwebp: ${made.error?.message ?? made.stderr}`);
  console.log(name, `${w}×${h}`);
}

const warm = [[0, CORAL], [0.3, ROSE], [0.58, LILAC], [0.8, SAND], [1, LEMON]], sun = [[0, GOLD], [0.4, LEMON], [0.7, '#f3df7c'], [1, LILAC]];

// Chains that climb out of a corner.
petals('cover', { w: 1320, h: 1080, seed: 3, melt: 46, stops: warm, ovals: [[904, 118, 340, 168, -36, 0, 0.6], [1290, 10, 340, 200, -36, 0.55, 0.7], [1080, 560, 340, 200, -40, 0.42, 1], [1400, 300, 320, 200, -44, 0.85, 1], [315, 985, 335, 165, -34, 0, 0.34], [815, 950, 335, 160, -37, 0.4, 1], [1370, 720, 90, 170, -20, 1, 1]] });
petals('corner', { w: 1000, h: 640, seed: 7, melt: 44, stops: [[0, ORANGE], [0.35, ROSE], [0.68, LILAC], [1, '#f3d3ec']], ovals: [[290, 520, 290, 160, -38, 0, 0.4], [690, 560, 290, 160, -38, 0.4, 0.85], [900, 230, 290, 165, -42, 0.45, 1], [1040, 480, 200, 150, -38, 0.8, 1]] });
petals('corner-top', { w: 1220, h: 460, seed: 11, melt: 44, stops: warm, ovals: [[310, 110, 330, 170, -38, 0, 0.36], [700, 110, 330, 165, -38, 0.32, 0.7], [1070, 110, 330, 170, -38, 0.66, 1], [1270, -40, 400, 170, -10, 0.9, 1], [660, -170, 640, 190, 0, 0.1, 0.9]] });
petals('drape', { w: 1920, h: 540, seed: 13, melt: 40, stops: [[0, LILAC], [0.3, '#e7bfc4'], [0.52, '#eccb86'], [0.8, LEMON], [1, '#f3d64e']], ovals: [[170, 190, 480, 230, -34, 0, 0.36], [840, 190, 480, 235, -34, 0.3, 0.68], [1530, 190, 480, 235, -34, 0.66, 1], [2080, 130, 420, 230, -34, 0.9, 1], [960, -130, 1500, 280, 0, 0, 1]] });
petals('side', { w: 640, h: 1080, seed: 17, melt: 44, stops: [[0, GOLD], [0.38, LEMON], [0.72, '#f1e2a4'], [1, '#eed0b8']], ovals: [[640, 40, 360, 180, -58, 0.6, 1], [470, 500, 350, 185, -62, 0.3, 0.6], [330, 1010, 330, 165, -44, 0, 0.35], [780, 660, 300, 800, 0, 0.35, 0.7], [540, 1130, 240, 130, 0, 0.15, 0.35]] });
petals('wings', { w: 980, h: 1080, seed: 19, melt: 44, from: [150, 150], to: [800, 1000], stops: [[0, GOLD], [0.34, LEMON], [0.66, '#f4e58a'], [1, LILAC]], ovals: [[330, 360, 470, 210, -64], [800, 300, 470, 215, 64], [780, 1090, 430, 240, -40], [590, 520, 220, 300, 0]] });
petals('lobes', { w: 700, h: 1080, seed: 23, melt: 44, from: [60, 40], to: [260, 1060], stops: sun, ovals: [[200, 170, 440, 200, 38], [230, 570, 440, 205, 38], [160, 960, 440, 205, 38], [-40, 500, 230, 700, 0]] });
petals('foot', { w: 1920, h: 520, seed: 29, melt: 40, stops: [[0, ORANGE], [0.26, ROSE], [0.56, LILAC], [0.82, SAND], [1, LEMON]], ovals: [[40, 230, 320, 135, -18, 0, 0.1], [420, 480, 330, 135, -15, 0.05, 0.4], [1090, 210, 370, 140, -18, 0.25, 0.7], [1000, 470, 340, 130, -15, 0.4, 0.62], [1560, 480, 340, 135, -15, 0.68, 1]] });
petals('bridge', { w: 1920, h: 1080, seed: 53, melt: 40, stops: warm, scale: 0.7, ovals: [[90, 990, 330, 200, -56, 0, 0.12], [480, 830, 330, 175, -56, 0.06, 0.3], [850, 690, 330, 175, -56, 0.24, 0.52], [1220, 540, 330, 175, -56, 0.46, 0.72], [1590, 380, 330, 175, -56, 0.66, 0.92], [1950, 210, 330, 175, -56, 0.9, 1]] });
petals('pair', { w: 760, h: 1080, seed: 47, melt: 1, stops: [[0, CORAL], [0.45, ROSE], [1, LILAC]], ovals: [[430, 220, 440, 265, -52, 0, 0.6], [700, 870, 480, 295, -52, 0.5, 1]] });
// One at a time, to lay where they are wanted.
petals('oval-coral', { w: 620, h: 620, seed: 31, melt: 1, stops: [[0, CORAL], [0.5, ROSE], [1, LILAC]], ovals: [[310, 310, 330, 200, -48, 0, 1]] });
petals('oval-orange', { w: 460, h: 460, seed: 37, melt: 1, stops: [[0, '#df8a5e'], [1, '#f0b592']], ovals: [[230, 230, 236, 150, -46, 0, 1]] });
petals('oval-lemon', { w: 620, h: 620, seed: 41, melt: 1, stops: [[0, GOLD], [0.55, LEMON], [1, '#f7f2a0']], ovals: [[310, 310, 330, 200, -48, 0, 1]] });
petals('oval-lilac', { w: 900, h: 900, seed: 43, melt: 1, stops: [[0, ROSE], [0.45, LILAC], [1, '#eed3f0']], ovals: [[450, 450, 480, 290, -48, 0, 1]] });
