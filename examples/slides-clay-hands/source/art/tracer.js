/* A small path tracer for shapes given as signed distance fields, run in a browser page (WebGL 2).
   trace({ w, h, spp, view, glsl, env, bounces, shade, exposure }) begins a transparent picture; each tracing.more(ms)
   works on it for about that long and answers whether it is done; tracing.png() answers it as base64.
   `glsl` holds `vec2 map(vec3 p)` (distance, material) and `void material(int m, vec3 p, out Mat a)`.
   Soft light through a dome and a few large lamps, glossy coat, and light that travels a little under the surface, which
   is what makes a shape look like clay and not like plastic. The same input always gives the same picture. */
globalThis.trace = function trace({ w, h, spp = 256, view, glsl, env, bounces = 5, shade = null, exposure = 1, near = 4, tile = 128 }) {
  const canvas = new OffscreenCanvas(w, h);
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('no WebGL 2');
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('no float targets');
  const f = (n) => { const s = Number(n).toFixed(6); return s; };
  const v = (a) => `vec3(${a.map(f).join(',')})`;
  const lamps = env.lamps.map((l) => {
    const n = Math.hypot(...l.dir);
    return `c += ${v(l.color)} * smoothstep(${f(Math.cos((l.size + l.soft) * Math.PI / 180))}, ${f(Math.cos((l.size - l.soft) * Math.PI / 180))}, dot(d, ${v(l.dir.map((x) => x / n))}));`;
  }).join('\n  ');
  const vertex = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const fragment = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D before; uniform int pass;
out vec4 o;
struct Mat { vec3 color; float rough; float coat; vec3 under; vec3 glow; };
const float PI = 3.14159265;
uint pcg(uint x) { uint s = x * 747796405u + 2891336453u; uint k = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (k >> 22u) ^ k; }
int dim = 0;
const float A[10] = float[10](0.9305,0.8658,0.8057,0.7497,0.6976,0.6491,0.6040,0.5620,0.5230,0.4866);
float rnd() {
  uvec2 q = uvec2(gl_FragCoord.xy);
  uint k = pcg(q.x + pcg(q.y + pcg(uint(dim) * 7919u + 17u)));
  int j = dim++;
  if (j < 10) return fract(float(k >> 8u) / 16777216.0 + float(pass + 1) * A[j]);
  return float(pcg(k ^ pcg(uint(pass) * 6151u + 3u)) >> 8u) / 16777216.0;
}
${glsl}
vec3 env(vec3 d) {
  vec3 c = mix(${v(env.floor)}, ${v(env.top)}, smoothstep(-0.6, 0.9, d.y));
  ${lamps}
  return c;
}
vec3 normal(vec3 p, float e) {
  vec2 k = vec2(1.0, -1.0);
  return normalize(k.xyy * map(p + k.xyy * e).x + k.yyx * map(p + k.yyx * e).x + k.yxy * map(p + k.yxy * e).x + k.xxx * map(p + k.xxx * e).x);
}
float march(vec3 ro, vec3 rd, float far, out int m) {
  float t = 0.0;
  for (int i = 0; i < 220; i++) {
    vec2 s = map(ro + rd * t);
    if (s.x < 0.0007) { m = int(s.y + 0.5); return t; }
    t += s.x * 0.96;
    if (t > far) break;
  }
  return -1.0;
}
mat3 frame(vec3 n) { vec3 a = abs(n.y) < 0.9 ? vec3(0, 1, 0) : vec3(1, 0, 0); vec3 u = normalize(cross(a, n)); return mat3(u, cross(n, u), n); }
vec3 cosine(vec3 n) { float a = rnd() * 2.0 * PI, r = rnd(); return frame(n) * vec3(sqrt(r) * cos(a), sqrt(r) * sin(a), sqrt(max(0.0, 1.0 - r))); }
vec4 path(vec3 ro, vec3 rd) {
  vec3 through = vec3(1.0), light = vec3(0.0);
  for (int b = 0; b < ${bounces}; b++) {
    int m = 0;
    float t = march(ro, rd, b == 0 ? 60.0 : 24.0, m);
    if (t < 0.0) {
      if (b == 0) {
        ${shade ? `
        // The soft shadow the shape throws on a wall behind it, as see-through colour.
        float s = (${f(shade.z)} - ro.z) / rd.z;
        vec3 q = ro + rd * s, d = cosine(vec3(0, 0, 1));
        int mm; float w = dot(env(d), vec3(0.333)) / ${f(shade.open)};
        float hit = march(q + vec3(0, 0, 0.002), d, ${f(shade.reach)}, mm) >= 0.0 ? 1.0 : 0.0;
        return vec4(${v(shade.color)}, hit * w * ${f(shade.strength)});` : 'return vec4(0.0);'}
      }
      light += through * env(rd);
      break;
    }
    vec3 p = ro + rd * t, n = normal(p, 0.0035);
    if (b == 0 && m == 9) {
      // Something the slide draws itself, such as a card: left clear, with only the shadow that falls on it.
      int mm; vec3 d = cosine(n);
      float w = dot(env(d), vec3(0.333)), hit = march(p + n * 0.004, d, 6.0, mm) >= 0.0 ? 1.0 : 0.0;
      return vec4(vec3(0.05, 0.03, 0.01), min(1.0, hit * w * ${f(env.hold ?? 0.5)}));
    }
    if (dot(n, rd) > 0.0) n = normalize(n - 1.02 * dot(n, rd) * rd);
    Mat a; a.glow = vec3(0.0); material(m, p, a);
    light += through * a.glow;
    float f0 = a.coat, face = clamp(1.0 - dot(n, -rd), 0.0, 1.0);
    float shine = f0 + (1.0 - f0) * pow(face, 5.0) * 0.35 * step(0.0001, f0);
    float pick = b == 0 ? clamp(shine * 3.0, 0.15, 0.85) : shine;
    if (rnd() < pick) {
      // The coat: a half vector spread by the roughness.
      float al = a.rough * a.rough, u = rnd(), ph = rnd() * 2.0 * PI;
      float ct = sqrt((1.0 - u) / (1.0 + (al * al - 1.0) * u)), st = sqrt(1.0 - ct * ct);
      vec3 hv = frame(n) * vec3(st * cos(ph), st * sin(ph), ct);
      rd = reflect(rd, hv);
      if (dot(rd, n) < 0.0) rd = reflect(rd, n);
      through *= shine / pick;
      ro = p + n * 0.003;
    } else {
      through *= a.color * (1.0 - shine) / (1.0 - pick);
      // Under the surface: leave at another point nearby, farther for red than for blue.
      if (a.under.x > 0.0 && b < 2) {
        float c = rnd() * 3.0; float s = c < 1.0 ? a.under.x : c < 2.0 ? a.under.y : a.under.z;
        float r = min(-s * log(max(1e-4, 1.0 - rnd())), s * 5.0), an = rnd() * 2.0 * PI;
        vec3 pdf = exp(-r / max(a.under, vec3(1e-3))) / max(a.under, vec3(1e-3));
        through *= pdf * 3.0 / (pdf.x + pdf.y + pdf.z);
        vec3 q = p + frame(n) * vec3(r * cos(an), r * sin(an), 0.0);
        for (int i = 0; i < 5; i++) { float d = map(q).x; if (abs(d) < 0.001) break; q -= n * d; }
        vec3 nn = normal(q, 0.0035);
        if (dot(nn, n) > -0.2) { p = q; n = nn; }
      }
      rd = cosine(n);
      ro = p + n * 0.003;
    }
    if (b > 1) { float q = clamp(max(through.x, max(through.y, through.z)), 0.05, 1.0); if (rnd() > q) break; through /= q; }
  }
  return vec4(min(light, vec3(12.0)), 1.0);
}
void main() {
  vec2 px = gl_FragCoord.xy - 0.5 + vec2(rnd(), rnd());
  vec2 at = (px - 0.5 * vec2(${f(w)}, ${f(h)})) * ${f(view.width / w)} + vec2(${f(view.x ?? 0)}, ${f(view.y ?? 0)});
  vec3 eye = vec3(${f(view.eyeX ?? view.x ?? 0)}, ${f(view.eyeY ?? view.y ?? 0)}, ${f(view.dist ?? 24)});
  vec3 rd = normalize(vec3(at, 0.0) - eye);
  vec4 c = path(eye + rd * (${f((view.dist ?? 24) - near)}), rd);
  o = vec4(c.rgb * c.a, c.a) + texelFetch(before, ivec2(gl_FragCoord.xy), 0);
}`;
  const show = `#version 300 es
precision highp float; uniform highp sampler2D sum; out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 curve(vec3 x) { x *= ${f(exposure)}; vec3 k = vec3(0.72); return mix(x, k + (1.0 - k) * (1.0 - exp(-(x - k) / (1.0 - k))), step(k, x)); }
vec4 seen(ivec2 at) {
  vec4 s = texelFetch(sum, clamp(at, ivec2(0), textureSize(sum, 0) - 1), 0) / ${f(spp)};
  vec3 c = curve(s.rgb / max(s.a, 1e-4));
  return vec4(mix(12.92 * c, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)), clamp(s.a, 0.0, 1.0));
}
void main() {
  // Neighbours of nearly the same colour are averaged, which takes the last grain out and leaves every edge.
  ivec2 at = ivec2(gl_FragCoord.xy); vec4 s = seen(at); vec3 c = vec3(0.0); float all = 0.0;
  vec3 mid = vec3(0.0); float n = 0.0; // the colour to compare with, itself a small average, so that no single bright grain survives
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec4 q = seen(at + ivec2(x, y)); vec3 d = q.rgb - s.rgb; float w = q.a * exp(-dot(d, d) / 0.02); mid += q.rgb * w; n += w; }
  mid = n > 0.0 ? mid / n : s.rgb;
  if (s.a > 0.0) for (int y = -4; y <= 4; y++) for (int x = -4; x <= 4; x++) {
    vec4 q = seen(at + ivec2(x, y)); vec3 d = q.rgb - mid;
    float w = q.a * exp(-float(x * x + y * y) / 8.00 - dot(d, d) / 0.00245);
    c += q.rgb * w; all += w;
  }
  c = all > 0.0 ? c / all : s.rgb;
  o = vec4(c + (hash(gl_FragCoord.xy) - 0.5) / 255.0, s.a);
}`;
  const program = (fs) => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  const run = program(fragment), last = program(show);
  const targets = [0, 1].map(() => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const b = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, b };
  });
  gl.bindVertexArray(gl.createVertexArray());
  gl.viewport(0, 0, w, h);
  const settled = async () => {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    while (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((r) => setTimeout(r, 1));
    gl.deleteSync(sync);
  };
  // Tiles, the empty ones left out once a few rounds have shown them to be empty.
  let tiles = [], done = 0;
  for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) tiles.push([x, y, Math.min(tile, w - x), Math.min(tile, h - y)]);
  const round = async () => {
    const [from, to] = done % 2 ? [targets[1], targets[0]] : targets;
    gl.enable(gl.SCISSOR_TEST);
    gl.useProgram(run);
    gl.uniform1i(gl.getUniformLocation(run, 'pass'), done);
    gl.bindTexture(gl.TEXTURE_2D, from.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.b);
    tiles.forEach((t, i) => {
      gl.scissor(...t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (i % 8 === 7) gl.flush();
    });
    await settled();
    done += 1;
    if (done === 10) {
      const seen = new Float32Array(tile * tile * 4);
      tiles = tiles.filter(([x, y, tw, th]) => {
        gl.readPixels(x, y, tw, th, gl.RGBA, gl.FLOAT, seen);
        for (let i = 3; i < tw * th * 4; i += 4) if (seen[i] > 0) return true;
        return false;
      });
    }
  };
  const more = async (ms) => {
    const until = performance.now() + ms;
    while (done < spp && performance.now() < until) await round();
    return done >= spp;
  };
  const png = async () => {
    gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(last);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, targets[spp % 2 ? 1 : 0].t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    await settled();
    const pixels = new Uint8ClampedArray(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    // Through a 2D canvas, so that the picture's first row is its top row whatever the browser does with WebGL canvases.
    const flat = new OffscreenCanvas(w, h);
    const ctx = flat.getContext('2d');
    const image = new ImageData(w, h);
    // The faintest shadow is dropped, so that a picture with one never ends in a visible edge.
    if (env.hold) for (let i = 3; i < pixels.length; i += 4) pixels[i] = Math.max(0, (pixels[i] - 9) * 255 / 246);
    for (let y = 0; y < h; y++) image.data.set(pixels.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4);
    ctx.putImageData(image, 0, 0);
    const bytes = new Uint8Array(await (await flat.convertToBlob({ type: 'image/png' })).arrayBuffer());
    let text = '';
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(text);
  };
  globalThis.tracing = { more, png };
  return true;
};
