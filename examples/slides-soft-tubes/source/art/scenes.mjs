/* The deck's pictures. Each is laid out in the pixels of its slide: `on(x, y, w, h, unit)` is the picture's box on the
   1920 × 1080 slide and how many pixels one unit takes, and P(x, y) is a point of the slide. */
import { free, place, scene, snail, spring, trefoil, wave } from './tubes.mjs';

const PINK = '#f9cdd8', ROSE = '#e9b7e2', LILAC = '#c9a9f0', VIOLET = '#9a8cf5', BLUE = '#93b4fb', ICE = '#cfe6ff';
const LIGHT = {
  floor: [0.74, 0.62, 0.90], top: [0.92, 0.94, 1.05],
  lamps: [
    { dir: [-0.6, 0.8, 0.6], size: 32, soft: 16, color: [2.3, 2.2, 2.3] },
    { dir: [0.9, -0.1, 0.35], size: 28, soft: 16, color: [0.55, 0.6, 0.9] },
  ],
};
const DARK = {
  floor: [0.10, 0.06, 0.26], top: [0.24, 0.20, 0.52],
  lamps: [
    { dir: [-0.8, 0.5, 0.35], size: 30, soft: 16, color: [3.4, 3.0, 3.8] },
    { dir: [0.95, -0.25, -0.1], size: 26, soft: 14, color: [2.6, 1.1, 2.2] },
  ],
};
const DENSITY = 1.2;
function on(x, y, w, h, unit) {
  const P = (px, py, z = 0) => [(px - x - w / 2) / unit, (y + h / 2 - py) / unit, z];
  return { P, U: unit, draw: (parts, look, more = {}) => ({ w: Math.round(w * DENSITY), h: Math.round(h * DENSITY), spp: 180, exposure: 0.86, bounces: 6, env: LIGHT, view: { width: w / unit, dist: 20 }, near: 8, glsl: scene(parts, look), ...more }) };
}

/** A closed ring round its own middle. */
const link = (r, at, rot, stretch = 1) => place(Array.from({ length: 15 }, (_, i) => [Math.cos(i / 7 * Math.PI) * r * stretch, Math.sin(i / 7 * Math.PI) * r, 0]), { at, rot });
/** Small busts for the round portrait places: a head, shoulders and hair, no face. */
function person(hair, colors, back) {
  const s = on(0, 0, 200, 200, 62);
  return s.draw([
    { code: `return vec2(length(p - vec3(0.0, 0.14, 0.12)) - 0.64, 0.5);`, colors: [colors[0]], rimmed: 0.4 },
    { code: `vec3 q = p - vec3(0.0, -1.50, 0.0); q.y *= 0.95; float a = length(vec2(length(q.xz * vec2(0.86, 1.2)), max(q.y, 0.0))) - 0.98; return vec2(a * 0.8, clamp(0.5 + p.x * 0.4, 0.0, 1.0));`, colors: colors.slice(1, 3), rimmed: 0.5 },
    { code: hair, colors: [colors[3]], rimmed: 0.5 },
    { code: `return vec2(p.z + 2.6, clamp(0.5 + p.x / 3.4, 0.0, 1.0));`, colors: back, rimmed: 0 },
  ], {}, { near: 6, w: 300, h: 300 });
}

export const SCENES = {
  curl() {
    const s = on(0, 0, 620, 400, 170);
    return s.draw([{ line: free([s.P(-60, 150, -1.2), s.P(60, 20, -1), s.P(330, -70, -0.4), s.P(470, 60, 0.2), s.P(330, 230, 0.4), s.P(130, 330, 0.6)]), r: 0.33, colors: [ICE, LILAC, PINK, PINK, PINK] }]);
  },
  knot() {
    const s = on(840, 0, 1080, 1080, 200);
    return s.draw([{ line: place(trefoil(), { at: s.P(1400, 550), rot: [-14, 16, 24], size: 0.63 }), r: 0.46, closed: true, colors: [PINK, LILAC, VIOLET, BLUE, ICE, ROSE, PINK] }]);
  },
  spring() {
    const s = on(1240, 0, 680, 1080, 200);
    return s.draw([{ line: place(spring({ turns: 6.2, r: 1.15, length: 8.8 }), { at: s.P(1600, 540), rot: [22, 0, -8] }), r: 0.36, colors: [PINK, ROSE, LILAC, VIOLET, BLUE, ICE, PINK] }]);
  },
  snail() {
    const s = on(0, 0, 1000, 1080, 200);
    return s.draw([{ line: place(snail({ turns: 2.9, r: 3.1, r2: 0.12, rise: 2.6, from: 170 }), { at: s.P(440, 500), rot: [10, 32, 0] }), r: 0.56, colors: [PINK, ICE, BLUE, VIOLET, LILAC, VIOLET] }]);
  },
  swell() {
    const s = on(0, 460, 1920, 620, 200);
    return s.draw([{ line: free([s.P(-300, 1160, 0), s.P(60, 1000, 0.4), s.P(380, 480, 0), s.P(740, 1180, -0.6), s.P(1080, 1120, -0.4), s.P(1290, 440, 0), s.P(1600, 960, 0.3), s.P(1900, 820, 0), s.P(2300, 560, 0)]), r: 0.75, colors: [PINK, ICE, BLUE, LILAC, VIOLET, LILAC] }]);
  },
  rings() {
    const s = on(0, 0, 920, 1080, 210);
    return s.draw([{ line: place(spring({ turns: 5, r: 1.9, length: 8.8, from: 60 }), { at: s.P(262, 560), rot: [38, 0, 17] }), r: 0.56, colors: [BLUE, ICE, LILAC, ROSE, PINK, LILAC, BLUE, ICE] }]);
  },
  hook() {
    const s = on(1560, 0, 360, 300, 150);
    return s.draw([{ line: place(spring({ turns: 1.7, r: 0.95, length: 1.7, from: 215 }), { at: s.P(1830, 20), rot: [48, 0, -36] }), r: 0.24, colors: [PINK, LILAC, BLUE, ICE] }]);
  },
  chain() {
    const s = on(0, 270, 1920, 480, 160), tints = [[ICE, BLUE, ICE], [PINK, ROSE, PINK], [ROSE, LILAC, ROSE], [LILAC, VIOLET, LILAC], [VIOLET, BLUE, VIOLET], [BLUE, ICE, BLUE], [ICE, PINK, ICE]];
    return s.draw(tints.map((colors, i) => ({ line: link(1.02, s.P(280 + (i - 1.5) * 453.5 + 226.7, 510), i % 2 ? [48, 0, 0] : [-30, 0, 0], 1.72), closed: true, r: 0.36, colors })));
  },
  'close-up'() {
    const s = on(0, 0, 1920, 1080, 190);
    return s.draw([
      { line: free([s.P(-500, 500, 0), s.P(100, 160, 0.4), s.P(800, -160, 0), s.P(1360, 260, -0.4), s.P(1200, 760, 0), s.P(1700, 1000, 0.6), s.P(2400, 700, 0)]), r: 1.35, colors: [PINK, ROSE, LILAC, VIOLET, BLUE, ICE] },
      { line: free([s.P(-500, 1500, -2.6), s.P(300, 700, -2.6), s.P(900, 900, -2.8), s.P(1500, 300, -3), s.P(2400, 200, -2.6)]), r: 1.6, colors: [ICE, ICE, PINK, ROSE] },
      { code: 'return vec2(p.z + 5.4, clamp(0.5 + p.x / 10.0, 0.0, 1.0));', colors: ['#fbe3ea', '#dccff8', '#b9b3fb'], rimmed: 0 },
    ], {}, { w: 1920, h: 1080, spp: 150, bounces: 4 });
  },
  'corner-low'() {
    const s = on(0, 420, 760, 660, 190);
    return s.draw([{ line: place(spring({ turns: 2.75, r: 1.18, length: 3.9, from: 70 }), { at: s.P(140, 900), rot: [34, 0, -52] }), r: 0.36, colors: [PINK, ICE, BLUE, VIOLET, VIOLET] }]);
  },
  'corner-high'() {
    const s = on(1160, 0, 760, 660, 190);
    return s.draw([{ line: place(spring({ turns: 2.75, r: 1.18, length: 3.9, from: 70 }), { at: s.P(1780, 180), rot: [34, 0, 128] }), r: 0.36, colors: [PINK, ICE, BLUE, VIOLET, VIOLET] }]);
  },
  tail() {
    const s = on(1300, 0, 620, 520, 170);
    return s.draw([{ line: free([s.P(1440, -120, 0), s.P(1460, 60, 0.4), s.P(1560, 300, 0.6), s.P(1760, 180, 0.3), s.P(1640, 0, -0.4), s.P(1560, 180, -0.8), s.P(1740, 440, -0.4), s.P(1980, 300, 0), s.P(2100, 200, 0)]), r: 0.30, colors: [PINK, ROSE, LILAC, VIOLET, BLUE, ICE] }]);
  },
  'bend-left'() {
    const s = on(0, 0, 420, 360, 150);
    return s.draw([{ line: place(spring({ turns: 1.9, r: 1.05, length: 1.9, from: 20 }), { at: s.P(110, 40), rot: [52, 0, 38] }), r: 0.27, colors: [ICE, BLUE, LILAC, PINK] }]);
  },
  roll() {
    const s = on(0, 640, 1920, 440, 170);
    return s.draw([{ line: place(spring({ turns: 11, r: 0.92, length: 13.4, from: 40 }), { at: s.P(960, 960), rot: [0, 24, 90] }), r: 0.27, colors: [VIOLET, BLUE, ICE, PINK, ROSE, LILAC, VIOLET] }]);
  },
  night() {
    const s = on(1000, 0, 920, 1080, 200);
    return s.draw([{ line: free([s.P(1240, 1240, 0), s.P(1300, 1000, 0.2), s.P(1780, 720, 0.7), s.P(1800, 260, 0.4), s.P(1400, 120, 0), s.P(1220, 480, -0.5), s.P(1500, 820, -0.6), s.P(1840, 760, -0.4), s.P(2100, 560, 0)]), r: 0.52, colors: ['#c58ad8', '#8a6cf0', '#6a5cf0', '#7ea2fa', '#a879ea'], rim: '#e4d8ff', rimmed: 0.8 }], {}, { env: DARK });
  },
  ribbon() {
    const s = on(1300, 0, 620, 1080, 200);
    const fold = place(free([[-0.6, 3.6, 0], [0.7, 2.8, 0], [-0.9, 1.7, 0], [1.0, 0.7, 0], [-1.0, -0.4, 0], [0.9, -1.5, 0], [-0.8, -2.6, 0], [0.8, -3.6, 0]], 4), {});
    return s.draw([{ sheet: fold, wide: 0.92, r: 0.09, at: s.P(1680, 540), rot: [16, 46, -7], colors: [ICE, BLUE, VIOLET, LILAC, ROSE, PINK] }]);
  },
  wave() {
    const s = on(0, 360, 1920, 480, 160);
    return s.draw([{ line: place(wave({ length: 15.08, height: 0.92, turns: 2.742, swing: 0.5, from: 46.4 }), { at: s.P(960, 600) }), r: 0.44, colors: [PINK, ROSE, LILAC, VIOLET, BLUE, ICE] }]);
  },
  zigzag() {
    const s = on(0, 0, 900, 1080, 200);
    return s.draw([{ line: free([s.P(300, -260, 0), s.P(560, 60, 0.2), s.P(790, 440, 0.4), s.P(180, 0, 0.1), s.P(60, 300, -0.2), s.P(760, 800, 0.2), s.P(300, 660, -0.3), s.P(-60, 600, -0.6), s.P(160, 880, -0.6), s.P(420, 1200, -0.4)]), r: 0.6, colors: [ROSE, PINK, PINK, LILAC, ROSE, ICE, BLUE] }]);
  },
  'person-1': () => person(`vec3 q = p - vec3(0.0, 0.14, 0.12); float cap = max(length(q) - 0.69, 0.26 - q.y + 0.75 * q.z) * 0.75; return vec2(min(cap - 0.02, length(p - vec3(0.0, 0.98, 0.0)) - 0.27), 0.5);`, ['#f6d3dc', LILAC, VIOLET, VIOLET], ['#f7e4ee', '#cfc6fb']),
  'person-2': () => person(`vec3 q = p - vec3(0.0, 0.16, 0.14); return vec2(max(length(q) - 0.70, 0.22 - q.y + 0.25 * q.z + 0.12 * q.x) * 0.8 - 0.03, 0.5);`, ['#e8c4d8', BLUE, ICE, '#7f8ff5'], ['#dbe9ff', '#c5c2fc']),
  'person-3': () => person(`vec3 q = p - vec3(0.0, -0.05, 0.0); q.y = q.y > 0.0 ? q.y * 0.92 : q.y * 0.80; return vec2(max(length(q) - 0.86, q.z - 0.30 + 0.55 * max(0.5 - q.y, 0.0)) * 0.7 - 0.03, 0.5);`, ['#fbe1e2', PINK, ROSE, '#d39ae6'], ['#fde8ee', '#dccdf9']),
  eight() {
    const s = on(1000, 0, 920, 1080, 200);
    const eight = Array.from({ length: 41 }, (_, i) => { const a = i / 20 * Math.PI, k = 1 + Math.sin(a) ** 2; return [2.9 * Math.cos(a) / k, 3.4 * Math.sin(a) * Math.cos(a) / k, 0.62 * Math.sin(a)]; });
    return s.draw([{ line: place(eight, { at: s.P(1470, 535), rot: [-10, 24, 62], size: 0.83 }), closed: true, r: 0.47, colors: [ICE, BLUE, VIOLET, LILAC, PINK, ROSE, LILAC, BLUE, ICE] }]);
  },
};
