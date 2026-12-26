/* The deck's pictures. Each is laid out in the pixels of its slide: `on(x, y, w, h, unit)` is the picture's box on the
   1920 × 1080 slide and how many pixels one unit (about a palm's width) takes, and P(x, y) is a point of the slide. */
import { apply, arm, hand, scene, thing, turn } from './hands.mjs';

const MATERIALS = `
void material(int m, vec3 p, out Mat a) {
  a.rough = 0.36; a.coat = 0.05; a.under = vec3(0.0); a.glow = vec3(0.0);
  if (m == 1) { a.color = vec3(1.0, 0.50, 0.012); a.under = vec3(0.11, 0.07, 0.02); }        // the glove
  else if (m == 2) { a.color = vec3(0.90, 0.36, 0.30); a.under = vec3(0.10, 0.05, 0.04); }    // the arm
  else if (m == 3) { a.color = vec3(0.84, 0.83, 0.82); a.rough = 0.3; a.under = vec3(0.03); } // white parts
  else if (m == 4) { a.color = vec3(0.022, 0.022, 0.026); a.rough = 0.32; }                   // black parts
  else if (m == 5) { a.color = vec3(0.40); a.coat = 0.0; a.glow = vec3(0.52); }               // a lit screen
  else if (m == 6) { a.color = vec3(0.10, 0.10, 0.11); a.rough = 0.4; }                       // the magnet
  else if (m == 7) { a.color = vec3(1.0, 0.62, 0.05); a.glow = vec3(0.65, 0.33, 0.0); }       // the flame
  else { a.color = vec3(0.90, 0.30, 0.24); a.under = vec3(0.05); }                            // the bell's inside
}`;
const LIGHT = {
  floor: [0.30, 0.25, 0.23], top: [0.52, 0.54, 0.60],
  lamps: [
    { dir: [-0.6, 0.85, 0.55], size: 27, soft: 9, color: [6.2, 5.9, 5.5] },
    { dir: [0.95, 0.30, 0.05], size: 22, soft: 9, color: [2.2, 2.2, 2.4] },
  ],
};
const DENSITY = 1.25;
function on(x, y, w, h, unit) {
  const P = (px, py, z = 0) => [(px - x - w / 2) / unit, (y + h / 2 - py) / unit, z];
  return { P, U: unit, draw: (parts, more = {}) => ({ w: Math.round(w * DENSITY), h: Math.round(h * DENSITY), spp: 420, exposure: 1.25, bounces: 6, env: LIGHT, view: { width: w / unit, dist: 16 }, glsl: scene(parts) + MATERIALS, ...more }) };
}

/** A phone whose screen lies in the picture's plane, so that words of the slide can stand on it. In pixels. */
const phone = (id, { P, U }, x, y, w, h) => thing(id, `
  vec2 q = abs(p.xy) - vec2(${(w / 2 / U).toFixed(4)}, ${(h / 2 / U).toFixed(4)}) + 0.20; float flat2 = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.20;
  vec2 e = vec2(flat2, abs(p.z + 0.08) - 0.08) + 0.05;
  return vec2(min(max(e.x, e.y), 0.0) + length(max(e, 0.0)) - 0.05, p.z > -0.02 && flat2 < -0.045 ? 5.0 : 4.0);`, { at: P(x, y) });

const n = (x) => Number(x).toFixed(4);
const horseshoe = (id, place) => thing(id, `
  float side = (p.y < 0.0 ? length(p.xy) : abs(p.x)) - 0.62;
  vec3 q = vec3(abs(side) - 0.20, p.y - 0.98, abs(p.z) - 0.17) + 0.05;
  return vec2(length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.05, p.y > 0.58 ? 3.0 : 6.0);`, { reach: 1.4, ...place });
const coin = (id, place) => thing(id, `
  vec3 c = p.xzy; float d = drum(c, 0.74, 0.11, 0.05);
  d = smax(d, -drum(vec3(c.x, abs(c.y) - 0.13, c.z), 0.60, 0.06, 0.02), 0.03);
  // The sign: two bows and a bar, raised from the face.
  vec2 u = p.xy; float s = u.y > 0.0 ? 1.0 : -1.0; vec2 g = vec2(u.x * s, abs(u.y)) - vec2(0.0, 0.135);
  float a = atan(g.y, g.x), bow = abs(length(g) - 0.135);
  if (a < -1.5707963 || a > 2.9 || a < 0.0) { if (!(g.x <= 0.0 || a > 0.35)) bow = length(g - 0.135 * vec2(cos(0.35), sin(0.35))); }
  bow = min(bow, 1e3) - 0.052;
  float bar = max(abs(u.x) - 0.042, abs(u.y) - 0.40);
  float mark = min(bow, bar);
  vec2 e = vec2(mark, abs(p.z) - 0.115) + 0.018;
  float sign2 = min(max(e.x, e.y), 0.0) + length(max(e, 0.0)) - 0.018;
  return sign2 < d ? vec2(sign2, 3.0) : vec2(d, 1.0);`, { reach: 0.9, ...place });
const rocket = (id, place) => thing(id, `
  // Two arcs turned round the axis.
  vec2 v = vec2(length(p.xz), abs(p.y + 0.02)); float r = 1.08, w = 0.40, k = 0.5 * (r * r - w * w) / w;
  vec3 t = r * v.x < k * (v.y - r) ? vec3(0.0, r, 0.0) : vec3(-k, 0.0, k + w);
  float body = length(v - t.xy) - t.z - 0.05;
  body = smax(body, -(p.y + 0.74), 0.05);
  float m = p.y > 0.52 ? 1.0 : 3.0;
  body += 0.012 * smoothstep(0.022, 0.0, abs(p.y - 0.52));
  vec2 d = vec2(body, m);
  float neck = drum(p - vec3(0,-0.78,0), 0.25, 0.11, 0.04); if (neck < d.x) d = vec2(neck, 4.0);
  // Four fins, a quarter turn apart.
  vec3 q = p; q.xz = mat2(0.924, -0.383, 0.383, 0.924) * q.xz;
  q.xz = abs(q.x) > abs(q.z) ? vec2(abs(q.x), q.z * sign(q.x)) : vec2(abs(q.z), -q.x * sign(q.z));
  float fin = smin(cone(q, vec3(0.36,-0.36,0), vec3(0.62,-0.62,0), 0.12, 0.12), cone(q, vec3(0.62,-0.62,0), vec3(0.64,-0.98,0), 0.12, 0.075), 0.08);
  fin = smax(fin, abs(q.z) - 0.085, 0.05);
  if (fin < d.x) d = vec2(fin, 1.0);
  // The porthole.
  vec3 o = p - vec3(0.0, 0.20, 0.425); o = vec3(o.x, o.z * 0.991 + o.y * 0.134, o.y * 0.991 - o.z * 0.134);
  float rim = ring(o, 0.185, 0.05); if (rim < d.x) d = vec2(rim, 1.0);
  float glass = length(o * vec3(1.0, 2.2, 1.0)) - 0.17; glass *= 0.45; if (glass < d.x) d = vec2(glass, 4.0);
  float fire = smin(cone(p, vec3(0,-0.98,0), vec3(0,-1.10,0), 0.17, 0.15), cone(p, vec3(0,-1.10,0), vec3(0,-1.36,0), 0.15, 0.03), 0.06);
  if (fire < d.x) d = vec2(fire, 7.0);
  return d;`, { reach: 1.6, ...place });
const megaphone = (id, place) => thing(id, `
  // The bell opens towards +x, the handle hangs down from the middle.
  vec3 q = vec3(p.y, p.x, p.z); float y = q.y, r = length(q.xz), flare = 0.19 + 0.44 * pow(clamp((y + 0.62) / 1.62, 0.0, 1.0), 1.8);
  float shell = (abs(r - flare) - 0.035) * 0.80; shell = smax(shell, abs(y - 0.18) - 0.82, 0.03);
  vec2 d = vec2(shell, r < flare ? 8.0 : 3.0);
  float lip = ring(q - vec3(0, 1.0, 0), 0.635, 0.065); if (lip < d.x) d = vec2(lip, 4.0);
  float back = drum(q - vec3(0,-0.72,0), 0.27, 0.17, 0.07); if (back < d.x) d = vec2(back, 4.0);
  float plug = drum(q - vec3(0,-0.38,0), 0.20, 0.20, 0.04); if (plug < d.x) d = vec2(plug, 8.0);
  float grip = cone(p, vec3(-0.10,-0.22,0.0), vec3(-0.10,-1.26,0.0), 0.15, 0.145); if (grip < d.x) d = vec2(grip, 4.0);
  return d;`, { reach: 1.5, ...place });
/** A card that the slide draws: x, y, w, h in pixels, r its corner. It hides what is behind it and takes the shadow. */
const card = (id, { P, U }, x, y, w, h, r) => thing(id, `
  vec2 q = abs(p.xy) - vec2(${n(w / 2 / U)}, ${n(h / 2 / U)}) + ${n(r / U)};
  vec2 e = vec2(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - ${n(r / U)}, abs(p.z + 0.02) - 0.02);
  return vec2(min(max(e.x, e.y), 0.0) + length(max(e, 0.0)), 9.0);`, { at: P(x + w / 2, y + h / 2) });

export const SCENES = {
  cover() {
    const s = on(1000, 60, 920, 960, 300), ph = phone(0, s, 1392, 516, 372, 776);
    const h = hand(0, { pose: 'slab', flip: true, at: s.P(1668, 640, -0.52), rot: [0, 0, 80], size: 1.1 });
    return s.draw([ph, h, arm(0, h, [s.P(1960, 760, -0.6), s.P(2200, 780, -0.6)])]);
  },
  demo() {
    const s = on(0, 60, 1240, 1020, 290), ph = phone(0, s, 528, 516, 360, 750);
    const h = hand(0, { pose: 'slab', at: s.P(262, 560, -0.52), rot: [0, 0, -80], size: 1.08 });
    const t = hand(1, { pose: 'point', at: s.P(812, 890, 0.80), rot: [-24, 0, 36], size: 1.05 });
    return s.draw([ph, h, arm(0, h, [s.P(40, 640, -0.6), s.P(-200, 700, -0.6)]), t, arm(1, t, [s.P(960, 1140, 1.0), s.P(1060, 1400, 1.0)])]);
  },
  down() {
    const s = on(860, 0, 1060, 1080, 215);
    const h = hand(0, { pose: 'up', at: s.P(1220, 240), rot: [0, 35, 90], size: 1.05 });
    return s.draw([h, arm(0, h, [s.P(1640, 180, 0), s.P(1850, 400, -0.1), s.P(1800, 760, -0.3), s.P(1360, 830, -0.1), s.P(1270, 500, 0.25), s.P(1640, 420, 0.45), s.P(1700, 800, 0.4), s.P(1500, 1010, 0.2), s.P(1330, 1300, 0)])]);
  },
  up() {
    const s = on(0, 60, 1000, 960, 230);
    const h = hand(0, { pose: 'up', at: s.P(640, 640), rot: [0, 35, -90], size: 1.1 });
    return s.draw([h, arm(0, h, [s.P(300, 640, 0), s.P(80, 480, -0.1), s.P(180, 170, -0.2), s.P(460, 220, 0), s.P(500, 560, 0.3), s.P(320, 840, 0.4), s.P(20, 850, 0.2), s.P(-200, 840, 0)])]);
  },
  features() {
    const s = on(620, 60, 680, 1020, 330);
    const h = hand(0, { pose: 'open', at: s.P(960, 720), size: 1 });
    return s.draw([h, arm(0, h, [s.P(960, 1100), s.P(960, 1300)])]);
  },
  'corner-low'() {
    const s = on(0, 520, 800, 560, 250);
    const h = hand(0, { pose: 'corner', at: s.P(330, 880), rot: [0, 0, -90], size: 1.05 });
    return s.draw([h, arm(0, h, [s.P(0, 880), s.P(-200, 880)])]);
  },
  'corner-high'() {
    const s = on(1120, 0, 800, 560, 250);
    const h = hand(0, { pose: 'corner', at: s.P(1590, 200), rot: [0, 0, 90], size: 1.05 });
    return s.draw([h, arm(0, h, [s.P(1920, 200), s.P(2100, 200)])]);
  },
  magnet() {
    const s = on(980, 100, 940, 880, 270);
    const h = hand(0, { pose: 'grip', flip: true, at: s.P(1680, 560, -0.45), rot: [0, 0, 80], size: 1.1 });
    return s.draw([horseshoe(0, { at: h.place([0, 0.50, 0.44]), rot: [0, -14, 82], size: 1.15 }), h, arm(0, h, [s.P(1960, 640, -0.5), s.P(2200, 660, -0.5)])]);
  },
  coin() {
    const s = on(0, 60, 1860, 1020, 250);
    const h = hand(0, { pose: 'cup', at: s.P(1240, 800, 0), rot: { up: [1, -0.04, 0], face: [0, 1, 0.42] }, size: 1.2 });
    return s.draw([coin(0, { at: s.P(1480, 330, 0.2), rot: [6, -22, 8], size: 1.05 }), h, arm(0, h, [s.P(800, 830, 0), s.P(400, 850, 0), s.P(-300, 800, 0)])]);
  },
  rocket() {
    const s = on(1000, 0, 920, 1080, 225);
    const h = hand(0, { pose: 'cup', flip: true, at: s.P(1520, 850, 0), rot: { up: [-1, -0.04, 0], face: [0, 1, 0.42] }, size: 1.1 });
    return s.draw([rocket(0, { at: s.P(1300, 390, 0.2), rot: [4, -16, -6], size: 1.12 }), h, arm(0, h, [s.P(1870, 800, 0), s.P(1880, 500, 0), s.P(1740, 260, 0.2), s.P(1520, 330, 0.1), s.P(1560, 620, -0.3), s.P(1830, 480, -0.4), s.P(1760, 120, -0.3), s.P(1740, -200, 0)])]);
  },
  megaphone() {
    const s = on(0, 60, 1100, 1020, 260);
    const h = hand(0, { pose: 'grip', at: s.P(330, 800, 0), rot: [0, 28, -84], size: 1.15 });
    const m = turn([0, 16, 10]), hold = h.place([0, 0.52, 0.42]), low = apply(m, [-0.10 * 1.15, -0.74 * 1.15, 0]);
    return s.draw([megaphone(0, { at: hold.map((x, i) => x - low[i]), rot: [0, 16, 10], size: 1.15 }), h, arm(0, h, [s.P(60, 850, 0), s.P(-200, 860, 0)])]);
  },
  hold() {
    const s = on(1180, 300, 740, 560, 260);
    const h = hand(0, { pose: 'clamp', flip: true, at: s.P(1640, 560, -0.30), rot: [0, 0, 86], size: 1.1 });
    return s.draw([card(0, s, 112, 260, 1300, 660, 44), h, arm(0, h, [s.P(1940, 590, -0.3), s.P(2200, 600, -0.3)])], { env: { ...LIGHT, hold: 0.5 } });
  },
  wave() {
    const s = on(1000, 60, 920, 1020, 330);
    const h = hand(0, { pose: 'open', flip: true, at: s.P(1450, 760), rot: [0, 0, -14], size: 1.1 });
    return s.draw([h, arm(0, h, [s.P(1390, 1300), s.P(1500, 1600)])]);
  },
  here() {
    const s = on(0, 180, 960, 840, 270);
    const h = hand(0, { pose: 'point', at: s.P(560, 640), rot: [0, 24, -52], size: 1.08 });
    return s.draw([h, arm(0, h, [s.P(330, 850), s.P(60, 900), s.P(-250, 880)])]);
  },
  there() {
    const s = on(1200, 280, 720, 460, 230);
    const h = hand(0, { pose: 'point', flip: true, at: s.P(1600, 520), rot: [0, -24, 86], size: 1.08 });
    return s.draw([h, arm(0, h, [s.P(1880, 580), s.P(2100, 660)])]);
  },
  hammer() {
    const s = on(0, 0, 200, 200, 80);
    return s.draw([thing(0, `
      vec2 d = vec2(cone(p, vec3(0,-1.0,0), vec3(0,0.55,0), 0.17, 0.12), 1.0);
      vec3 q = vec3(p.y - 0.62, p.x, p.z);
      float head = drum(q, 0.36, 0.60, 0.10); if (head < d.x) d = vec2(head, 6.0);
      float band = drum(q, 0.385, 0.17, 0.05); if (band < d.x) d = vec2(band, 3.0);
      return d;`, { rot: [0, -24, -34] })]);
  },
  brush() {
    const s = on(0, 0, 200, 200, 80);
    return s.draw([thing(0, `
      vec2 d = vec2(smin(cone(p, vec3(0,-1.10,0), vec3(0,-0.35,0), 0.12, 0.17), box(p - vec3(0,-0.02,0), vec3(0.36,0.16,0.15), 0.08), 0.22), 1.0);
      float band = box(p - vec3(0,0.26,0), vec3(0.42,0.16,0.18), 0.05); if (band < d.x) d = vec2(band, 3.0);
      float hair = box(p - vec3(0,0.70,0), vec3(0.40 + 0.05 * (p.y - 0.5),0.36,0.17), 0.09); if (hair < d.x) d = vec2(hair, 2.0);
      return d;`, { rot: [0, -24, -34] })]);
  },
  ladder() {
    const s = on(0, 0, 200, 200, 80);
    return s.draw([thing(0, `
      vec3 q = vec3(abs(p.x) - 0.42 - 0.06 * (0.0 - p.y), p.y, p.z);
      vec2 d = vec2(box(q, vec3(0.10, 1.08, 0.11), 0.06) * 0.98, 2.0);
      float y = clamp(floor(p.y / 0.46 + 0.5), -2.0, 2.0) * 0.46;
      float rung = cone(vec3(p.x, p.y - y, p.z), vec3(-0.36,0,0), vec3(0.36,0,0), 0.075, 0.075); if (rung < d.x) d = vec2(rung, 1.0);
      return d;`, { rot: [0, -28, -14] })]);
  },
};
for (const [name, pose] of [['one', 'point'], ['two', 'two'], ['three', 'three']]) SCENES[name] = () => {
  const s = on(0, 0, 300, 390, 158);
  const h = hand(0, { pose, at: s.P(146, 286), rot: [0, 12, 0], size: 1 });
  return s.draw([h, arm(0, h, [s.P(150, 420), s.P(150, 600)])]);
};
