/* Paints this deck's pictures with the ink painter in ink.mjs. From the templates repository's top folder:

     node examples/slides-ink-wash/source/art/draw.mjs [name …]

   Full slides are painted on the deck's paper; the rest have a transparent background. PNG=1 with OUT=<folder> saves PNGs
   to look at. Needs `cwebp`. */
import { statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Sheet, clamp, fbm, hills, mix, noise, rng, smooth } from './ink.mjs';
import { bamboo, birds, boat, branch, bridge, leaf, needles, peak, persimmon, range, reed, ripples, seal, spray, stone, sun, tree } from './things.mjs';

const bump = (x, at, wide, high) => high * Math.exp(-(((x - at) / wide) ** 2));
/** Ground made of cones, `list` of [x, z, reach, height, sharpness], broken up by eroded hills. */
const ground = (list, ax, az, { rough = 0.6, scale = 0.3, sink = 0.12, detail = 7 } = {}) => (x, z) => {
  let e = 0; for (const [a, b, r, h, p = 1.25] of list) e = Math.max(e, peak(x, z, a, b, r, h, p));
  return e <= 0 ? -1 : e * (0.42 + rough * 1.15 * hills(x * scale + ax, z * scale + az, detail)) - sink;
};
/** Trees standing on the ground a sheet has just been given, far ones first. */
function plant(s, height, { n, x, z, h: [low, high], size = 0.3, seed = 1, ink = 1.4, tone = () => 1, grove = 0.55 }) {
  const q = rng(seed * 101), all = [];
  for (let i = 0; i < n; i++) { const a = mix(x[0], x[1], q()), b = mix(z[0], z[1], q()), g = height(a, b); if (g < low || g > high || noise(a * 1.3 + seed, b * 1.3) < grove) continue; all.push([a, g, b, size * (0.6 + 0.8 * q())]); }
  all.sort((a, b) => b[2] - a[2]).forEach(([a, g, b, k], i) => { if (!s.view.seen(a, g + k * 0.5, b)) return; const [X, Y] = s.view.project(a, g, b); tree(s, X, Y, (k * s.view.f) / b, { ink: ink * tone(b), seed: seed + i }); });
}

export const SCENES = {
  paper: () => [new Sheet(1920, 1080, { ss: 1 }), { paper: true, quality: 95 }],

  cover() {
    const s = new Sheet(1920, 1080);
    range(s, (x) => 610 - bump(x, 1010, 210, 210) - bump(x, 1790, 220, 150), { ink: 0.17, fade: 150, seed: 2, rough: 34, from: 700, melt: 200 });
    range(s, (x) => 690 - bump(x, 880, 150, 130) - bump(x, 1330, 240, 120), { ink: 0.25, fade: 150, seed: 5, rough: 34, from: 640, melt: 190 });
    sun(s, 1215, 330, 178, { seed: 3, fade: (x, y) => 1 - smooth(380, 520, y + (fbm(x / 120, y / 50, 3) - 0.5) * 90) });
    const height = ground([[5.9, 15, 6.4, 7.7], [1.7, 24, 6.5, 6.2], [13, 21, 8, 7], [4.6, 9.4, 3, 1.75, 1.2]], 63.2, 7.9, { rough: 0.68 });
    s.land({ height, eye: 1.5, horizon: 770, f: 1300, near: 5, far: 45, water: 0, light: [-0.7, 0.34, -0.5], veil: 0.34, mist: (h, z, x) => smooth(0.1 + z * 0.01, 1 + z * 0.07, h + (fbm(x * 0.4, z * 0.2, 3) - 0.5) * 1.5), tone: (z) => 1.4 * Math.exp(-(z - 8) / 19) });
    plant(s, height, { n: 900, x: [1, 9], z: [7, 16], h: [0.3, 1.9], size: 0.34, seed: 4, grove: 0.62, tone: (z) => Math.exp(-(z - 7) / 14) });
    boat(s, 640, 892, 168);
    ripples(s, [[300, 962, 240, 3], [900, 940, 330, 3], [760, 1002, 420, 3.4, 0.8], [1240, 990, 300, 2.6, 0.7]], 0.42);
    birds(s, [[985, 236, 48, -0.1, 0.6], [1062, 196, 38, 0.05, 0.3], [930, 296, 34, -0.05, 0.8], [1024, 292, 28, 0.1, 0.5], [874, 246, 26, 0, 0.2]]);
    return [s, { paper: true }];
  },

  // A pine bough that comes in from the top right corner.
  pine() {
    const s = new Sheet(900, 860, { ox: 1020, oy: 0 });
    const twigs = [[[700, 128, 18], [610, 100, 13], [520, 112, 8], [455, 92, 4]], [[560, 214, 16], [500, 300, 11], [420, 344, 7], [350, 336, 4]], [[420, 262, 12], [330, 226, 8], [250, 232, 4]], [[640, 190, 14], [650, 290, 10], [600, 372, 7], [560, 420, 4]], [[330, 330, 9], [270, 420, 6], [214, 452, 3]], [[800, 110, 16], [810, 220, 11], [772, 300, 7], [760, 350, 4]]];
    const tufts = [[455, 92, 92, -2.2], [530, 96, 96, -1.7], [620, 88, 100, -1.4], [700, 96, 96, -1.7], [350, 334, 88, -2.6], [424, 338, 84, -1.9], [250, 230, 90, -2.7], [322, 214, 92, -1.9], [400, 240, 90, -1.5], [560, 418, 78, 2.3], [600, 366, 80, 2.9], [214, 452, 84, 2.9], [262, 410, 80, -2.3], [160, 512, 82, 2.7], [762, 350, 80, 2.1], [780, 290, 80, 2.8], [500, 210, 88, -1.7], [840, 80, 100, -1.6], [118, 566, 70, 2.5]];
    tufts.forEach(([x, y, r, a], i) => needles(s, x + [30, -24, 12, -34, 20][i % 5], y + [-12, 18, -26, 4, 24][i % 5], r * [0.9, 1.06, 0.8][i % 3], a + [0.4, -0.35, 0.15, -0.5][i % 4], { ink: 0.36, seed: i + 60, n: 22 }));
    branch(s, [[930, 40, 58], [800, 112, 48], [690, 142, 40], [610, 206, 33], [500, 226, 27], [416, 262, 21], [330, 332, 15], [250, 420, 10], [160, 512, 6], [112, 566, 3]], { seed: 4, dry: [0.3, 0.5] });
    twigs.forEach((t, i) => branch(s, t, { seed: i + 9, dry: [0.2, 0.5], bark: 0.5 }));
    tufts.forEach(([x, y, r, a], i) => needles(s, x, y, r, a, { ink: 1.55, seed: i + 1, n: 25 }));
    return [s];
  },

  chapter() {
    const s = new Sheet(1920, 1080);
    sun(s, 1310, 440, 330, { seed: 6, ink: 1.22, fade: (x, y) => 1 - 0.9 * smooth(540, 740, y + (fbm(x / 170, y / 60, 3) - 0.5) * 130) });
    range(s, (x) => 760 - bump(x, 1560, 260, 190) - bump(x, 1080, 200, 90), { ink: 0.24, fade: 170, seed: 11, rough: 34, from: 760, melt: 300 });
    range(s, (x) => 850 - bump(x, 1240, 260, 120) - bump(x, 1860, 230, 190), { ink: 0.5, fade: 190, seed: 14, rough: 40, from: 860, melt: 330, edge: 0.7 });
    birds(s, [[1120, 330, 74, -0.08, 0.6], [1016, 262, 58, 0.04, 0.3], [1010, 392, 52, -0.05, 0.9], [904, 330, 42, 0.05, 0.5], [884, 232, 34, 0, 0.2], [1212, 250, 44, -0.1, 0.7], [812, 292, 28, 0, 0.6]]);
    return [s, { paper: true }];
  },

  boat() {
    const s = new Sheet(1100, 420, { ox: 760, oy: 600 });
    boat(s, 590, 210, 250);
    ripples(s, [[60, 272, 300, 3.4, 0.7], [640, 292, 400, 4, 0.8], [180, 330, 520, 4.4, 0.7], [760, 352, 280, 3, 0.5], [420, 384, 340, 3, 0.4]], 0.55);
    return [s];
  },

  // The timeline's road: one pull of a broad brush from edge to edge.
  road() {
    const s = new Sheet(1920, 170, { oy: 470 });
    s.stroke([[-60, 96, 58], [220, 84, 70], [620, 90, 60], [1000, 78, 66], [1420, 90, 56], [1880, 74, 60]], { ink: [2.1, 1.6], dry: (t) => 0.1 + 0.74 * t ** 1.5, tail: 'dry', seed: 21, ragged: 1.4 });
    return [s];
  },

  enso() {
    const s = new Sheet(960, 960, { ox: 60, oy: 60 }), pts = [];
    for (let i = 0; i <= 44; i++) { const t = i / 44, a = -2.35 + t * 6.12, r = 372 + 12 * Math.sin(a * 2 + 0.6) - 16 * t; pts.push([480 + Math.cos(a) * r * 1.02, 484 + Math.sin(a) * r, 104 * (0.7 + 0.42 * Math.sin(0.35 + t * 2.7))]); }
    s.stroke(pts, { ink: [2.3, 1.5], dry: (t) => 0.06 + 0.7 * t ** 1.45, tail: 'dry', seed: 3, ragged: 1.3, pool: 0.4 });
    [[92, 268, 7], [128, 232, 3.4], [70, 318, 2.6], [884, 786, 4.4], [908, 752, 2]].forEach(([x, y, r], i) => s.wash((a, b) => r - Math.hypot((a - x) * 0.9, (b - y) * (1 + 0.2 * i % 0.5)), { ink: 1.5, wobble: r * 0.5, wobbleSize: 14, soft: 0.8, seed: i + 2, box: [x - 20, y - 20, 40, 40] }));
    return [s];
  },

  // The whole road from high up, the sea at the left. Prints where the stops are, for the slide's labels.
  route() {
    const s = new Sheet(1920, 1080);
    const height = ground([[-5.4, 27, 2.6, 2.1], [-2.6, 25.6, 2.9, 2.7], [0.6, 27.5, 3.2, 3.5], [3.9, 26, 3.2, 3.9], [7.4, 27.5, 3.8, 5], [10.8, 25.4, 3.2, 4.2], [-0.8, 33, 4, 3.6], [5.6, 34, 4.4, 4.8], [12.4, 33, 4.4, 4.2], [-1.2, 15.2, 1.6, 0.95], [5.1, 15.4, 1.9, 1.2]], 21.4, 5.5, { rough: 0.62, scale: 0.5 });
    s.land({ height, eye: 11, horizon: -300, f: 1720, near: 10, far: 44, water: 0, light: [-0.7, 0.5, -0.5], mist: (h, z, x) => smooth(0.05, 1.15, h + (fbm(x * 0.7, z * 0.5, 3) - 0.5) * 0.6), tone: (z) => 1.1 * Math.exp(-Math.max(0, z - 19) / 14), veil: 0.3, line: 1.1 });
    plant(s, height, { n: 1500, x: [-7, 14], z: [14.5, 31], h: [0.12, 1], size: 0.52, seed: 7, ink: 1.1, grove: 0.6, tone: (z) => Math.exp(-(z - 15) / 18) });
    const [px, py] = [(x, z) => 960 + (1720 * x) / z, (z, h = 0) => -300 - (1720 * (h - 11)) / z];
    const stops = [[-6.4, 18.4], [-4.3, 19.6], [-1.9, 20.6], [0.7, 19.6], [3.7, 20.4], [6.6, 21.4], [9.2, 20]], way = [[-7.1, 18.1], stops[0], [-5.4, 18.7], stops[1], [-3.1, 20.7], stops[2], [-0.5, 19.7], stops[3], [2.1, 19.5], stops[4], [5.2, 21.5], stops[5], [8.2, 20.6], stops[6]];
    s.stroke(way.map(([x, z], i) => [px(x, z), py(z), 7 + 3 * noise(i * 1.7, 2)]), { red: true, ink: 1.5, dry: (t) => 0.3 + 0.2 * noise(t * 14, 3), head: 'round', tail: 'round', seed: 5, wet: 0.2 });
    ripples(s, Array.from({ length: 14 }, (_, i) => [40 + (i % 3) * 66 + 30 * noise(i, 3) - i * 5, 590 + i * 25, 130 + 110 * noise(i * 1.3, 8), 3, 0.6 + 0.4 * noise(i, 5)]), 0.62);
    boat(s, 190, 790, 90); birds(s, [[290, 500, 32, 0, 0.5], [346, 470, 26, 0, 0.2], [250, 462, 20, 0, 0.7]], 1.2);
    s.notes = stops.map(([x, z]) => [px(x, z), py(z)].map(Math.round).join(',')).join('  ');
    return [s, { paper: true }];
  },

  // A timber bridge that goes out over the water into mist.
  picture() {
    const s = new Sheet(1920, 1080);
    range(s, (x) => 430 - bump(x, 300, 210, 190) - bump(x, 760, 170, 90), { ink: 0.17, fade: 170, seed: 22, rough: 40, to: 1240, melt: 260 });
    const height = ground([[-5.6, 19, 5.6, 6.4, 1.1], [-10.6, 24, 7, 7.6, 1.1], [0.2, 27, 5.4, 4.6]], 3.1, 1.7, { rough: 0.56, detail: 6 });
    s.land({ height, eye: 1.6, horizon: 600, f: 1150, near: 6, far: 40, water: 0, light: [-0.7, 0.34, -0.5], mist: (h, z, x) => smooth(0.7 + z * 0.02, 1.9 + z * 0.1, h + (fbm(x * 0.4, z * 0.2, 3) - 0.5) * 1.6), tone: (z) => 0.92 * Math.exp(-(z - 14) / 16), veil: 0.4 });
    bridge(s, -120, 1130, 760, 96, { posts: 8, w: 12, seed: 3, water: 902, fade: (t) => smooth(-0.05, 0.4, t) * 0.75 + 0.25 });
    range(s, (x) => 892 - bump(x, 1150, 110, 118), { ink: 0.95, fade: 70, seed: 31, rough: 9, size: 60, from: 930, to: 1430, melt: 170, edge: 0.5 });
    [[1136, 786, 196], [1192, 800, 144], [1092, 806, 110], [1236, 826, 92], [1272, 848, 60]].forEach(([x, y, h], i) => tree(s, x, y, h, { ink: 1.7, seed: i + 3 }));
    ripples(s, [[180, 966, 380, 4, 0.9], [560, 1000, 460, 4, 0.7], [860, 966, 420, 3.6, 0.8], [700, 1034, 340, 3, 0.5]], 0.5);
    birds(s, [[830, 330, 36, 0, 0.5], [890, 300, 28, 0, 0.2], [784, 286, 24, 0, 0.8]], 1.3);
    return [s, { paper: true }];
  },

  // Tall, for the hanging scroll: a pass between two walls of rock.
  scroll() {
    const s = new Sheet(708, 996, { ox: 1000, oy: 110 });
    range(s, (x) => 340 - bump(x, 480, 120, 150) - bump(x, 100, 130, 90), { ink: 0.2, fade: 150, seed: 41, rough: 40, size: 90 });
    const height = ground([[-2.9, 17, 4.6, 7.8], [3.4, 22, 5.8, 10.4], [-5.2, 27, 6, 11.6], [2.5, 11.5, 2.4, 2.5, 1.1], [-1.9, 8.6, 1.9, 1.05, 1.1]], 40.7, 11.3, { rough: 0.64, scale: 0.33 });
    s.land({ height, eye: 2.6, horizon: 700, f: 1240, near: 5, far: 45, water: 0, light: [-0.55, 0.52, -0.6], mist: (h, z, x) => smooth(0.2 + z * 0.02, 1.1 + z * 0.11, h + (fbm(x * 0.5, z * 0.2, 3) - 0.5) * 1.8), tone: (z) => 1.12 * Math.exp(-(z - 7) / 19), veil: 0.4, strokes: 1.2 });
    plant(s, height, { n: 1500, x: [-4, 5], z: [7, 20], h: [0.25, 2.6], size: 0.5, seed: 12, ink: 1.5, grove: 0.6, tone: (z) => Math.exp(-(z - 7) / 16) });
    birds(s, [[372, 268, 30, 0, 0.5], [420, 244, 23, 0, 0.2], [340, 234, 18, 0, 0.8]], 1.2);
    seal(s, 84, 84, 74, { seed: 2 });
    return [s, { paper: true }];
  },

  // Summits over a sea of cloud, across the whole slide.
  landscape() {
    const s = new Sheet(1920, 1080);
    range(s, (x) => 430 - bump(x, 620, 260, 70) - bump(x, 1240, 300, 120), { ink: 0.13, fade: 140, seed: 51, rough: 34 });
    range(s, (x) => 520 - bump(x, 210, 240, 120) - bump(x, 980, 210, 70) - bump(x, 1700, 240, 100), { ink: 0.2, fade: 150, seed: 54, rough: 40 });
    const height = ground([[-8.6, 21, 6.4, 6.6, 1.1], [8.6, 18, 6.8, 7.6, 1.1], [0.6, 30, 8, 6.8, 1.1], [15, 26, 8, 9, 1.1], [-14.5, 29, 8, 8, 1.1], [-3.8, 12.5, 3.4, 2, 1.1], [5.6, 10, 3.2, 1.5, 1.1]], 63.2, 7.9, { rough: 0.68 });
    s.land({ height, eye: 2.4, horizon: 660, f: 1250, near: 5, far: 55, water: 0, light: [-0.7, 0.33, -0.5], mist: (h, z, x) => smooth(0.3 + z * 0.02, 1.2 + z * 0.09, h + (fbm(x * 0.35, z * 0.2, 4) - 0.5) * 2.2), tone: (z) => 1.45 * Math.exp(-(z - 8) / 20), veil: 0.36 });
    plant(s, height, { n: 2200, x: [-9, 12], z: [8, 22], h: [0.7, 3], size: 0.46, seed: 21, ink: 1.5, grove: 0.62, tone: (z) => Math.exp(-(z - 8) / 17) });
    birds(s, [[1010, 300, 40, -0.05, 0.5], [1076, 268, 32, 0.05, 0.2], [960, 256, 26, 0, 0.8], [1120, 318, 24, 0, 0.6]], 1.4);
    return [s, { paper: true }];
  },

  // Three small studies.
  bamboo() {
    const s = new Sheet(520, 560);
    bamboo(s, 322, 556, 30, [120, 160, 170, 100], { lean: 0.07, ink: 0.42, seed: 3, open: true }); spray(s, 400, 230, 130, 1.1, { seed: 7, ink: 0.5, n: 4 });
    const k = bamboo(s, 214, 556, 46, [92, 170, 180, 104], { lean: -0.05, seed: 2, bow: 0.012, open: true });
    s.stroke([[k[1][0], k[1][1], 5], [270, 268, 4], [318, 236, 2.4], [352, 224, 1.4]], { ink: 1.5, dry: 0.1 }); s.stroke([[k[2][0], k[2][1], 4.4], [150, 96, 3], [122, 86, 1.6]], { ink: 1.5, dry: 0.1 });
    spray(s, 352, 224, 158, 1.35, { seed: 1, n: 5 }); spray(s, 312, 238, 130, 2.0, { seed: 5, n: 3 }); spray(s, 122, 86, 138, 1.85, { seed: 2, n: 5 }); spray(s, 154, 98, 120, 1.2, { seed: 9, n: 3, ink: 1.2 });
    return [s];
  },
  fruit() {
    const s = new Sheet(520, 560);
    branch(s, [[30, 26, 30], [118, 96, 25], [196, 124, 20], [300, 190, 15], [400, 214, 9], [476, 262, 4]], { seed: 2, dry: [0.28, 0.6] });
    branch(s, [[196, 124, 11], [172, 196, 8], [180, 256, 5]], { seed: 3, bark: 0.4 }); branch(s, [[300, 190, 9], [322, 244, 6], [318, 292, 4]], { seed: 5, bark: 0.4 }); branch(s, [[118, 96, 9], [96, 60, 6], [124, 22, 3]], { seed: 6, bark: 0.4 }); branch(s, [[400, 214, 6], [430, 176, 4], [470, 158, 2]], { seed: 8, bark: 0.3 });
    persimmon(s, 176, 344, 74, { seed: 2, tilt: 0.08 }); persimmon(s, 330, 374, 68, { seed: 4, tilt: -0.1 }); persimmon(s, 448, 318, 46, { seed: 6, tilt: 0.12, ink: 0.95 });
    s.stroke([[476, 262, 3], [462, 268, 3], [450, 276, 3]], { ink: 1.6 });
    leaf(s, 300, 188, 96, 2.55, 30, { ink: 0.6, seed: 3 }); leaf(s, 124, 22, 78, 0.24, 22, { ink: 0.7, seed: 5 });
    return [s];
  },
  stones() {
    const s = new Sheet(520, 560);
    [[346, 470, 360, 0.14], [366, 476, 284, 0.3], [326, 474, 300, -0.3]].forEach(([x, y, h, b], i) => reed(s, x, y, h, b, { seed: i + 4, ink: 1.1 }));
    stone(s, 220, 380, 168, 104, { seed: 2, ink: 0.62 }); stone(s, 352, 446, 112, 64, { seed: 5, ink: 0.8 }); stone(s, 104, 462, 72, 40, { seed: 8, ink: 0.5 });
    ripples(s, [[20, 516, 260, 4, 0.9], [230, 532, 270, 4, 0.8], [110, 548, 220, 3, 0.5]], 0.6);
    return [s];
  },

  // Reeds at the foot of the chart's slide.
  reeds() {
    const s = new Sheet(720, 640, { ox: 1200, oy: 440 });
    [[180, 640, 420, 0.32, 0.45], [420, 640, 470, 0.2, 0.5], [250, 640, 520, 0.42, 1.2], [310, 640, 440, 0.62, 1.4], [350, 640, 560, 0.26, 1.35], [226, 640, 340, -0.24, 1.3], [430, 640, 380, 0.42, 1.2]].forEach(([x, y, h, b, k], i) => reed(s, x, y, h, b, { seed: i + 1, ink: k }));
    return [s];
  },

  // One broad band, dark enough all along for a line of pale type.
  band() {
    const s = new Sheet(1920, 420, { oy: 150 });
    s.stroke([[-80, 214, 300], [500, 198, 326], [1000, 212, 314], [1500, 196, 310], [1880, 206, 290]], { ink: [2.6, 2.3], dry: (t) => 0.02 + 0.66 * smooth(0.86, 1, t), head: 'flat', tail: 'dry', seed: 12, ragged: 2 });
    return [s];
  },

  // Bamboo down the right side, for the quote.
  grove() {
    const s = new Sheet(760, 1080, { ox: 1160 });
    bamboo(s, 700, 1110, 40, [230, 250, 270, 270, 200], { lean: -0.03, ink: 0.3, seed: 5 }); bamboo(s, 420, 1110, 34, [220, 240, 260, 260, 220], { lean: 0.09, ink: 0.34, seed: 6 });
    spray(s, 330, 330, 200, 1.9, { seed: 21, ink: 0.4, n: 5 }); spray(s, 690, 620, 210, 1.7, { seed: 22, ink: 0.42, n: 5 });
    const k = bamboo(s, 590, 1110, 72, [240, 260, 280, 270, 200], { lean: 0.02, seed: 2, bow: -0.008 });
    s.stroke([[k[2][0], k[2][1], 8], [500, 290, 6], [420, 262, 4], [330, 262, 2]], { ink: 1.5, dry: 0.1 }); s.stroke([[k[1][0], k[1][1], 7], [680, 540, 5], [726, 520, 3]], { ink: 1.5, dry: 0.1 }); s.stroke([[420, 262, 3], [380, 220, 2.4], [330, 196, 1.4]], { ink: 1.4, dry: 0.1 });
    spray(s, 330, 262, 236, 2.0, { seed: 1, n: 6 }); spray(s, 330, 196, 190, 2.5, { seed: 3, n: 4 }); spray(s, 424, 266, 200, 1.35, { seed: 5, n: 4 }); spray(s, 500, 292, 160, 1.9, { seed: 8, n: 3, ink: 1.2 }); spray(s, 722, 520, 210, 1.9, { seed: 6, n: 5 });
    return [s];
  },

  close() {
    const s = new Sheet(1920, 1080);
    sun(s, 1420, 600, 118, { seed: 9, ink: 1.2, fade: (x, y) => 1 - 0.7 * smooth(640, 740, y + (fbm(x / 90, y / 40, 3) - 0.5) * 50) });
    range(s, (x) => 690 - bump(x, 1700, 240, 170) - bump(x, 1160, 260, 46), { ink: 0.26, fade: 90, seed: 61, rough: 26, from: 700, melt: 420 });
    range(s, (x) => 742 - bump(x, 1880, 170, 130), { ink: 0.55, fade: 70, seed: 64, rough: 22, from: 1300, melt: 330 });
    ripples(s, [[860, 806, 460, 4, 0.8], [1240, 838, 520, 4.4, 0.9], [980, 880, 380, 4, 0.7], [1330, 916, 420, 4, 0.6]], 0.55);
    [[1330, 776, 170, 7, 1], [1368, 796, 120, 6, 0.9], [1310, 818, 200, 6, 0.8], [1392, 842, 84, 5, 0.8], [1350, 864, 130, 5, 0.6], [1400, 892, 60, 4, 0.5]].forEach(([x, y, len, w, k], i) => s.stroke([[x, y, 0.6], [x + len * 0.35, y + 1, w], [x + len * 0.7, y - 1, w * 0.8], [x + len, y, 0.4]], { red: true, ink: 0.75 * k, dry: [0.2, 0.6], head: 'point', tail: 'point', seed: i + 31 }));
    boat(s, 1180, 842, 176, { flip: -1 });
    [[1660, 1090, 420, 0.3, 0.5], [1740, 1090, 520, 0.22, 1.4], [1800, 1090, 460, 0.4, 1.3], [1700, 1090, 350, -0.3, 1.3], [1850, 1090, 560, 0.14, 1.2], [1620, 1090, 300, -0.42, 0.6]].forEach(([x, y, h, b, k], i) => reed(s, x, y, h, b, { seed: i + 11, ink: k }));
    birds(s, [[1230, 420, 40, 0, 0.5], [1296, 392, 32, 0, 0.2], [1180, 372, 26, 0, 0.8], [1340, 440, 24, 0, 0.6]], 1.4);
    return [s, { paper: true }];
  },

  seal: () => { const s = new Sheet(200, 200); seal(s, 100, 100, 172, { seed: 4 }); return [s]; },
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENES), out = process.env.OUT ?? dirname(fileURLToPath(import.meta.url));
  for (const name of names) {
    const began = Date.now(), [s, how] = SCENES[name](), file = join(out, `${name}.${process.env.PNG ? 'png' : 'webp'}`);
    s.save(file, how);
    console.log(`${name} ${s.w}×${s.h} ${((Date.now() - began) / 1000).toFixed(1)} s ${Math.round(statSync(file).size / 1024)} KB${s.notes ? `  ${s.notes}` : ''}`);
  }
}
