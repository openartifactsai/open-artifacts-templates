/* One hand with a table of poses, written out as signed distance code for tracer.js.
   A hand is drawn in its own space: the wrist at the origin, the fingers up (+y), the palm towards +z, the thumb on
   the -x side, the palm about 1 wide. Three fingers and a thumb, as toy hands have. */
const f = (n) => { const s = (+n).toFixed(5); return s; };
export const v3 = (a) => `vec3(${a.map(f).join(',')})`;
const rad = (d) => d * Math.PI / 180;
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, s) => a.map((x) => x * s);
const len = (a) => Math.hypot(...a);
const unit = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Rows of the rotation that takes a shape's own space to the scene: a turn about x, then y, then z, in degrees; or
    `{ up, face }`, the ways its +y and its +z (a hand's fingers and its palm) are to look. */
export function turn(rot) {
  if (rot.up) {
    const u = unit(rot.up), x = unit(cross(u, rot.face)), z = cross(x, u);
    return [0, 1, 2].map((i) => [x[i], u[i], z[i]]);
  }
  const [x, y, z] = rot;
  const [a, b, c] = [rad(x), rad(y), rad(z)];
  const [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  return [
    [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa],
    [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa],
    [-sb, cb * sa, cb * ca],
  ];
}
export const apply = (r, p) => r.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);

/** The shapes every scene can use. */
export const SHAPES = `
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * h * k / 6.0; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
// Two digits of one palm. Where either is still the palm there is nothing to blend, and blending would leave a small step.
float join(float a, float b, float palm) { return smin(a, b, max(0.0005, 0.03 * smoothstep(0.0, 0.05, palm - max(a, b)))); }
float cone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 ba = b - a, pa = p - a; float l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1.0 / l2;
  float y = dot(pa, ba), z = y - l2; vec3 xx = pa * l2 - ba * y; float x2 = dot(xx, xx), y2 = y * y * l2, z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
// A round drum standing along y: half height h, radius r, edge e.
float drum(vec3 p, float r, float h, float e) { vec2 d = vec2(length(p.xz) - r + e, abs(p.y) - h + e); return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - e; }
float ring(vec3 p, float r, float e) { return length(vec2(length(p.xz) - r, p.y)) - e; }
float bend(vec3 pos, vec3 A, vec3 B, vec3 C) {
  vec3 a = B - A, b = A - 2.0 * B + C, c = a * 2.0, d = A - pos;
  float bb = dot(b, b);
  if (bb < 1e-6) { vec3 e = C - A; float t = clamp(-dot(d, e) / dot(e, e), 0.0, 1.0); return length(d + e * t); }
  float kk = 1.0 / bb, kx = kk * dot(a, b), ky = kk * (2.0 * dot(a, a) + dot(d, b)) / 3.0, kz = kk * dot(d, a);
  float p = ky - kx * kx, p3 = p * p * p, q = kx * (2.0 * kx * kx - 3.0 * ky) + kz, h = q * q + 4.0 * p3;
  if (h >= 0.0) {
    h = sqrt(h); vec2 x = (vec2(h, -h) - q) * 0.5, uv = sign(x) * pow(abs(x), vec2(1.0 / 3.0));
    float t = clamp(uv.x + uv.y - kx, 0.0, 1.0); vec3 g = d + (c + b * t) * t; return length(g);
  }
  float z = sqrt(-p), v = acos(clamp(q / (p * z * 2.0), -1.0, 1.0)) / 3.0, m = cos(v), n = sin(v) * 1.732050808;
  vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0.0, 1.0);
  vec3 g = d + (c + b * t.x) * t.x, e = d + (c + b * t.y) * t.y; return sqrt(min(dot(g, g), dot(e, e)));
}
`;

const FINGERS = [
  { at: [-0.36, 0.56, 0.0], l: [0.34, 0.25, 0.20], r: [0.195, 0.190, 0.186, 0.182], lean: 5 },
  { at: [0.0, 0.63, 0.0], l: [0.37, 0.27, 0.21], r: [0.198, 0.194, 0.190, 0.186], lean: 0 },
  { at: [0.355, 0.54, -0.01], l: [0.30, 0.22, 0.18], r: [0.188, 0.182, 0.176, 0.172], lean: -6 },
];
const OPEN = [6, 9, 8], OUT = [3, 5, 5], FIST = [78, 96, 74];
const TUCKED = [[-0.31, 0.14, 0.12], [-0.44, 0.38, 0.46], [0.00, 0.42, 0.66]];
/** Each finger's three bends in degrees and its lean to the side; the thumb as three points. */
export const POSES = {
  open: { bend: [OPEN, OPEN, OPEN], lean: [14, 0, -16], thumb: [[-0.28, 0.10, 0.08], [-0.60, 0.34, 0.18], [-0.80, 0.60, 0.20]] },
  up: { bend: [FIST, FIST, FIST], thumb: [[-0.28, 0.16, 0.10], [-0.64, 0.33, 0.16], [-1.04, 0.38, 0.12]] },
  point: { bend: [OUT, FIST, FIST], lean: [2, 0, 0], thumb: TUCKED },
  corner: { bend: [OUT, FIST, FIST], thumb: [[-0.28, 0.16, 0.08], [-0.66, 0.31, 0.12], [-1.03, 0.35, 0.08]] },
  two: { bend: [OUT, OUT, FIST], lean: [10, -10, 0], thumb: [[-0.31, 0.14, 0.12], [-0.42, 0.40, 0.44], [0.10, 0.48, 0.62]] },
  // Behind a slab: the fingers come round its far edge, the thumb lies along the near one.
  slab: { bend: [[-6, 68, 72], [-6, 68, 72], [-6, 68, 72]], l: [[0.96, 0.54, 0.24], [0.86, 0.56, 0.26], [0.90, 0.52, 0.22]], lean: [5, 0, -6], thumb: [[-0.26, 0.10, 0.16], [-0.68, 0.20, 0.44], [-1.10, 0.37, 0.54]] },
  // Round a bar that lies along x at y 0.52, z 0.42.
  grip: { bend: [[40, 58, 60], [40, 58, 60], [40, 58, 60]], thumb: [[-0.30, 0.14, 0.12], [-0.56, 0.36, 0.44], [-0.40, 0.66, 0.78]] },
  // A sheet between the thumb, in front, and the fingers behind it.
  clamp: { bend: [[-4, 0, 2], [-4, 0, 2], [-4, 0, 2]], lean: [6, 0, -6], thumb: [[-0.24, 0.10, 0.22], [-0.26, 0.42, 0.62], [-0.16, 0.86, 0.66]] },
  // Something rests in it.
  cup: { bend: [[14, 22, 26], [10, 20, 26], [16, 24, 28]], lean: [8, 0, -10], thumb: [[-0.26, 0.10, 0.12], [-0.50, 0.30, 0.40], [-0.54, 0.52, 0.70]] },
  three: { bend: [OUT, OUT, OUT], lean: [14, 0, -15], thumb: [[-0.31, 0.12, 0.12], [-0.44, 0.34, 0.40], [0.00, 0.40, 0.50]] },
};

/** One hand: `at` is the wrist, `rot` its turn, `flip` a left hand for a right one. Returns its code and where the arm starts. */
export function hand(id, { pose, at = [0, 0, 0], rot = [0, 0, 0], size = 1, flip = false, cuff = true, mat = 1 }) {
  const shape = typeof pose === 'string' ? POSES[pose] : pose;
  const digits = shape.bend.map((bends, i) => {
    const g = FINGERS[i], lean = rad(-(shape.lean?.[i] ?? 0) - g.lean);
    let a = 0, p = g.at;
    const pts = [p];
    bends.forEach((b, j) => {
      a += rad(b);
      const l = shape.l?.[i]?.[j] ?? g.l[j];
      p = add(p, [Math.sin(lean) * Math.cos(a) * l, Math.cos(lean) * Math.cos(a) * l, Math.sin(a) * l]);
      pts.push(p);
    });
    return { pts, r: g.r, bends };
  });
  const t = shape.thumb, tr = shape.thumbR ?? [0.26, 0.20, 0.182];
  const lines = [];
  // The palm: three bones from the wrist to the knuckles.
  lines.push(`float palm = cone(p, vec3(-0.12,0.02,0.0), vec3(-0.33,0.48,0.0), 0.29, 0.25);`);
  lines.push(`palm = smin(palm, cone(p, vec3(0.0,0.0,0.0), vec3(0.0,0.52,-0.01), 0.30, 0.26), 0.24);`);
  lines.push(`palm = smin(palm, cone(p, vec3(0.12,0.02,0.0), vec3(0.32,0.46,-0.01), 0.29, 0.245), 0.24);`);
  lines.push(`float d = 1e3, e, g;`);
  // A finger melts into the palm at its root and only touches it farther out, so a bent one keeps its crease.
  digits.forEach(({ pts, r, bends }, i) => {
    const bent = (a) => f(0.004 + 0.05 * Math.min(1, a / 80));
    lines.push(`e = cone(p, ${v3(pts[0])}, ${v3(pts[1])}, ${f(r[0])}, ${f(r[1])});`);
    lines.push(`g = smin(cone(p, ${v3(pts[1])}, ${v3(pts[2])}, ${f(r[1])}, ${f(r[2])}), cone(p, ${v3(pts[2])}, ${v3(pts[3])}, ${f(r[2])}, ${f(r[3])}), ${bent(bends[2])});`);
    lines.push(`e = smin(e, g, ${bent(bends[1])});`);
    lines.push(`e = smin(palm, e, mix(0.17, 0.03, smoothstep(0.16, 0.42, length(p - ${v3(pts[0])}))));`);
    lines.push(i ? `d = join(d, e, palm);` : `d = e;`);
  });
  const [u, w] = [unit(sub(t[1], t[0])), unit(sub(t[2], t[1]))], fold = Math.acos(Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2])) * 180 / Math.PI;
  lines.push(`e = smin(cone(p, ${v3(t[0])}, ${v3(t[1])}, ${f(tr[0])}, ${f(tr[1])}), cone(p, ${v3(t[1])}, ${v3(t[2])}, ${f(tr[1])}, ${f(tr[2])}), ${f(0.004 + 0.08 * Math.min(1, fold / 80))});`);
  lines.push(`e = smin(palm, e, mix(0.26, 0.03, smoothstep(0.20, 0.60, length(p - ${v3(t[0])}))));`);
  lines.push(`d = join(d, e, palm);`);
  if (cuff) lines.push(`vec3 c = p - vec3(0.0,-0.33,0.0); c.z *= 1.10; d = smin(d, drum(c, 0.425 + 0.035 * cos(c.y * 5.5), 0.23, 0.15) * 0.9, 0.03);`);
  const r = turn(rot), m = flip ? -1 : 1;
  // Scene to hand: the turn undone, then the mirror.
  const rows = [0, 1, 2].map((c) => [r[0][c], r[1][c], r[2][c]]);
  const code = `float hand${id}(vec3 w) {
  vec3 p = (w - ${v3(at)}) / ${f(size)};
  p = vec3(${rows.map((row, i) => `${i === 0 ? f(m) + ' * ' : ''}dot(p, ${v3(row)})`).join(', ')});
  float far = length(p - vec3(0.0,0.45,0.1)) - 1.75; if (far > 0.5) return far * ${f(size)};
  ${lines.join('\n  ')}
  return d * ${f(size)};
}`;
  const place = (q) => add(at, apply(r, mul([q[0] * m, q[1], q[2]], size)));
  return { code, call: `hand${id}(p)`, mat, wrist: place([0, -0.36, 0]), away: sub(place([0, -1, 0]), at), place, digits, size };
}

/** A tube through points, smooth all along: a uniform B-spline, one bend per piece, each piece skipped when far. */
export function tube(id, points, r, mat = 2, r2 = r) {
  const pieces = [];
  for (let i = 0; i + 2 < points.length; i++) {
    const a = i === 0 ? points[0] : mul(add(points[i], points[i + 1]), 0.5);
    const c = i + 3 === points.length ? points[i + 2] : mul(add(points[i + 1], points[i + 2]), 0.5);
    pieces.push([a, points[i + 1], c]);
  }
  const lines = pieces.map(([a, b, c]) => {
    const mid = mul(add(add(a, b), c), 1 / 3), reach = Math.max(len(sub(a, mid)), len(sub(b, mid)), len(sub(c, mid)));
    return `if (length(p - ${v3(mid)}) - ${f(reach)} < d) d = min(d, bend(p, ${v3(a)}, ${v3(b)}, ${v3(c)}));`;
  });
  return { code: `float tube${id}(vec3 p) {\n  float d = 1e3;\n  ${lines.join('\n  ')}\n  return d - ${f(r)};\n}`, call: `tube${id}(p)`, mat };
}
/** A smooth curve (a cubic B-spline) drawn towards the points given, starting and ending on the first and the last. */
export function smooth(through, step = 3) {
  const first = through[0], last = through[through.length - 1], c = [first, first, ...through, last, last], out = [];
  for (let i = 0; i + 3 < c.length; i++) for (let j = 0; j < step; j++) {
    const t = j / step, w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t ** 2 + 4, -3 * t ** 3 + 3 * t ** 2 + 3 * t + 1, t ** 3];
    out.push(first.map((_, k) => w.reduce((n, x, q) => n + x * c[i + q][k], 0) / 6));
  }
  out.push(last);
  return out;
}
/** An arm from a hand's cuff, drawn towards the points given. */
export function arm(id, from, through, r = 0.2) {
  const s = from.size, out = unit(from.away);
  return tube(id, smooth([from.wrist, add(from.wrist, mul(out, 0.6 * s)), ...through]), r * s, 2);
}

/** Something of the scene's own, in its own space: `body` works out and returns a vec2 (distance, material) from `vec3 p`. */
export function thing(id, body, { at = [0, 0, 0], rot = [0, 0, 0], size = 1, reach = 0 } = {}) {
  const r = turn(rot), rows = [0, 1, 2].map((c) => [r[0][c], r[1][c], r[2][c]]);
  return { code: `vec2 thing${id}(vec3 scenePoint) {
  vec3 p = (scenePoint - ${v3(at)}) / ${f(size)};
  ${reach ? `float far = length(p) - ${f(reach)}; if (far > 0.5) return vec2(far, 0.0);` : ''}
  p = vec3(${rows.map((row) => `dot(p, ${v3(row)})`).join(', ')});
  ${body}
}`, both: `thing${id}(p)`, size, place: (q) => add(at, apply(r, mul(q, size))) };
}
/** The scene's `map`: every part with its material. `extra` is code of the scene's own, `calls` pairs [expression, material]. */
export function scene(parts, extra = '', calls = []) {
  const all = [...parts.filter((p) => p.call).map((p) => [p.call, p.mat]), ...calls], both = parts.filter((p) => p.both);
  return `${SHAPES}
${parts.map((p) => p.code).join('\n')}
${extra}
vec2 map(vec3 p) {
  vec2 d = vec2(1e3, 0.0); float e;
  ${all.map(([call, mat]) => `e = ${call}; if (e < d.x) d = vec2(e, ${f(mat)});`).join('\n  ')}
  ${both.length ? 'vec2 s;' : ''}
  ${both.map((p) => `s = ${p.both}; s.x *= ${f(p.size)}; if (s.x < d.x) d = s;`).join('\n  ')}
  return d;
}`;
}
