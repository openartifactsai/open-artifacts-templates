// Paper, worked out pixel by pixel in a fragment shader: fibres, folds, crumples and torn edges with their white core, lit
// from the top left. A piece is a line or two of GLSL (pieces.js) that says which paper lies where; a 2D drawing (plants, print)
// can be handed to it as a texture. Everything is seeded: the same piece always comes out the same.
const LIB = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uSrc, uSd; uniform vec2 uRes; out vec4 o;
vec3 hex(int h) { return vec3((h >> 16) & 255, (h >> 8) & 255, h & 255) / 255.; }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 arrow(vec2 i) { float a = h21(i) * 6.2831853; return vec2(cos(a), sin(a)); }
// Smooth noise, 0 to 1, .5 in the middle.
float gn(vec2 p) { vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return .5 + .7 * mix(mix(dot(arrow(i), f), dot(arrow(i + vec2(1, 0)), f - vec2(1, 0)), u.x), mix(dot(arrow(i + vec2(0, 1)), f - vec2(0, 1)), dot(arrow(i + 1.), f - 1.), u.x), u.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * gn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.3; a *= .5; } return s / .96875; }
// Single hairs lying in the sheet: 1 on a hair. Four directions, each broken into short lengths.
float hairs(vec2 p, float thick) { float s = 0.; p += 4000.; for (int i = 0; i < 4; i++) { float k = float(i); vec2 q = rot(k * .83 + .3) * p + k * 71.; q.y += 9. * gn(q / 38.) + 2.5 * gn(q / 9.);
  vec2 c = vec2(floor(q.x / 44. + h21(vec2(floor(q.y / 5.2), k)) * 7.), floor(q.y / 5.2)); float on = step(.86, h21(c + k * 3.)); float x = fract(q.x / 44. + h21(vec2(floor(q.y / 5.2), k)) * 7.), y = abs(fract(q.y / 5.2) - .5) * 5.2;
  s = max(s, on * smoothstep(thick, thick * .3, y) * smoothstep(0., .2, x) * smoothstep(1., .8, x) * (.4 + .6 * h21(c + 9.))); } return s; }
// Crumpled: flat facets that meet in creases.
float crumple(vec2 p, float size) { p += size * .5 * (vec2(gn(p / size), gn(p / size + 31.)) - .5) + size * .12 * (vec2(gn(p / size * 4.), gn(p / size * 4. + 31.)) - .5); vec2 i = floor(p / size); float m = 1e5; for (int y = -3; y <= 3; y++) for (int x = -3; x <= 3; x++) { vec2 c = i + vec2(x, y), r = h22(c), a = h22(c + 40.); vec2 v = p - (c + r) * size; float q = length(v) * .60 + dot(v, vec2(cos(a.x * 6.283), sin(a.x * 6.283))) * .34 * sqrt(a.y); float k = size * .07, h = max(k - abs(m - q), 0.) / k; m = min(m, q) - h * h * k * .25; } return m * 1.2; }

float sdRect(vec2 p, vec2 c, vec2 half_, float r) { vec2 q = abs(p - c) - half_ + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float sdLine(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return ((p.x - a.x) * d.y - (p.y - a.y) * d.x) / length(d); } // left of a→b is inside (screen: y down)
float smax_(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return max(a, b) + h * h * k * .25; }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }

const vec2 LIGHT = vec2(-.60, -.80); // where the light comes from, on the page
struct Look { vec3 c; float mottle, tooth, hair, fleck, crush, size; };
float relief(vec2 p, Look k) { float h = k.tooth * (1.1 * gn(p / 2.3) + 2.2 * gn(p / 6.5) + 3. * gn(p / 17.)) + k.hair * 1.1 * hairs(p, 1.); if (k.crush > 0.) h += k.crush * (crumple(p, k.size) + .45 * crumple(p + 300., k.size * .43)); return h; }
// A sheet's colour at p, with its light.
vec3 sheet(vec2 p, Look k) {
  float e = 1.2, h = relief(p, k); vec2 g = vec2(relief(p + vec2(e, 0), k) - h, relief(p + vec2(0, e), k) - h) / e;
  float lit = 1. + .95 * dot(g, LIGHT) * -1.; lit = clamp(lit, .55, 1.35);
  vec3 c = k.c * (1. + k.mottle * (fbm(p / 210.) - .5) * 1.1 + k.mottle * .55 * (gn(p / 31.) - .5));
  float dark = hairs(p + 511., .8), light = hairs(p * 1.1 + 907., .8); c *= 1. - k.fleck * .55 * dark; c = mix(c, vec3(1), k.fleck * .30 * light);
  vec2 cell = floor(p / 11.); float dot_ = length(p - (cell + .2 + .6 * h22(cell)) * 11.); c *= 1. - k.fleck * .5 * step(.93, h21(cell + 5.)) * smoothstep(1.7, .5, dot_);
  return c * (1. + (lit - 1.)) * (1. + .018 * (h21(floor(p * 1.5)) - .5));
}
Look handmade(int c) { return Look(hex(c), .10, .055, .075, .08, 0., 1.); }
Look smooth_(int c) { return Look(hex(c), .055, .020, .018, .035, 0., 1.); }
Look kraft(int c) { return Look(hex(c), .16, .055, .06, .20, 0., 1.); }

float wob(vec2 p, float s, float a) { p += s * 137.; return a * (2.6 * (gn(p / 84.) - .5) + 1.15 * (gn(p / 27.) - .5) + .5 * (gn(p / 9.) - .5) + .2 * (gn(p / 3.4) - .5)); }
void put(inout vec4 a, vec4 c) { a = c + a * (1. - c.a); }
void ink(inout vec4 a, vec3 c, float k) { a.rgb = mix(a.rgb, a.rgb * c, k); }
// The shadow of a sheet whose edge is at distance d: a close one where it touches, a wide one where it lifts.
void shade(inout vec4 a, float near, float far, float lift) { float s = .34 * smoothstep(5., -4., near) + .30 * smoothstep(lift, -lift, far); put(a, vec4(vec3(.17, .12, .08) * s, s)); }
// A torn sheet. d0: signed distance to the plain outline; amp: how far the tear wanders; lip: how much white core shows.
void torn(inout vec4 a, vec2 p, float d0, float s, float amp, float lip, vec3 face) {
  float e = 1.5, d = d0 + wob(p, s, amp); if (d > 3.) return;
  vec2 g = vec2(wob(p + vec2(e, 0), s, amp), wob(p + vec2(0, e), s, amp)) - (d - d0); 
  vec2 n = normalize(vec2(dFdx(d0), -dFdy(d0)) + g / e + 1e-6); float side = dot(n, LIGHT);
  float L = lip * (.10 + 2.1 * pow(gn(p / 52. + s * 3.1), 1.7)) * (1. - .45 * side) + lip * .42 * (gn(p / 11. + s) - .5) + lip * .2 * (gn(p / 4. + s) - .5);
  L *= smoothstep(-.02, .12, gn(p / 130. + s * 7.) - .28);
  float df = d + max(L, 0.), t = clamp(-d / max(L, 1.), 0., 1.);
  float cover = smoothstep(.7, -.7, d + .9 * hairs(p * 1.7, 1.2) * -1.6);
  vec3 core = vec3(.985, .972, .945) * (.93 + .12 * gn(p / 3.1 + s) + .10 * (fbm(p / 13.) - .5)) * (1. + .10 * side * (1. - t));
  core *= 1. - .16 * smoothstep(5., 0., df) * smoothstep(-.2, .7, -side);
  vec3 c = mix(core, face * (1. + .035 * side * smoothstep(7., 0., -df)), smoothstep(.7, -.7, df));
  put(a, vec4(c * cover, cover));
}
void cut(inout vec4 a, float d, vec3 face) { float cover = smoothstep(.6, -.6, d); put(a, vec4(face * cover * (1. - .05 * smoothstep(-2.4, -.4, d)), cover)); }
vec4 src(vec2 p) { return texture(uSrc, p / uRes); }
// The drawing printed on the sheet: white is no ink. It wears off a little where the paper stands proud.
vec3 print(vec3 c, vec2 p, float k) { vec4 s = src(p); vec3 q = s.a > .003 ? s.rgb / s.a : vec3(1); return c * mix(vec3(1), q, s.a * clamp(k * (.80 + .5 * gn(p / 5.) - .35 * hairs(p, 1.)), 0., 1.)); }
// Folded once and opened: one side catches the light, the other loses it, and the ridge is worn pale.
float fold(inout vec3 c, float d, float s, vec2 p) { c *= 1. + .055 * s * sign(d) * exp(-abs(d) / 90.) + .05 * s * sign(d) * exp(-abs(d) / 9.); float w = exp(-d * d / (1.2 + 3. * gn(p / 14.))); c = mix(c, vec3(.99, .975, .94), .55 * w * gn(p / 5.)); return w; }
// A sheet torn on some sides and cut straight on the others: dt is the outline that is torn, dc the one that is cut.
void half_torn(inout vec4 a, vec2 p, float dt, float dc, float s, float amp, float lip, vec3 face) { vec4 t = vec4(0); torn(t, p, dt, s, amp, lip, face); put(a, t * smoothstep(.6, -.6, dc)); }
// Something that lies on the page as it was drawn, with its shadow.
void lay(inout vec4 a, vec2 p, vec2 off, float soft, float dark) { float s = 0.; for (int i = 0; i < 20; i++) { float t = float(i) * 2.4, r = sqrt((float(i) + .5) / 20.) * soft; s += src(p - off + r * vec2(cos(t), sin(t))).a; } s *= dark / 20.; put(a, vec4(vec3(.17, .12, .08) * s, s)); put(a, src(p)); }
// A cut-out: the drawing on white paper, cut round with scissors at an even distance.
float edge(vec2 p) { return texture(uSd, p / uRes).r; }
void sticker(inout vec4 a, vec2 p) {
  shade(a, edge(p - vec2(3, 5)), edge(p - vec2(7, 12)), 15.); cut(a, edge(p), sheet(p, smooth_(0xfbf8f2)));
  float under = src(p - vec2(1.4, 2.2)).a * .5 + src(p - vec2(2.4, 3.6)).a * .3; a.rgb *= 1. - .30 * under * step(edge(p), 0.);
  vec4 s = src(p); float e = 1.; vec2 g = vec2(src(p + vec2(e, 0)).a - src(p - vec2(e, 0)).a, src(p + vec2(0, e)).a - src(p - vec2(0, e)).a);
  s.rgb *= 1. + .16 * dot(g, LIGHT) * -1. + .12 * (gn(p / 3.) - .5) + .16 * (fbm(p / 26.) - .5); put(a, s);
}
`;

const pieceCanvas = document.createElement('canvas');
const pgl = pieceCanvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });

/** Draws one piece; answers its PNG as base64. */
function drawPiece({ w, h, glsl, draw, sticker, seed = 1, fine = 3, scale = 1 }) {
  const gl = pgl, W = Math.round(w * scale), H = Math.round(h * scale);
  pieceCanvas.width = W; pieceCanvas.height = H; gl.viewport(0, 0, W, H);
  const flat = document.createElement('canvas'), S = 2 * scale;
  flat.width = Math.round(w * S); flat.height = Math.round(h * S);
  if (draw) { const c = flat.getContext('2d'); c.scale(S, S); c.lineCap = c.lineJoin = 'round'; draw(c, w, h, dice(seed)); }
  const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, '#version 300 es\nvoid main() { vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0, 1); }'));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, `${LIB}
${glsl}
void main() { vec4 s = vec4(0); for (int y = 0; y < ${fine}; y++) for (int x = 0; x < ${fine}; x++) { vec2 at = vec2(gl_FragCoord.x, ${H}. - gl_FragCoord.y) + (vec2(x, y) + .5) / ${fine}. - .5; s += clamp(piece(at / ${scale.toFixed(3)}), 0., 1.); } o = s / ${fine * fine}.; }`));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (sticker) {
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, flat.width, flat.height, 0, gl.RED, gl.FLOAT, outline(flat, sticker, S));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(gl.getUniformLocation(p, 'uSd'), 1); gl.activeTexture(gl.TEXTURE0);
  }
  gl.uniform2f(gl.getUniformLocation(p, 'uRes'), w, h);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  gl.deleteTexture(t); gl.deleteProgram(p);
  return pieceCanvas.toDataURL('image/png').split(',')[1];
}

/** A repeatable random number source: r() is 0 to 1, r.of(a, b) lies between. */
function dice(seed) {
  let a = (seed * 2654435761) >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Object.assign(r, { of: (lo, hi) => lo + (hi - lo) * r() });
}

/** How far each pixel lies from any that is `inside`, exactly (two passes of parabolas, as Felzenszwalb and Huttenlocher do it). */
function distances(inside, w, h) {
  const f = new Float64Array(w * h).map((_, i) => (inside[i] ? 0 : 1e12)), line = (n, get, set) => { const v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n); for (let i = 0; i < n; i++) g[i] = get(i); let k = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) { let s; while ((s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k])) <= z[k]) k--; v[++k] = q; z[k] = s; z[k + 1] = Infinity; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + g[v[k]]); } };
  for (let x = 0; x < w; x++) line(h, (y) => f[y * w + x], (y, d) => { f[y * w + x] = d; });
  for (let y = 0; y < h; y++) line(w, (x) => f[y * w + x], (x, d) => { f[y * w + x] = d; });
  return f.map(Math.sqrt);
}
/** Signed distance to a scissor cut round a drawing: `margin` px away from it, not going into gaps narrower than `gap`. */
function outline(canvas, { margin = 11, gap = 16 }, S) {
  const { width: w, height: h } = canvas, data = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const far = distances(Array.from({ length: w * h }, (_, i) => data[i * 4 + 3] > 90), w, h), back = distances(Array.from(far, (d) => d > (margin + gap) * S), w, h);
  return Float32Array.from(back, (d, i) => (far[i] > (margin + gap) * S ? (far[i] - margin * S) / S : (gap * S - d) / S)); // px of the slide
}
