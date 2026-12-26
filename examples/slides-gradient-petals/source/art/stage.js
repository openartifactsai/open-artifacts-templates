/**
 * A small photo studio in a shader: one hard key light, a soft sky, a wall and a floor. Each picture brings its own
 * `map(p)` (the distance to its things; it sets `id`) and `paintOf(p, n)` (their colour, gloss) in GLSL, and gets shadows, soft
 * shade in the corners, reflections and film grain. No library, no network; the same code draws the same picture.
 *
 *   studio({ w, h, eye: [x, y, z], look: [x, y, z], lens, sun: [x, y, z], map: 'glsl', paint: 'glsl', wall: '#…', floor: '#…', room: 'open' })
 */
function studio(o) {
  const { w, h } = o, page = document.body, rgb = (hex) => `vec3(${[1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2).toFixed(4)).join(',')})`, v3 = (a) => `vec3(${a.map((n) => Number(n).toFixed(4)).join(',')})`;
  page.dataset.w = w; page.dataset.h = h; page.style.margin = 0;
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  const code = `#version 300 es
precision highp float; out vec4 outColor; uniform vec2 shift; uniform vec2 size;
const vec3 CORAL=${rgb('#e4806a')}, PINK=${rgb('#ef8fb0')}, LILAC=${rgb('#d9a0e0')}, LEMON=${rgb('#f7e94a')}, GOLD=${rgb('#f0b32e')}, BLUE=${rgb('#3f5fea')}, NAVY=${rgb('#1b2160')}, CREAM=${rgb('#fbf5e4')}, AQUA=${rgb('#a9d8d6')};
float id=0.;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ball(vec3 p,float r){return length(p)-r;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float rod(vec3 p,vec3 a,vec3 b,float r){vec3 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 u=p-a,v=b-a;float t=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*t)-mix(ra,rb,t);}
float drum(vec3 p,float r,float half_,float e){vec2 d=vec2(length(p.xy)-r+e,abs(p.z)-half_+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float melt(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float near(float d,float e,float was){if(e<d){id=was;return e;}return d;}
struct Paint{vec3 color;float gloss;float metal;};
${o.map}
${o.paint}
vec3 normal(vec3 p){vec2 e=vec2(.0009,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float march(vec3 ro,vec3 rd,float far){float t=.02;for(int i=0;i<260;i++){float d=map(ro+rd*t);if(d<.0006*(1.+t*.4))break;t+=d*${(o.careful ?? 0.85).toFixed(2)};if(t>far)break;}return t;}
float shadow(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<90;i++){float d=map(p+l*t);r=min(r,d*${(o.hard ?? 14).toFixed(1)}/t);t+=clamp(d*.8,.012,.25);if(r<.004||t>9.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float corner(vec3 p,vec3 n){float a=0.,k=1.;for(int i=1;i<6;i++){float d=.045*float(i);a+=(d-map(p+n*d))*k;k*=.72;}return clamp(1.-1.9*a,0.,1.);}
const vec3 SUN=normalize(${v3(o.sun ?? [-0.55, 0.85, 0.75])});
vec3 room(vec3 d){float up=d.y*.5+.5;vec3 c=mix(${rgb(o.wall)}*.55,vec3(1.,.985,.96),smoothstep(.25,.95,up));
  c+=vec3(1.7)*smoothstep(.86,.9,dot(d,normalize(vec3(-.5,.75,.6))))+vec3(.75,.7,.68)*smoothstep(.93,.95,dot(d,normalize(vec3(.8,.35,.5))));return c;}
vec3 light(vec3 p,vec3 n,vec3 rd,Paint m){float key=max(dot(n,SUN),0.);if(key>0.)key*=shadow(p+n*.004,SUN);float ao=corner(p,n);
  vec3 sky=mix(${rgb(o.wall)}*.5,vec3(.78,.84,.95),n.y*.5+.5)*.62,r=reflect(rd,n);float f=m.gloss*(.04+.96*pow(1.-max(dot(n,-rd),0.),5.));
  vec3 c=m.color*(key*vec3(1.5,1.42,1.3)+sky*ao)*(1.-m.metal);c+=mix(vec3(f),m.color,m.metal)*room(r)*ao;
  c+=m.gloss*key*pow(max(dot(normalize(SUN-rd),n),0.),160.)*1.6;return c;}
vec3 shoot(vec2 px){vec2 uv=(px-.5*size)/size.y;vec3 ro=${v3(o.eye)},ta=${v3(o.look)},f=normalize(ta-ro),s=normalize(cross(f,vec3(0,1,0))),u=cross(s,f),rd=normalize(f*${(o.lens ?? 2).toFixed(2)}+s*uv.x+u*uv.y);
  float t=march(ro,rd,30.);vec3 c;if(t<29.){vec3 p=ro+rd*t,n=normal(p);map(p);Paint m=paintOf(p,n,id);c=light(p,n,rd,m);
    if(m.metal<.5&&m.gloss>.55){vec3 r=reflect(rd,n);float q=march(p+n*.01,r,6.);if(q<5.9){vec3 p2=p+n*.01+r*q,n2=normal(p2);map(p2);Paint m2=paintOf(p2,n2,id);float fr=m.gloss*(.04+.6*pow(1.-max(dot(n,-rd),0.),5.));c=mix(c,light(p2,n2,r,m2),fr);}}
  }else c=${rgb(o.wall)};return c;}
void main(){vec3 c=shoot(gl_FragCoord.xy+shift);c=c/(1.+max(max(c.r,c.g),c.b)*.16);c=pow(clamp(c*1.06,0.,1.),vec3(1./2.2));outColor=vec4(c,1.);}`;
  const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, make(gl.FRAGMENT_SHADER, code)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(p, 'size'), w, h); gl.enable(gl.SCISSOR_TEST);
  // Several exposures a fraction of a pixel apart, drawn in tiles so that no single job is long.
  const sum = new Float32Array(w * h * 3), bytes = new Uint8Array(w * h * 4), shots = o.shots ?? 6;
  for (let n = 0; n < shots; n++) {
    gl.uniform2f(gl.getUniformLocation(p, 'shift'), ((n * 0.7548776) % 1) - 0.5, ((n * 0.5698402) % 1) - 0.5);
    for (let y = 0; y < h; y += 180) for (let x = 0; x < w; x += 180) { gl.scissor(x, y, 180, 180); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    for (let i = 0, k = 0; i < bytes.length; i += 4, k += 3) { sum[k] += bytes[i]; sum[k + 1] += bytes[i + 1]; sum[k + 2] += bytes[i + 2]; }
  }
  const show = page.appendChild(Object.assign(document.createElement('canvas'), { width: w, height: h })), g = show.getContext('2d'), out = g.createImageData(w, h);
  show.style.display = 'block';
  let s = 9973; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const from = ((h - 1 - y) * w + x) * 3, to = (y * w + x) * 4, grain = (rnd() + rnd() - 1) * 9; for (let k = 0; k < 3; k++) out.data[to + k] = sum[from + k] / shots + grain; out.data[to + 3] = 255; }
  g.putImageData(out, 0, 0); window.drawn = true;
}
