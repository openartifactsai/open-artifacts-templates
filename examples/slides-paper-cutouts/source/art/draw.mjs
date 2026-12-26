#!/usr/bin/env node
/**
 * Cuts the deck's paper: every picture beside this file, with its transparency, which a screenshot could not keep.
 *
 *   node examples/slides-paper-cutouts/source/art/draw.mjs            # all of them, about a minute
 *   node examples/slides-paper-cutouts/source/art/draw.mjs star goat  # only the ones whose name begins so
 *
 * Needs `cwebp`. The same seeds draw the same pictures. `deck-templates.mjs art` does not run it.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canvas, clamp, curve, dice, fbm, fibre, lay, mix, move, noise, oval, save, shear, smooth, snip, strip } from './paper.mjs';

const here = dirname(fileURLToPath(import.meta.url)), only = process.argv.slice(2);
export const paper = { cobalt: '#2b69b8', tomato: '#e0573f', lime: '#cdd36d', powder: '#a5d3ce', pink: '#efbbd2', white: '#f7f4ea', ink: '#1c1c20' };
const TAU = Math.PI * 2, PAD = 34;
const jobs = new Map();

/** A single cut-out: `shape(rnd)` gives polygons (and holes) around 0,0; the picture is made to fit them. */
function cut(name, color, seed, shape, options = {}) {
  jobs.set(name, () => {
    const made = shape(dice(seed)), { polys, holes = [] } = Array.isArray(made) ? { polys: made } : made;
    const all = polys.flat(), x0 = Math.min(...all.map((p) => p[0])) - PAD, y0 = Math.min(...all.map((p) => p[1])) - PAD;
    const w = Math.ceil(Math.max(...all.map((p) => p[0])) - x0 + PAD), h = Math.ceil(Math.max(...all.map((p) => p[1])) - y0 + PAD), to = (p) => move(p, -x0, -y0);
    save(lay(canvas(w, h), { polys: polys.map(to), holes: holes.map(to), color: paper[color], seed, ...options, fold: options.fold && [options.fold[0] - x0, options.fold[1] - y0, options.fold[2]] }), join(here, `${name}.webp`));
    return [w, h];
  });
}

// ---- Shapes ----
const star = (n, R, r, turn = 0) => (rnd) => [shear(Array.from({ length: n * 2 }, (_, i) => { const a = turn - Math.PI / 2 + (i * Math.PI) / n + rnd.of(-0.07, 0.07), k = (i % 2 ? r : R) * rnd.of(0.88, 1.1); return [Math.cos(a) * k, Math.sin(a) * k]; }), rnd)];
const asterisk = (arms, R, w0, w1, turn = 0) => (rnd) => Array.from({ length: arms }, (_, i) => {
  const a = turn + (i / arms) * TAU + rnd.of(-0.16, 0.16), l = R * rnd.of(0.68, 1.12), end = w1 * rnd.of(0.85, 1.25);
  return move(shear([[-w0 * 0.6, -w0 / 2], [l, -end / 2 + rnd.of(-6, 6)], [l + rnd.of(-26, 26), end / 2], [-w0 * 0.6, w0 / 2]], rnd, 1.6), 0, 0, a);
});
const zigzag = (n, step, high, thin, thick) => (rnd) => {
  const at = Array.from({ length: n + 1 }, (_, i) => [i * step * rnd.of(0.9, 1.1) * mix(0.75, 1.25, i / n), (i % 2 ? 1 : -1) * (high / 2) * mix(0.6, 1.3, i / n) * rnd.of(0.85, 1.15) - i * 9]);
  const t = (i) => mix(thin, thick, i / n) * rnd.of(0.9, 1.1);
  return [shear([...at.map(([x, y], i) => [x + (i ? 0 : 10), y - t(i) / 2]), ...at.map(([x, y], i) => [x + (i === n ? -34 : 0), y + t(i) / 2]).reverse()], rnd)];
};
const petals = (n, R, w, turn = 0, core = 0.22) => (rnd) => [
  ...Array.from({ length: n }, (_, i) => {
    const l = R * rnd.of(0.86, 1.1), k = (w / 2) * rnd.of(0.85, 1.12), lean = rnd.of(-0.12, 0.12) * R;
    return move(snip(curve([[0, -k * 0.34], [l * 0.42, -k * 0.86], [l * 0.78, -k + lean * 0.4], [l, -k * 0.35 + lean], [l * 0.98, k * 0.45 + lean], [l * 0.74, k + lean * 0.4], [l * 0.4, k * 0.8], [0, k * 0.34]]), rnd, 44), 0, 0, turn + (i / n) * TAU + rnd.of(-0.1, 0.1));
  }),
  snip(oval(0, 0, R * core), rnd, 30),
];
const chain = (radii, gap, lean = 0) => (rnd) => { let x = 0; return radii.map((r, i) => { const c = snip(oval(x, Math.sin(i * 1.9) * 7 + i * lean, r * rnd.of(0.97, 1.05), r * rnd.of(0.95, 1.04)), rnd, r * 0.42); x += r * gap; return c; }); };
const squiggle = (pts, w0, w1 = w0) => (rnd) => [snip(strip(curve(pts, false, 14), (t) => mix(w0, w1, t) * (1 + 0.1 * Math.sin(t * 9))), rnd, 42, 1.8)];
const arrow = (long, head, w) => (rnd) => [
  shear([[0, -w * 0.42], [long, -w * 0.5], [long + 4, w * 0.5], [6, w * 0.56]], rnd),
  move(shear([[0, -w * 0.5], [head, -w * 0.42], [head * 0.94, w * 0.52], [-w * 0.4, w * 0.5]], rnd), long + w * 0.5, 0, Math.PI * 0.79),
  move(shear([[-w * 0.3, -w * 0.5], [head * 1.06, -w * 0.5], [head, w * 0.42], [0, w * 0.5]], rnd), long + w * 0.4, 0, -Math.PI * 0.79),
];
const lobes = (n, R, w, spread) => (rnd) => [
  ...Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + mix(-spread, spread, i / (n - 1)) + rnd.of(-0.05, 0.05), l = R * mix(1, 0.74, Math.abs((i / (n - 1)) * 2 - 1)) * rnd.of(0.94, 1.06); return snip(oval(Math.cos(a) * l * 0.55, Math.sin(a) * l * 0.55, l * 0.56, w * rnd.of(0.44, 0.54), a), rnd, 40); }),
  snip(oval(0, -R * 0.04, w * 0.62, w * 0.5), rnd, 34),
];
/** A stem with rounded leaves on both sides, as cut for a frieze of seaweed. */
const sprig = (tall, n, leaf) => (rnd) => {
  const sway = (t) => Math.sin(t * 3.1 + 0.4) * tall * 0.05;
  return [snip(strip(Array.from({ length: 30 }, (_, i) => [sway(i / 29), -tall * (i / 29)]), (t) => mix(38, 20, t)), rnd, 60),
    ...Array.from({ length: n }, (_, i) => { const t = mix(0.1, 0.97, i / (n - 1)), side = i % 2 ? 1 : -1, end = i === n - 1, l = leaf * mix(1.1, 0.62, t) * rnd.of(0.9, 1.1), a = -Math.PI / 2 + side * (end ? 0.06 : mix(1.15, 0.6, t)), out = end ? 0.6 : 0.88; return snip(oval(sway(t) + Math.cos(a) * l * out, -tall * t + Math.sin(a) * l * out, l, l * (end ? 0.42 : 0.38), a), rnd, 34); })];
};
const quad = (w, h, off = 6) => (rnd) => [shear([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [x + rnd.of(-off, off), y + rnd.of(-off, off)]), rnd, 1.6)];
const half = (R, squash = 1) => (rnd) => [snip([...oval(0, 0, R, R * squash, 0, 120).filter((p) => p[1] <= 1).sort((a, b) => a[0] - b[0]), [R * 0.9, R * 0.05], [0, R * 0.02], [-R * 0.92, R * 0.03]], rnd, 40, 1)];
const toothed = (w, h, teeth, deep) => (rnd) => {
  const side = (x, dir) => Array.from({ length: teeth * 2 + 1 }, (_, i) => [x + (i % 2 ? -dir * deep * rnd.of(0.7, 1.15) : rnd.of(-8, 8)), -h / 2 + (h * i) / (teeth * 2)]);
  return [shear([...side(-w / 2, -1).reverse(), ...side(w / 2, 1)], rnd, 1.4)];
};
const scallops = (n, r, tall) => (rnd) => [...Array.from({ length: n }, (_, i) => snip(oval(i * r * 1.72, -tall - i * 8 - r * 0.1, r * rnd.of(0.96, 1.08), r * rnd.of(1.05, 1.3)), rnd, r * 0.42)), shear([[-r * 0.96, -tall], [(n - 1) * r * 1.72 + r * 0.98, -tall - (n - 1) * 8], [(n - 1) * r * 1.72 + r * 0.86, 0], [-r * 0.84, 8]], rnd)];

// ---- The scraps: 52 pieces in five colours and white ----
const wave = [[0, 70], [70, -30], [170, -70], [255, 0], [250, 110], [205, 215], [270, 300], [390, 270]];
const hook = [[0, 90], [40, 0], [130, -34], [205, 22], [196, 110], [120, 160], [104, 240]];
cut('star-powder', 'powder', 3, star(5, 190, 78, 0.2), { fold: [0, 0, 1.0] }); cut('star-lime', 'lime', 24, star(5, 150, 66, -0.1)); cut('star-cobalt', 'cobalt', 12, star(5, 120, 56, 0.15));
cut('asterisk-lime', 'lime', 5, asterisk(6, 280, 20, 40, 0.3)); cut('asterisk-tomato', 'tomato', 6, asterisk(7, 230, 17, 34, 0.15)); cut('asterisk-powder', 'powder', 17, asterisk(6, 290, 20, 44, 0.5)); cut('asterisk-pink', 'pink', 18, asterisk(7, 215, 17, 34)); cut('asterisk-white', 'white', 29, asterisk(6, 230, 18, 36, 0.2));
cut('zigzag-cobalt', 'cobalt', 8, zigzag(6, 72, 120, 48, 110), { fold: [250, -20, 1.2] }); cut('zigzag-tomato', 'tomato', 9, zigzag(5, 92, 170, 60, 140)); cut('zigzag-lime', 'lime', 10, zigzag(6, 60, 96, 50, 88)); cut('zigzag-pink', 'pink', 31, zigzag(5, 66, 120, 44, 84));
cut('flower-cobalt', 'cobalt', 11, petals(5, 200, 128, 0.35), { fold: [0, 0, -0.5] }); cut('flower-pink', 'pink', 22, petals(6, 150, 92, 0.2)); cut('flower-tomato', 'tomato', 13, petals(8, 160, 66, 0.1, 0.3)); cut('flower-white', 'white', 41, petals(7, 170, 84, 0));
cut('beads-pink', 'pink', 14, chain([82, 76, 78, 84], 1.62)); cut('beads-cobalt', 'cobalt', 15, chain([60, 64, 58, 62, 66], 1.6, 22)); cut('beads-lime', 'lime', 16, chain([140, 160], 1.12, -190), { fold: [40, -60, 0.6] });
cut('squiggle-lime', 'lime', 20, squiggle(wave.map(([x, y]) => [x * 1.35, y * 1.35]), 46, 56)); cut('squiggle-pink', 'pink', 21, squiggle(wave.map(([x, y]) => [-x * 1.2, y * 1.25]), 50, 44)); cut('squiggle-tomato', 'tomato', 23, squiggle(hook, 44, 36)); cut('squiggle-cobalt', 'cobalt', 34, squiggle(hook.map(([x, y]) => [-x, y]), 40, 44));
cut('crown-tomato', 'tomato', 25, scallops(3, 62, 120));
cut('shell-pink', 'pink', 26, lobes(5, 230, 100, 1.05), { fold: [0, -60, -1.5] }); cut('shell-lime', 'lime', 27, lobes(5, 180, 82, 1.1)); cut('leaves-lime', 'lime', 28, (rnd) => [[-0.5, 1], [0.42, 1.12]].map(([a, k]) => move(snip(curve([[0, 0], [-44, -70], [-40, -150], [6, -214], [46, -140], [40, -60]]), rnd, 44), 0, 0, a, k)));
cut('sprig-cobalt', 'cobalt', 30, sprig(470, 9, 92)); cut('sprig-tomato', 'tomato', 33, sprig(380, 7, 86)); cut('sprig-powder', 'powder', 35, sprig(420, 8, 90));
cut('arrow-cobalt', 'cobalt', 36, arrow(260, 150, 40)); cut('arrow-lime', 'lime', 37, arrow(250, 160, 38)); cut('arrow-pink', 'pink', 38, arrow(250, 140, 38));
cut('moon-powder', 'powder', 39, half(150, 0.86)); cut('moon-tomato', 'tomato', 40, half(130, 0.8));
cut('spark-tomato', 'tomato', 42, star(4, 130, 42, 0.12)); cut('spark-cobalt', 'cobalt', 43, star(4, 130, 40, -0.1));
cut('bolt-powder', 'powder', 44, (rnd) => [shear([[-60, -170], [70, -190], [18, -52], [92, -66], [-54, 190], [-8, 22], [-96, 34]], rnd)]);
cut('fan-cobalt', 'cobalt', 46, (rnd) => [...[-1.18, -0.6, 0, 0.6, 1.18].map((a) => move(shear([[0, -18], [170 * rnd.of(0.85, 1.1), -34], [178, 30], [0, 18]], rnd), 0, 0, a - Math.PI / 2)), shear([[-130, -20], [126, -26], [132, 34], [-124, 40]], rnd)]);
cut('frame-lime', 'lime', 47, (rnd) => ({ polys: [shear([[0, -165], [150, 8], [-6, 170], [-158, -10]], rnd)], holes: [shear([[2, -104], [96, 6], [-6, 112], [-102, -8]], rnd)] }));
cut('ribbon-tomato', 'tomato', 48, toothed(420, 104, 3, 40)); cut('ribbon-lime', 'lime', 49, toothed(440, 116, 3, 42));
cut('strip-pink', 'pink', 50, (rnd) => [shear([[-420, -34], [418, -20], [436, 26], [-424, 34]], rnd)]); cut('strip-powder', 'powder', 51, (rnd) => [shear([[-300, -17], [300, -22], [296, 24], [-304, 16]], rnd)]);
cut('triangle-cobalt', 'cobalt', 53, (rnd) => [shear([[-6, -112], [122, 98], [-118, 108]], rnd)]); cut('pebble-powder', 'powder', 54, (rnd) => [snip(curve([[-110, -40], [-20, -104], [96, -70], [120, 40], [30, 108], [-86, 80]]), rnd, 44)]); cut('pebble-pink', 'pink', 56, (rnd) => [snip(curve([[-90, -60], [30, -92], [104, -10], [60, 92], [-50, 84], [-112, 20]]), rnd, 44)]);
[['pink', 60], ['powder', 61], ['tomato', 62], ['cobalt', 63], ['lime', 64]].forEach(([c, s]) => cut(`scrap-${c}`, c, s, quad(92, 88, 11)));

// ---- Things from the story: several papers glued together ----
/** `make(add, rnd)` calls add(colour, polygons, options) from the lowest paper to the top one. */
function glue(name, w, h, seed, make, quality) {
  jobs.set(name, () => {
    const pic = canvas(w, h), rnd = dice(seed);
    let n = seed * 10;
    make((color, polys, options = {}) => lay(pic, { polys, color: paper[color] ?? color, seed: ++n, lift: 0.4, ...options }), rnd);
    save(pic, join(here, `${name}.webp`), quality);
    return [w, h];
  });
}
const line = (pts, width, rnd, round = true) => snip(strip(round ? curve(pts, false, 10) : pts, width), rnd, 60, 1.2);
/** A lighthouse in mid-step, its hips at (x, y), `k` times its drawn size (about 300 × 900). */
function lighthouse(add, rnd, x, y, k = 1, beam = true) {
  const lean = 0.07, at = (pts, turn = lean) => move(pts, x, y, turn, k), box = (l, t, r, b, off = 3) => at(shear([[l, t], [r, t + rnd.of(-off, off)], [r + rnd.of(-off, off), b], [l + rnd.of(-off, off), b]], rnd, 1.2));
  const wide = (yy) => mix(116, 74, -yy / 430);
  if (beam) add('lime', [at(shear([[0, -486], [640, -690], [640, -420]], rnd))], { lift: 0.8 });
  // Legs, the far one first, and their boots.
  add('cobalt', [at(line([[-44, -30], [-96, 96], [-196, 176]], 50, rnd), 0)]);
  add('ink', [at(shear([[-212, 132], [-166, 176], [-196, 214], [-184, 278], [-222, 290], [-262, 196]], rnd, 1), 0)]);
  add('cobalt', [at(line([[48, -30], [140, 80], [128, 232]], 54, rnd), 0)]);
  add('ink', [at(shear([[98, 214], [160, 212], [162, 248], [230, 262], [236, 292], [98, 294]], rnd, 1), 0)]);
  add('white', [at(shear([[-118, 0], [-74, -430], [74, -430], [118, 0]], rnd, 1.6))], { lift: 1 });
  for (const [t, b] of [[-150, -52], [-344, -250]]) add('tomato', [at(shear([[-wide(t) - 7, t + rnd.of(-5, 5)], [wide(t) + 7, t + rnd.of(-5, 5)], [wide(b) + 8, b + rnd.of(-5, 5)], [-wide(b) - 8, b + rnd.of(-5, 5)]], rnd, 1.4))]);
  add('cobalt', [at(shear([[-36, 1], [-37, -66], [-24, -98], [0, -112], [25, -97], [38, -64], [36, 0]], rnd, 1))]);
  add('ink', [box(-22, -232, 22, -174)]);
  add('lime', [box(-9, -222, 10, -186, 1)], { lift: 0.1 });
  add('lime', [box(-52, -540, 52, -436)]);
  add('white', [at(shear([[0, -526], [10, -500], [36, -490], [11, -480], [0, -452], [-11, -481], [-37, -489], [-10, -500]], rnd, 0.6))], { lift: 0.15 });
  add('cobalt', [box(-104, -452, 104, -424)]);
  add('tomato', [at(shear([[-88, -536], [2, -638], [86, -534]], rnd, 1.4))]);
  add('ink', [at(snip(oval(1, -646, 14), rnd, 14, 0.6))], { lift: 0.2 });
}
/** A goat that has just stopped, facing right; its feet at y. */
function goat(add, rnd, x, y, k = 1) {
  const at = (pts, turn = 0) => move(pts, x, y, turn, k);
  for (const [a, b] of [[-92, -104], [96, 116]]) add('ink', [at(shear([[a - 15, -120], [a + 15, -120], [b + 11, 0], [b - 12, 2]], rnd, 1))]);
  add('white', [at(shear([[-146, -190], [-158, -232], [-204, -286], [-196, -230], [-168, -180]], rnd, 1))]);
  add('white', [at(snip(curve([[-160, -204], [-120, -246], [0, -236], [100, -262], [150, -224], [146, -140], [96, -92], [-20, -102], [-120, -88], [-162, -130]]), rnd, 44))], { lift: 0.8 });
  for (const [a, b] of [[-124, -146], [70, 58]]) add('white', [at(shear([[a - 24, -130], [a + 24, -130], [b + 14, -14], [b - 15, -12]], rnd, 1))]);
  for (const b of [-146, 58]) add('ink', [at(shear([[b - 17, -26], [b + 15, -24], [b + 20, 2], [b - 18, 2]], rnd, 0.8))], { lift: 0.2 });
  for (const s of [0, 1]) add('cobalt', [at(shear(strip(curve([[178 - s * 26, -350], [166 - s * 30, -416], [118 - s * 34, -452], [66 - s * 34, -440]], false, 2), (t) => mix(26, 7, t)), rnd, 0.8))]);
  add('lime', [at(shear([[214, -262], [238, -258], [212, -196]], rnd, 0.8))]);
  add('white', [at(snip(curve([[96, -210], [118, -300], [150, -366], [204, -368], [262, -304], [268, -274], [232, -256], [186, -262], [164, -196]]), rnd, 36))], { lift: 0.8 });
  add('pink', [at(shear([[158, -338], [118, -344], [74, -308], [108, -300], [156, -312]], rnd, 1))]);
  add('ink', [at(snip(oval(204, -322, 8), rnd, 9, 0.4))], { lift: 0.1 });
  add('tomato', [at(shear([[100, -236], [172, -214], [166, -190], [96, -210]], rnd, 1))]);
  add('lime', [at(snip(oval(150, -178, 21), rnd, 16, 0.8))]);
}
function whale(add, rnd, x, y, k = 1) {
  const at = (pts, turn = 0) => move(pts, x, y, turn, k);
  for (const [a, l] of [[-0.62, 96], [-0.2, 128], [0.22, 122], [0.64, 92]]) add('powder', [at(line([[190 + Math.sin(a) * 34, -236 - Math.cos(a) * 34], [190 + Math.sin(a) * (l + 26), -236 - Math.cos(a) * (l + 26)]], (t) => mix(10, 24, t), rnd, false))]);
  add('cobalt', [at(snip(curve([[-330, -190], [-372, -262], [-450, -268], [-392, -196], [-440, -128], [-366, -146], [-310, -158]]), rnd, 40))]);
  add('cobalt', [at(snip(curve([[-338, -178], [-240, -110], [-120, -176], [40, -226], [210, -222], [318, -150], [330, -50], [250, 24], [90, 48], [-90, 34], [-230, -30]]), rnd, 58))], { lift: 1, fold: [x - 60 * k, y - 60 * k, 1.5] });
  add('white', [at(snip(curve([[326, -40], [250, 24], [90, 48], [-70, 36], [20, 0], [180, -14], [280, -44]]), rnd, 50))]);
  for (const s of [0, 1, 2, 3]) add('cobalt', [at(line([[20 + s * 62, 6 - s * 7], [54 + s * 60, 46 - s * 9]], 6, rnd, false))], { lift: 0.05 });
  add('powder', [at(snip(curve([[60, -30], [20, 60], [-50, 112], [-30, 30], [0, -30]]), rnd, 34))], { lift: 0.8 });
  add('white', [at(snip(oval(236, -110, 17), rnd, 13, 0.6))], { lift: 0.2 });
  add('ink', [at(snip(oval(240, -108, 9), rnd, 9, 0.4))], { lift: 0.05 });
}
glue('lighthouse', 760, 1010, 4, (add, rnd) => lighthouse(add, rnd, 300, 690, 1, false));
glue('goat', 560, 540, 7, (add, rnd) => goat(add, rnd, 220, 500, 1.05));
glue('whale', 920, 560, 5, (add, rnd) => whale(add, rnd, 500, 410, 1));
glue('lantern', 420, 620, 6, (add, rnd) => {
  add('ink', [line([[120, 190], [116, 90], [210, 40], [304, 92], [300, 190]], 16, rnd)]);
  add('cobalt', [shear([[150, 128], [272, 130], [330, 196], [92, 194]], rnd)]);
  add('lime', [shear([[112, 190], [310, 192], [322, 500], [100, 498]], rnd)], { lift: 0.8 });
  add('tomato', [snip(curve([[210, 256], [262, 350], [258, 424], [210, 458], [160, 424], [160, 356]]), rnd, 32)]);
  add('white', [snip(curve([[210, 346], [236, 400], [210, 442], [184, 402]]), rnd, 22, 0.8)]);
  for (const x of [112, 306]) add('cobalt', [shear([[x - 12, 186], [x + 12, 186], [x + 14, 506], [x - 12, 506]], rnd, 1)]);
  add('cobalt', [shear([[84, 490], [338, 494], [346, 552], [74, 550]], rnd)], { lift: 0.8 });
});
glue('clock', 560, 640, 8, (add, rnd) => {
  for (const [x, a] of [[150, 0.5], [410, -0.5]]) add('ink', [move(shear([[-16, -10], [16, -10], [14, 96], [-20, 98]], rnd, 1), x, 500, a)]);
  for (const [x, a] of [[146, -0.62], [414, 0.62]]) add('lime', [move(snip([...oval(0, 0, 84, 78).filter((p) => p[1] <= 0).sort((p, q) => p[0] - q[0]), [80, 8], [-80, 8]], rnd, 30, 1), x, 148, a)]);
  add('pink', [snip(oval(280, 330, 218), rnd, 62)], { lift: 1 });
  add('white', [snip(oval(282, 330, 164), rnd, 54)]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = i % 3 ? 138 : 132; add(i % 3 ? 'ink' : 'cobalt', [move(shear([[-4 - (i % 3 ? 0 : 3), -9 - (i % 3 ? 0 : 6)], [4 + (i % 3 ? 0 : 3), -9], [4 + (i % 3 ? 0 : 3), 9 + (i % 3 ? 0 : 5)], [-5, 9]], rnd, 0.5), 282 + Math.sin(a) * r, 330 - Math.cos(a) * r, a)], { lift: 0.05 }); }
  add('cobalt', [move(shear([[-13, 22], [11, 24], [7, -92], [-7, -92]], rnd, 1), 282, 330, -0.95)]);
  add('tomato', [move(shear([[-10, 34], [10, 32], [5, -126], [-6, -124]], rnd, 1), 282, 330, 0.06)]);
  add('ink', [snip(oval(282, 330, 17), rnd, 14, 0.8)], { lift: 0.2 });
});
glue('boat', 620, 620, 9, (add, rnd) => {
  add('ink', [shear([[300, 60], [316, 60], [320, 470], [298, 470]], rnd, 1)]);
  add('lime', [shear([[314, 62], [418, 92], [316, 126]], rnd, 1)]);
  add('white', [shear([[330, 132], [520, 420], [334, 432]], rnd)], { lift: 1 });
  add('pink', [shear([[286, 170], [288, 430], [130, 424]], rnd)], { lift: 1 });
  add('tomato', [snip([[70, 446], [560, 444], [500, 560], [420, 580], [180, 580], [116, 548]].flatMap((p, i, all) => { const q = all[(i + 1) % all.length]; return Array.from({ length: 12 }, (_, t) => [mix(p[0], q[0], t / 12), mix(p[1], q[1], t / 12)]); }), rnd, 70, 1.5)], { lift: 1 });
  add('white', [shear([[96, 474], [534, 470], [526, 492], [104, 496]], rnd, 1)], { lift: 0.2 });
});

// ---- Whole sheets, torn and cut ----
glue('band-tomato', 1920, 470, 70, (add) => add('tomato', [[[-80, 62], [500, 48], [1100, 74], [2000, 52], [2000, 408], [1300, 392], [700, 414], [-80, 396]]], { torn: 14, lift: 1.4 }), 84);
glue('band-lime', 1920, 500, 71, (add) => add('lime', [[[-80, 60], [600, 74], [1200, 50], [2000, 70], [2000, 700], [-80, 700]]], { torn: 14, lift: 1 }), 84);
glue('half-cobalt', 1040, 1080, 72, (add) => add('cobalt', [[[74, -90], [58, 300], [84, 700], [60, 1200], [1200, 1200], [1200, -90]]], { torn: 14, lift: 1.4 }), 84);
glue('half-white', 1014, 1080, 76, (add) => add('white', [[[70, -90], [92, 260], [60, 640], [88, 1200], [1200, 1200], [1200, -90]]], { torn: 12, lift: 1.4 }), 84);
glue('banner', 1240, 380, 73, (add, rnd) => add('white', [move(toothed(1130, 280, 4, 88)(rnd)[0], 612, 184)], { lift: 1.6 }), 88);
glue('sheet', 1280, 760, 74, (add) => add('#f8f5ec', [[[46, 50], [660, 40], [1226, 52], [1232, 700], [600, 712], [44, 702]]], { torn: 10, lift: 1.2 }), 84);

// ---- The big picture: hills at night, with and without somebody on them ----
const hills = (walkers) => (add, rnd) => {
  add('powder', [[[-60, -60], [1200, -60], [1200, 1200], [-60, 1200]]], { ghost: true });
  add('white', [snip(oval(300, 262, 176), rnd, 58)], { lift: 1.2 });
  for (const [x, y, r] of [[120, 520, 26], [560, 96, 30], [880, 190, 34], [92, 88, 22], [960, 470, 22]]) add('white', [move(star(4, r, r * 0.3)(rnd)[0], x, y)], { lift: 0.3 });
  add('pink', [[[-90, 760], [160, 660], [420, 720], [700, 610], [980, 690], [1200, 620], [1200, 1200], [-90, 1200]]], { torn: 12, lift: 1.2 });
  add('lime', [[[-90, 900], [240, 800], [520, 850], [800, 760], [1200, 850], [1200, 1200], [-90, 1200]]], { torn: 12, lift: 1.4 });
  if (walkers) lighthouse(add, rnd, 640, 704, 0.86);
  add('cobalt', [[[-90, 960], [300, 1000], [640, 940], [900, 960], [1200, 900], [1200, 1200], [-90, 1200]]], { torn: 12, lift: 1.4 });
  if (walkers) goat(add, rnd, 214, 1016, 0.62);
  const plant = (x, y, tall, n, leaf, color) => add(color, sprig(tall, n, leaf)(rnd).map((p) => move(p, x, y)), { lift: 0.8 });
  if (!walkers) { plant(250, 1110, 520, 9, 96, 'tomato'); plant(520, 1120, 330, 7, 76, 'pink'); plant(830, 1120, 560, 10, 100, 'white'); } else { plant(960, 1110, 300, 7, 66, 'tomato'); plant(560, 1130, 150, 5, 42, 'pink'); }
};
glue('hills', 1040, 1080, 80, hills(false), 82);
glue('walk', 1040, 1080, 81, hills(true), 82);

/** The grain that lies over every plain field: one dark colour, only its transparency drawn, so it suits any colour under it. */
jobs.set('paper', () => {
  const w = 1440, h = 810, pic = canvas(w, h), rnd = dice(90);
  const creases = Array.from({ length: 9 }, () => { const a = rnd() * TAU; return [rnd() * w, rnd() * h, Math.cos(a), Math.sin(a), rnd.of(120, 420), rnd.of(-1, 1)]; });
  const flecks = Array.from({ length: 230 }, () => [rnd() * w, rnd() * h, rnd.of(0.5, 1.7), rnd.of(0.2, 0.75), rnd() * TAU, rnd.of(1, 3)]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0.02 + 0.05 * (fbm(x / 210, y / 160, 91) - 0.42) + 0.045 * (fbm(x / 7, y / 9, 92, 3) - 0.5) - 0.022 * clamp(fibre(x * 1.1, y * 1.1), -1.5, 1.5) + 0.02 * (noise(x / 1.3, y / 1.3, 93) - 0.5);
    for (const [cx, cy, c, s, long, side] of creases) { const along = (x - cx) * c + (y - cy) * s, off = -(x - cx) * s + (y - cy) * c; if (Math.abs(along) < long && Math.abs(off) < 90) v += 0.02 * side * Math.sign(off) * Math.exp(-Math.abs(off) / 26) * (1 - (along / long) ** 2); }
    pic.px[(y * w + x) * 4 + 3] = clamp(Math.round(clamp(v, 0, 0.16) * 140) / 140);
  }
  for (const [cx, cy, r, dark, a, long] of flecks) for (let y = Math.floor(cy - 6); y <= cy + 6; y++) for (let x = Math.floor(cx - 6); x <= cx + 6; x++) {
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const u = ((x - cx) * Math.cos(a) + (y - cy) * Math.sin(a)) / long, q = -(x - cx) * Math.sin(a) + (y - cy) * Math.cos(a), at = (y * w + x) * 4 + 3;
    pic.px[at] = Math.max(pic.px[at], smooth(r + 0.6, r - 0.6, Math.hypot(u, q)) * dark * 0.55);
  }
  for (let i = 0; i < w * h; i++) { const a = pic.px[i * 4 + 3]; pic.px[i * 4] = 62 * a; pic.px[i * 4 + 1] = 50 * a; pic.px[i * 4 + 2] = 42 * a; }
  save(pic, join(here, 'paper.webp'), 40, 60);
  return [w, h];
});

for (const [name, draw] of jobs) if (!only.length || only.some((o) => name.startsWith(o))) { const [w, h] = draw(); console.log(`${name}.webp ${w}×${h}`); }
