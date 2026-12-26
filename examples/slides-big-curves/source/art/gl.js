// Draws a page's <script id="art"> on the graphics card: `vec3 scene(vec2 p)` gives the light at a point, in pixels from
// the top left (R is the picture's size). Each pixel is the mean of `samples`² points; film grain comes last. The noise is
// made of whole-number hashes, so a picture comes out the same every time.
const LIB = `#version 300 es
precision highp float; precision highp int;
uniform vec2 R; uniform vec2 O; uniform int S; uniform float GRAIN;
out vec4 color;
#define PI 3.14159265
float hash(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; return float(v.x) / 4294967295.0; }
float cell(vec2 i, float s) { return hash(uvec3(ivec3(int(i.x) + 90000, int(i.y) + 90000, int(s)))); }
float noise(vec2 p, float s) {
  vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(cell(i, s), cell(i + vec2(1, 0), s), f.x), mix(cell(i + vec2(0, 1), s), cell(i + vec2(1, 1), s), f.x), f.y);
}
float fbmN(vec2 p, float s, int n) { float a = 0.5, v = 0.0, t = 0.0; for (int i = 0; i < n; i++) { v += a * noise(p, s + float(i)); t += a; p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return v / t; }
float fbm(vec2 p, float s) { return fbmN(p, s, 5); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 hex(int c) { return pow(vec3(c >> 16 & 255, c >> 8 & 255, c & 255) / 255.0, vec3(2.2)); }
float sat(float x) { return clamp(x, 0.0, 1.0); }
float ramp(float a, float b, float x) { return smoothstep(a, b, x); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
float box(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
// Nearest and second nearest of points scattered one to a cell; z is the nearest one's number.
vec3 spots(vec2 p, float s, float loose) {
  vec2 i = floor(p); vec3 r = vec3(9, 9, 0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i + vec2(x, y); vec2 q = c + 0.5 + loose * (vec2(cell(c, s), cell(c, s + 1.0)) - 0.5);
    float d = length(p - q);
    if (d < r.x) r = vec3(d, r.x, cell(c, s + 2.0)); else if (d < r.y) r.y = d;
  }
  return r;
}
vec3 scene(vec2 p);
`;
const TAIL = `
void main() {
  vec2 px = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  vec3 c = vec3(0);
  for (int y = 0; y < S; y++) for (int x = 0; x < S; x++) c += scene(px + (vec2(x, y) + 0.5) / float(S) - 0.5);
  c = pow(clamp(c / float(S * S), 0.0, 1.0), vec3(1.0 / 2.2));
  float g = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) g += (x == 0 && y == 0 ? 0.36 : (x == 0 || y == 0 ? 0.11 : 0.05)) * (cell(floor(px) + vec2(x, y), 71.0) - 0.5);
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  color = vec4(c + g * GRAIN * (0.5 + 2.0 * l * (1.0 - l)), 1);
}`;
async function draw({ samples = 3, grain = 0.1, tile = 256 } = {}) {
  const w = +document.body.dataset.w, h = +document.body.dataset.h;
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: w, height: h }); canvas.style.display = 'block';
  document.body.append(canvas);
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  const make = (kind, code) => { const s = gl.createShader(kind); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const program = gl.createProgram();
  gl.attachShader(program, make(gl.VERTEX_SHADER, `#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`));
  gl.attachShader(program, make(gl.FRAGMENT_SHADER, LIB + document.getElementById('art').textContent + TAIL));
  gl.linkProgram(program); gl.useProgram(program); gl.viewport(0, 0, w, h);
  gl.uniform2f(gl.getUniformLocation(program, 'R'), w, h);
  gl.uniform1i(gl.getUniformLocation(program, 'S'), samples);
  gl.uniform1f(gl.getUniformLocation(program, 'GRAIN'), grain);
  gl.enable(gl.SCISSOR_TEST);
  // A tile at a time, so that no single draw holds the graphics card for long.
  for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) { gl.scissor(x, y, tile, tile); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); await new Promise((r) => setTimeout(r)); }
  window.drawn = true;
}
