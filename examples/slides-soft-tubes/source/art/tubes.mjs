/* Curves in space, and the thick soft tubes drawn along them, written out as signed distance code for tracer.js. */
const f = (n) => (+n).toFixed(5);
export const v3 = (a) => `vec3(${a.map(f).join(',')})`;
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, s) => a.map((x) => x * s);
const len = (a) => Math.hypot(...a);
const rad = (d) => d * Math.PI / 180;
/** Colours are written as people write them and worked out in light. */
export const rgb = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

/** Points moved: turned about x, y, z in degrees, then set at `at`, at `size`. */
export function place(points, { at = [0, 0, 0], rot = [0, 0, 0], size = 1 }) {
  const [a, b, c] = rot.map(rad), [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  const r = [[cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa], [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa], [-sb, cb * sa, cb * ca]];
  return points.map((p) => add(at, r.map((row) => size * (row[0] * p[0] + row[1] * p[1] + row[2] * p[2]))));
}
/** The three columns of a turn about x, y, z in degrees. */
const turn = (rot) => place([[1, 0, 0], [0, 1, 0], [0, 0, 1]], { rot });
const along = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
/** A spring round the y axis: turns, radius (one number, or from and to), length. */
export const spring = ({ turns, r = 1, r2 = r, length, from = 0 }) => along(Math.round(turns * 9), (t) => {
  const a = rad(from) + t * turns * 2 * Math.PI, q = r + (r2 - r) * t;
  return [Math.cos(a) * q, (t - 0.5) * length, Math.sin(a) * q];
});
/** A snail in the x-y plane that comes towards us as it winds in. */
export const snail = ({ turns, r = 2, r2 = 0, rise = 1, from = 0 }) => along(Math.round(turns * 10), (t) => {
  const a = rad(from) + t * turns * 2 * Math.PI, q = r + (r2 - r) * t;
  return [Math.cos(a) * q, Math.sin(a) * q, (t - 0.5) * rise];
});
/** The plainest closed knot, with three crossings. */
export const trefoil = (depth = 1.1) => along(54, (t) => {
  const a = t * 2 * Math.PI;
  return [Math.sin(a) + 2 * Math.sin(2 * a), Math.cos(a) - 2 * Math.cos(2 * a), -depth * Math.sin(3 * a)];
});
/** A wave along x that also swings towards us and back. */
export const wave = ({ length, height, turns, swing = 0, from = 0, grow = 0 }) => along(Math.round(turns * 10), (t) => {
  const a = rad(from) + t * turns * 2 * Math.PI, h = height * (1 + grow * (t - 0.5));
  return [(t - 0.5) * length, Math.sin(a) * h, Math.cos(a) * swing];
});
/** A free curve drawn towards the points given (a cubic B-spline). */
export function free(through, step = 4) {
  const first = through[0], last = through[through.length - 1], c = [first, first, ...through, last, last], out = [];
  for (let i = 0; i + 3 < c.length; i++) for (let j = 0; j < step; j++) {
    const t = j / step, w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t ** 2 + 4, -3 * t ** 3 + 3 * t ** 2 + 3 * t + 1, t ** 3];
    out.push(first.map((_, k) => w.reduce((n, x, q) => n + x * c[i + q][k], 0) / 6));
  }
  return [...out, last];
}

/** The code for the scene's shapes. A part is `{ line, r, colors, closed }` or `{ code, colors }` with its own `float shape(vec3 p)` body.
    `colors` run along the tube; `rim` is the colour of the edge that turns away. */
export function scene(parts, look = {}) {
  const out = [`
vec2 bend(vec3 pos, vec3 A, vec3 B, vec3 C) {
  vec3 a = B - A, b = A - 2.0 * B + C, c = a * 2.0, d = A - pos; float bb = dot(b, b);
  if (bb < 1e-7) { vec3 e = C - A; float t = clamp(-dot(d, e) / dot(e, e), 0.0, 1.0); vec3 g = d + e * t; return vec2(dot(g, g), t); }
  float kk = 1.0 / bb, kx = kk * dot(a, b), ky = kk * (2.0 * dot(a, a) + dot(d, b)) / 3.0, kz = kk * dot(d, a);
  float p = ky - kx * kx, p3 = p * p * p, q = kx * (2.0 * kx * kx - 3.0 * ky) + kz, h = q * q + 4.0 * p3;
  if (h >= 0.0) {
    h = sqrt(h); vec2 x = (vec2(h, -h) - q) * 0.5, uv = sign(x) * pow(abs(x), vec2(1.0 / 3.0));
    float t = clamp(uv.x + uv.y - kx, 0.0, 1.0); vec3 g = d + (c + b * t) * t; return vec2(dot(g, g), t);
  }
  float z = sqrt(-p), v = acos(clamp(q / (p * z * 2.0), -1.0, 1.0)) / 3.0, m = cos(v), n = sin(v) * 1.732050808;
  vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0.0, 1.0);
  vec3 g = d + (c + b * t.x) * t.x, e = d + (c + b * t.y) * t.y; float u = dot(g, g), w = dot(e, e);
  return u < w ? vec2(u, t.x) : vec2(w, t.y);
}
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }`];
  parts.forEach((part, id) => {
    if (part.line || part.sheet) {
      const pts = part.line ?? part.sheet, n = pts.length, pieces = [];
      if (part.closed) {
        const ring = pts.slice(0, -1), m = ring.length, at = (i) => ring[i % m];
        for (let i = 0; i < m; i++) pieces.push([mul(add(at(i), at(i + 1)), 0.5), at(i + 1), mul(add(at(i + 1), at(i + 2)), 0.5)]);
      } else for (let i = 0; i + 2 < n; i++) pieces.push([i ? mul(add(pts[i], pts[i + 1]), 0.5) : pts[0], pts[i + 1], i + 3 === n ? pts[n - 1] : mul(add(pts[i + 1], pts[i + 2]), 0.5)]);
      // Pieces go in groups with a ball round each, so that a ray far away asks few questions.
      const group = (list, size) => { const g = []; for (let i = 0; i < list.length; i += size) g.push(list.slice(i, i + size)); return g; };
      const ball = (ps) => { const mid = mul(ps.reduce(add), 1 / ps.length); return [mid, Math.max(...ps.map((p) => len(sub(p, mid))))]; };
      let i = 0;
      const body = group(pieces, 5).map((g) => {
        const [mid, reach] = ball(g.flat());
        const inner = g.map((abc) => {
          const [m, q] = ball(abc);
          return `if (length(p - ${v3(m)}) - ${f(q)} < d) { q = bend(p, ${abc.map(v3).join(', ')}); if (q.x < d * d) { d = sqrt(q.x); s = (${(i++).toFixed(1)} + q.y) / ${pieces.length.toFixed(1)}; } }`;
        });
        return `if (length(p - ${v3(mid)}) - ${f(reach)} < d) {\n    ${inner.join('\n    ')}\n  }`;
      });
      // A sheet is its line drawn out sideways: the line lies in the x-y plane and p is turned back to it.
      const turned = part.sheet ? `p = transpose(mat3(${turn(part.rot).map(v3).join(', ')})) * (p - ${v3(part.at)}); float side = abs(p.z) - ${f(part.wide)}; p.z = 0.0;\n  ` : '';
      const end = part.sheet ? `vec2 e = vec2(d, side); return vec2((length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - ${f(part.r)}) * 0.9, s);` : `return vec2(d - ${f(part.r)}, s);`;
      out.push(`vec2 tube${id}(vec3 p) {\n  ${turned}float d = 1e3, s = 0.0; vec2 q;\n  ${body.join('\n  ')}\n  ${end}\n}`);
    } else out.push(`vec2 tube${id}(vec3 p) {\n  float s = 0.0;\n  ${part.code}\n}`);
  });
  out.push(`vec2 map(vec3 p) {\n  vec2 d = vec2(1e3, 0.0); float e;\n  ${parts.map((_, i) => `e = tube${i}(p).x; if (e < d.x) d = vec2(e, ${i.toFixed(1)});`).join('\n  ')}\n  return d;\n}`);
  const ramp = (colors) => {
    const c = colors.map(rgb), n = c.length - 1;
    if (!n) return `a.color = ${v3(c[0])};`;
    return `a.color = ${v3(c[0])};\n    ${c.slice(1).map((x, i) => `a.color = mix(a.color, ${v3(x)}, smoothstep(${f(i / n)}, ${f((i + 1) / n)}, s));`).join('\n    ')}`;
  };
  out.push(`void material(int m, vec3 p, out Mat a) {
  a.rough = ${f(look.rough ?? 0.42)}; a.coat = ${f(look.coat ?? 0.04)}; a.under = ${v3(look.under ?? [0.22, 0.17, 0.22])}; a.glow = vec3(0.0); a.rim = vec4(0.0); a.color = vec3(1.0); float s;
  ${parts.map((part, i) => `if (m == ${i}) {\n    s = tube${i}(p).y;\n    ${ramp(part.colors)}\n    a.rim = vec4(${v3(rgb(part.rim ?? '#d5e8ff'))}, ${f(part.rimmed ?? 0.75)});\n  }`).join('\n  ')}
}`);
  return out.join('\n');
}
