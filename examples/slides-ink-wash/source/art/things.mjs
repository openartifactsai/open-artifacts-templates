/* What this deck paints with the brush: far ranges, a sun, birds, a boat, a bridge, pine, bamboo, fruit, stones, a seal.
   Each takes the Sheet to paint on and where to paint. */
import { clamp, fbm, mix, noise, rng, smooth } from './ink.mjs';

/** A cone with a rounded foot, for `height`. */
export const peak = (x, z, px, pz, r, h, p = 1.3) => h * clamp(1 - Math.hypot(x - px, (z - pz) * 0.8) / r) ** p;

/** A far range in one thinned wash: darkest along its crest, gone in the mist below. */
export function range(s, crest, { ink = 0.3, fade = 190, seed = 1, rough = 26, edge = 0.5, size = 120, from = 0, to = s.w, melt = 260 } = {}) {
  const line = (x) => crest(x) + (fbm(x / size + seed * 7.7, seed, 5) - 0.5) * 2 * rough + (noise(x / 9 + seed, 2.2) - 0.5) * rough * 0.16;
  const ys = Float32Array.from({ length: s.W }, (_, X) => line(X / s.ss));
  for (let Y = 0; Y < s.H; Y++) for (let X = from * s.ss; X < to * s.ss; X++) { const d = Y / s.ss - ys[X]; if (d < -2 || d > fade * 4) continue;
    const x = X / s.ss, y = Y / s.ss, cloud = fbm(x / 150 + seed * 3, y / 70, 4), low = fade * (0.55 + 0.95 * cloud), v = Math.exp(-((Math.max(0, d) / low) ** 1.5) * 1.6);
    const ends = (from > 0 ? smooth(0, 1, ((x - from) / melt) * 1.4 - 0.7 * cloud) : 1) * (to < s.w ? smooth(0, 1, ((to - x) / melt) * 1.4 - 0.7 * cloud) : 1), i = Y * s.W + X;
    s.red[i] *= 1 - 0.97 * ends * smooth(-0.8, 1.2, d); s.black[i] *= 1 - 0.75 * v * ends * smooth(-0.8, 1.2, d);
    s.black[i] += ends * ink * smooth(-0.8, 1.2, d) * v * (0.72 + 0.5 * cloud + edge * Math.exp(-Math.max(0, d) / 4) - 0.36 * (s.tooth(X, Y) - 0.5)); }
}

export function sun(s, x, y, r, { ink = 1.15, seed = 1, fade } = {}) {
  s.wash((a, b) => r - Math.hypot(a - x, b - y), { red: true, ink, edge: 0.16, edgeW: 7, cloud: 0.34, cloudSize: r * 1.1, wobble: r * 0.022, wobbleSize: r * 0.5, grain: 0.2, seed, box: [x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4] });
  if (fade) for (let Y = Math.max(0, (y - r * 1.2) * s.ss | 0); Y < Math.min(s.H, (y + r * 1.2) * s.ss); Y++) for (let X = Math.max(0, (x - r * 1.2) * s.ss | 0); X < Math.min(s.W, (x + r * 1.2) * s.ss); X++) s.red[Y * s.W + X] *= fade(X / s.ss, Y / s.ss);
}

/** Birds far off: two pulls of the brush each, the near wing heavier. */
export function birds(s, list, ink = 1.7) {
  list.forEach(([x, y, w, tilt = 0, flap = 0.5], i) => {
    const c = Math.cos(tilt), n = Math.sin(tilt), at = (u, v, k) => [x + (u * c - v * n) * w, y + (u * n + v * c) * w, k * w];
    s.stroke([at(0.02, 0.05, 0.075), at(-0.2, -0.14 - 0.1 * flap, 0.1), at(-0.52, -0.2 - 0.12 * flap, 0.045), at(-0.86, 0.02 - 0.1 * flap, 0.004)], { ink, dry: [0, 0.25], head: 'point', tail: 'point', seed: i + 3, pool: 0 });
    s.stroke([at(-0.05, 0.07, 0.07), at(0.16, -0.1 - 0.16 * flap, 0.085), at(0.44, -0.2 - 0.2 * flap, 0.04), at(0.74, -0.08 - 0.2 * flap, 0.004)], { ink, dry: [0, 0.3], head: 'point', tail: 'point', seed: i + 40, pool: 0 });
    s.stroke([at(-0.1, 0.02, 0.03), at(0, 0.07, 0.09), at(0.12, 0.12, 0.012)], { ink, dry: 0, head: 'point', tail: 'point', seed: i + 80 });
  });
}

/** A few flat pulls of thin ink: still water. */
export function ripples(s, list, ink = 0.5) {
  list.forEach(([x, y, len, w = 3, k = 1], i) => s.stroke([[x, y, 0.4], [x + len * 0.3, y + 1.5, w], [x + len * 0.7, y - 1, w * 0.8], [x + len, y + 0.5, 0.3]], { ink: ink * k, dry: [0.35, 0.8], head: 'point', tail: 'point', seed: i + 11, pool: 0 }));
}

/** A flat boat with a mat roof, a pole and what it does to the water. `w`: its length; `flip` turns it. */
export function boat(s, x, y, w, { flip = 1, ink = 1.9, pole = true, seed = 1 } = {}) {
  const at = (u, v, k) => [x + u * w * flip, y + v * w, k * w];
  s.stroke([at(-0.52, -0.075, 0.012), at(-0.4, 0.0, 0.05), at(-0.1, 0.045, 0.085), at(0.22, 0.035, 0.08), at(0.44, -0.03, 0.045), at(0.56, -0.115, 0.01)], { ink, dry: [0.02, 0.22], head: 'point', tail: 'point', seed: seed + 1, wet: 0.5 });
  s.stroke([at(-0.44, -0.035, 0.012), at(-0.1, 0.0, 0.014), at(0.3, -0.03, 0.012), at(0.5, -0.09, 0.008)], { ink: ink * 0.8, dry: 0.2, seed: seed + 2, head: 'point', tail: 'point' });
  s.stroke([at(-0.24, -0.01, 0.03), at(-0.2, -0.125, 0.06), at(-0.05, -0.17, 0.075), at(0.1, -0.13, 0.06), at(0.14, -0.015, 0.03)], { ink: ink * 0.55, dry: [0.2, 0.5], seed: seed + 3, tail: 'round' });
  s.wash((a, b) => { const u = ((a - x) / w) * flip, v = (b - y) / w; return Math.min(0.13 - Math.abs(u + 0.05) * 0.75, v + 0.135, 0.0 - v) * w; }, { ink: 0.45, seed, wobble: 1, soft: 1, box: [x - w * 0.4, y - w * 0.3, w * 0.8, w * 0.4] });
  if (pole) s.stroke([at(0.33, 0.2, 0.006), at(0.27, -0.1, 0.011), at(0.18, -0.6, 0.008)], { ink, dry: 0.1, seed: seed + 5, head: 'point', tail: 'point' });
  ripples(s, [[x - w * 0.75, y + w * 0.1, w * 1.1, w * 0.02], [x - w * 0.35, y + w * 0.17, w * 1.25, w * 0.024, 0.8], [x - w * 1.05, y + w * 0.25, w * 0.9, w * 0.016, 0.6]], 0.55);
}

/** Pine needles: half a wheel of fine strokes, each pressed at its foot and lifted. */
export function needles(s, x, y, r, a, { ink = 1.5, n = 29, spread = 2.7, seed = 1 } = {}) {
  const q = rng(seed * 77 + 5);
  for (let i = 0; i < n; i++) { const t = (i + q() * 0.9) / n - 0.5, b = a + t * spread, l = r * (0.7 + 0.36 * q()) * (1 - 0.3 * Math.abs(t)), w = r * 0.034 * (0.6 + q() * 0.7), bend = (q() - 0.5) * 0.16 + t * 0.14;
    s.stroke([[x, y, w * 0.6], [x + Math.cos(b + bend * 0.5) * l * 0.5, y + Math.sin(b + bend * 0.5) * l * 0.5, w], [x + Math.cos(b + bend) * l, y + Math.sin(b + bend) * l, 0.2]], { ink: ink * (0.6 + 0.6 * q()), dry: [0, 0.3], head: 'point', tail: 'point', seed: i + seed * 3, pool: 0, wet: 0.2 }); }
}

/** A woody branch: a knotted, half dry stroke, then shorter dark pulls along its underside. `pts`: [x, y, width]. */
export function branch(s, pts, { ink = 1.7, dry = [0.3, 0.55], seed = 1, bark = 1, tail = 'round' } = {}) {
  s.stroke(pts, { ink, dry, seed, tail, ragged: 2.2, wet: 0.5 });
  const q = rng(seed * 13 + 1);
  for (let i = 0; i < pts.length - 1; i++) { const [a, b, w] = pts[i], [c, d, v] = pts[i + 1], len = Math.hypot(c - a, d - b), nx = -(d - b) / len, ny = (c - a) / len;
    for (let k = 0; k < (len / (w * 1.1 + 6)) * bark; k++) { const t = q(), side = q() < 0.7 ? 0.3 : -0.25, ww = mix(w, v, t), x = mix(a, c, t) + nx * ww * side * (0.4 + q()), y = mix(b, d, t) + ny * ww * side * (0.4 + q()), g = ww * (0.3 + 0.5 * q()), dx = (c - a) / len, dy = (d - b) / len;
      s.stroke([[x - dx * g, y - dy * g, 0.4], [x + nx * ww * 0.1, y + ny * ww * 0.1, ww * (0.1 + 0.13 * q())], [x + dx * g, y + dy * g, 0.4]], { ink: 1.1, dry: 0.2, head: 'point', tail: 'point', seed: i * 9 + k }); } }
}

/** One leaf of bamboo from its stalk at x, y. */
export function leaf(s, x, y, len, a, w, { ink = 1.6, seed = 1, sag = 0.12 } = {}) {
  const at = (t, k) => { const b = a + sag * t * (Math.cos(a) >= 0 ? 1 : -1); return [x + Math.cos(b) * len * t, y + Math.sin(b) * len * t, k * w]; };
  s.stroke([at(0, 0.06), at(0.1, 0.4), at(0.32, 1), at(0.6, 0.78), at(0.84, 0.34), at(1, 0.01)], { ink: [ink, ink * 0.8], dry: [0, 0.3], head: 'point', tail: 'point', seed, pool: 0, wet: 0.3 });
}

/** A bamboo stem from its foot up: one pull a joint, a dark ring between two. Returns the joints. */
export function bamboo(s, x, y, w, joints, { lean = 0, ink = 1.1, seed = 1, bow = 0, open = false } = {}) {
  const q = rng(seed * 31 + 2), knots = []; let a = -Math.PI / 2 + lean, X = x, Y = y;
  joints.forEach((len, i) => { const x1 = X + Math.cos(a) * len, y1 = Y + Math.sin(a) * len, ww = w * (1 - 0.035 * i), g = Math.min(7, w * 0.13), ux = Math.cos(a), uy = Math.sin(a);
    s.stroke([[X + ux * g, Y + uy * g, ww * 1.07], [X + ux * len * 0.12, Y + uy * len * 0.12, ww * 0.96], [mix(X, x1, 0.5), mix(Y, y1, 0.5), ww * 0.92], [X + ux * len * 0.9, Y + uy * len * 0.9, ww * 0.97], [x1 - ux * g * 0.3, y1 - uy * g * 0.3, ww * 1.08]], { ink: [ink * 1.05, ink * 0.85], dry: [0.06, 0.34 + 0.2 * q()], head: open && i === 0 ? 'dry' : 'flat', tail: open && i === joints.length - 1 ? 'dry' : 'flat', hollow: 0.85, seed: seed * 7 + i, wet: 0.6 });
    const nx = -uy, ny = ux, h = ww * 0.56;
    if (!open || i < joints.length - 1) s.stroke([[x1 - nx * h - ux * 3 + ux * w * 0.05, y1 - ny * h - uy * 3 + uy * w * 0.05, w * 0.05], [x1 - nx * h * 0.6, y1 - ny * h * 0.6, w * 0.1], [x1 + ux * 2, y1 + uy * 2, w * 0.055], [x1 + nx * h * 0.6, y1 + ny * h * 0.6, w * 0.1], [x1 + nx * h + ux * w * 0.05, y1 + ny * h + uy * w * 0.05, w * 0.04]], { ink: 1.8, dry: 0.12, seed: seed * 3 + i, tail: 'point' });
    knots.push([x1, y1, a, ww]); X = x1; Y = y1; a += bow; });
  return knots;
}

/** A spray of bamboo leaves hanging from the end of a twig. */
export function spray(s, x, y, len, a, { n = 5, ink = 1.6, seed = 1, w = 0.13, fan = 1.7 } = {}) {
  const q = rng(seed * 53 + 9);
  for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - 0.5 : 0, l = len * (0.68 + 0.4 * q()) * (1 - 0.25 * Math.abs(t)); leaf(s, x + q() * 6, y + q() * 6, l, a + t * fan + (q() - 0.5) * 0.24, l * w * (0.8 + 0.4 * q()), { ink: ink * (0.72 + 0.5 * q()), seed: seed * 11 + i, sag: 0.16 }); }
}

/** A ripe persimmon hanging at x, y. */
export function persimmon(s, x, y, r, { seed = 1, ink = 1.25, tilt = 0 } = {}) {
  const c = Math.cos(tilt), n = Math.sin(tilt);
  s.wash((a, b) => { const u = (a - x) * c + (b - y) * n, v = -(a - x) * n + (b - y) * c, g = Math.atan2(v, u); return r * (1 + 0.035 * Math.cos(4 * g)) - Math.hypot(u * 0.92, v * 1.12); }, { red: true, ink, edge: 0.34, edgeW: 5, cloud: 0.75, cloudSize: r * 1.3, wobble: 2.4, wobbleSize: 40, seed, box: [x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8] });
  const at = (u, v) => [x + u * r * c - v * r * n, y + u * r * n + v * r * c];
  [[-0.62, -0.74, 0.2], [-0.24, -0.5, 0.24], [0.26, -0.5, 0.24], [0.6, -0.78, 0.2]].forEach(([u, v, w], i) => s.stroke([[...at(0, -0.86), 2], [...at(u * 0.55, v - 0.06, 0), w * r], [...at(u, v), 0.5]], { ink: 1.8, dry: [0.05, 0.3], head: 'point', tail: 'point', seed: seed + i }));
  s.stroke([[...at(0, -0.82), r * 0.16], [...at(0.03, -1.02), r * 0.09], [...at(-0.02, -1.24), r * 0.1]], { ink: 1.9, dry: 0.1, seed: seed + 9 });
}

/** A river stone: a broken outline, a wash on its shaded side, a little moss. */
export function stone(s, x, y, rx, ry, { seed = 1, ink = 0.5, tilt = 0 } = {}) {
  const q = rng(seed * 19 + 3), at = (g, k = 1) => { const r = k * (1 + (noise(Math.cos(g) * 1.1 + seed * 3, Math.sin(g) * 1.1 + 9) - 0.5) * 0.24), u = Math.cos(g) * rx * r, v = Math.sin(g) * ry * r * (Math.sin(g) > 0 ? 0.82 : 1); return [x + u * Math.cos(tilt) - v * Math.sin(tilt), y + u * Math.sin(tilt) + v * Math.cos(tilt)]; };
  const inside = (a, b) => { const u = (a - x) * Math.cos(tilt) + (b - y) * Math.sin(tilt), v = -(a - x) * Math.sin(tilt) + (b - y) * Math.cos(tilt), g = Math.atan2(v / (v > 0 ? 0.82 : 1) / ry, u / rx), r = 1 + (noise(Math.cos(g) * 1.1 + seed * 3, Math.sin(g) * 1.1 + 9) - 0.5) * 0.24; return (r - Math.hypot(u / rx, v / (v > 0 ? 0.82 : 1) / ry)) * Math.min(rx, ry); };
  const box = [x - rx * 1.4, y - ry * 1.5, rx * 2.8, ry * 3];
  for (let Y = Math.max(0, box[1] * s.ss | 0); Y < Math.min(s.H, (box[1] + box[3]) * s.ss); Y++) for (let X = Math.max(0, box[0] * s.ss | 0); X < Math.min(s.W, (box[0] + box[2]) * s.ss); X++) if (inside(X / s.ss, Y / s.ss) > 0) s.black[Y * s.W + X] *= 0.04;
  s.wash((a, b) => inside(a, b) - 1, { ink: ink * 0.5, edge: 0.4, cloud: 0.9, cloudSize: rx, wobble: 1.4, seed, box });
  s.wash((a, b) => Math.min(inside(a, b) - 2, ((a - x) / rx) * 0.55 * ry + ((b - y) / ry) * 0.9 * ry + 0.04 * ry), { ink: ink * 1.1, soft: ry * 0.34, edge: 0.3, cloud: 0.8, cloudSize: rx * 0.7, wobble: 3, seed: seed + 5, box, clip: inside });
  const arc = (from, to, w, o) => s.stroke(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [...at(mix(from, to, t)), w * (0.35 + 0.9 * Math.sin(Math.PI * clamp(t * 1.05)) ** 0.8 * (0.6 + 0.8 * noise(t * 5 + seed, 4)))]; }), { ink: 1.7, dry: [0.12, 0.62], tail: 'dry', seed: seed + 2, ...o });
  arc(-3.5, -0.2, ry * 0.075); arc(-0.35, 2.5, ry * 0.12);
  for (let i = 0; i < 7; i++) { const g = -2.6 + q() * 1.7, k = 0.86 + 0.14 * q(), [a, b] = at(g, k), w = ry * (0.03 + 0.05 * q()); s.stroke([[a - w * 0.5, b, w * 0.7], [a + w * 0.6, b + w * 0.2, w]], { ink: 1.8, dry: 0, seed: i + seed }); }
}

/** A reed: a long bowed stem, two or three blades, a plume of short strokes. */
export function reed(s, x, y, h, bend, { ink = 1.3, seed = 1 } = {}) {
  const q = rng(seed * 41 + 7), at = (t) => [x + bend * h * t ** 2.1, y - h * t * (1 - 0.1 * Math.abs(bend) * t)];
  s.stroke([0, 0.3, 0.6, 0.85, 1].map((t) => [...at(t), mix(4.4, 1.4, t)]), { ink, dry: [0.05, 0.3], seed });
  for (const t of [0.12, 0.3, 0.44]) { const [a, b] = at(t), side = q() < 0.5 ? -1 : 1, l = h * (0.3 + 0.2 * q()); s.stroke([[a, b, 1.4], [a + side * l * 0.24, b - l * 0.52, 7 + 4 * q()], [a + side * l * 0.62, b - l * 0.7, 5], [a + side * l * 0.98, b - l * 0.5, 0.3]], { ink: ink * (0.6 + 0.5 * q()), dry: [0.04, 0.4], head: 'point', tail: 'point', seed: seed + t * 50 }); }
  for (let i = 0; i < 46; i++) { const t = 0.74 + 0.27 * (i / 46), [a, b] = at(t), g = -Math.PI / 2 + Math.atan(bend * 1.6) + (q() - 0.5) * 1.5 + bend * 0.8, l = h * 0.075 * (0.6 + 0.8 * q()) * (1.25 - (t - 0.74) * 2.4); s.stroke([[a, b, 0.8], [a + Math.cos(g) * l * 0.6, b + Math.sin(g) * l * 0.6, 2.6], [a + Math.cos(g) * l + bend * 9, b + Math.sin(g) * l + 4, 0.2]], { ink: ink * (0.35 + 0.6 * q()), dry: [0.1, 0.5], head: 'point', tail: 'point', seed: i + seed }); }
}

/** A long timber bridge seen from the side, rising a little in the middle. */
export function bridge(s, x0, x1, y, rise, { ink = 1.6, posts = 7, w = 9, seed = 1, water = y + rise * 1.6, fade = () => 1 } = {}) {
  const at = (t) => [mix(x0, x1, t), y - rise * (1 - (2 * t - 1) ** 2)], q = rng(seed * 3 + 11), line = (dy, wd, o = {}) => s.stroke(Array.from({ length: 13 }, (_, i) => { const t = i / 12, [a, b] = at(t); return [a, b + dy, wd * (0.8 + 0.4 * noise(t * 7 + seed, dy)) * mix(1, fade(t), 0.6)]; }), { ink: (t) => ink * fade(t), dry: (t) => 0.14 + 0.3 * t + 0.45 * (1 - fade(t)), tail: 'dry', seed: seed + dy, ...o });
  for (let i = 0; i < posts; i++) { const t = (i + 0.5) / posts, [a, b] = at(t), k = fade(t); for (const d of [-w * 1.1, w * 1.1]) s.stroke([[a + d, b, w * 0.7], [a + d * 1.2, mix(b, water, 0.6), w * 0.62], [a + d * 1.35, water + q() * 6, w * 0.45]], { ink: ink * 0.9 * k, dry: [0.12, 0.6], tail: 'dry', seed: seed + i * 2 + (d > 0 ? 1 : 0) });
    s.stroke([[a - w * 1.9, mix(b, water, 0.42), w * 0.35], [a + w * 1.9, mix(b, water, 0.4), w * 0.42]], { ink: ink * 0.8 * k, dry: 0.2, seed: seed + i });
    ripples(s, [[a - w * 3.4, water + 7 + q() * 4, w * 7, 2.4, k], [a - w * 1.6, water + 17 + q() * 6, w * 6, 1.8, 0.6 * k]], 0.6); }
  line(0, w * 1.15); line(w * 0.9, w * 0.4, { ink: (t) => ink * 0.6 * fade(t) });
  line(-w * 3.3, w * 0.5, { ink: (t) => ink * 0.9 * fade(t) });
  const n = posts * 3; for (let i = 0; i <= n; i++) { const t = i / n, [a, b] = at(t), k = fade(t); s.stroke([[a, b - w * 3.7, w * 0.42], [a, b - w * 0.3, w * 0.34]], { ink: ink * 0.85 * k, dry: 0.15, seed: seed + i }); }
}

/** A fir on a slope: a hair of a trunk and drooping dabs that widen downwards and pale in the mist at its foot. */
export function tree(s, x, y, h, { ink = 1.4, seed = 1 } = {}) {
  const q = rng(seed * 7 + 3), lean = (q() - 0.5) * 0.1, slim = 0.75 + 0.5 * q(), n = Math.round(clamp(h / 7, 4, 13)), at = (t) => [x + lean * h * (1 - t), y - h * (1 - t)];
  s.stroke([[...at(0), h * 0.012], [...at(0.5), h * 0.03], [...at(1), h * 0.034]], { ink: [ink, ink * 0.5], dry: [0.05, 0.5], seed, head: 'point', tail: 'dry' });
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) { if (q() < 0.1) continue; const t = 0.05 + (0.82 * (i + q() * 0.7)) / n, [a, b] = at(t), wd = h * 0.27 * slim * t ** 0.8 * (0.55 + 0.75 * q()), fat = Math.max(1.1, h * 0.05 * (0.7 + 0.7 * q()));
    s.stroke([[a - side * wd * 0.12, b - wd * 0.1, fat * 0.6], [a + side * wd * 0.45, b + wd * 0.16, fat], [a + side * wd, b + wd * (0.34 + 0.2 * q()), 0.3]], { ink: ink * (1 - 0.55 * t) * (0.7 + 0.5 * q()), dry: [0.05, 0.45], head: 'point', tail: 'point', seed: seed + i * 2 + side }); }
}

/** The seal: a square of vermilion paste with a sun, two hills and water cut out of it. */
export function seal(s, x, y, size, { seed = 1, ink = 1.7 } = {}) {
  const bar = (d, w) => w - Math.abs(d);
  s.wash((a, b) => { const u = (a - x) / size, v = (b - y) / size, r = 0.09, qx = Math.abs(u) - 0.5 + r, qy = Math.abs(v) - 0.5 + r, box = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
    const hills = Math.min(bar(v - 0.02 - Math.abs(Math.abs(u - 0.02) - 0.17) * 1.35 + 0.02, 0.038) , 0.36 - Math.abs(u)), sunny = 0.085 - Math.hypot(u - 0.02, v + 0.235), w1 = Math.min(bar(v - 0.3 - 0.022 * Math.sin(u * 17), 0.024), 0.34 - Math.abs(u)), w2 = Math.min(bar(v - 0.39 - 0.02 * Math.sin(u * 17 + 1), 0.02), 0.25 - Math.abs(u - 0.05));
    return Math.min(box, -Math.max(hills, sunny, w1, w2)) * size; }, { red: true, ink, soft: 0.8, edge: 0.25, edgeW: 2, cloud: 0.5, cloudSize: size * 0.6, wobble: size * 0.013, wobbleSize: 13, grain: 0.42, seed, box: [x - size * 0.6, y - size * 0.6, size * 1.2, size * 1.2] });
}
