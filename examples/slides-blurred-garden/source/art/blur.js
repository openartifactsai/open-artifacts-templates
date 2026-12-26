/**
 * A garden photographed with a moving camera. `paint` first fills a canvas with soft areas of colour, then with
 * thousands of leaves, petals and lights in shades of what lies under them, and drags all of it along one direction: the streaks
 * are what is left of each leaf, as in a real long exposure. Grain comes last. The same seed paints the same picture.
 *
 *   paint({ w, h, seed, ground: '#…', areas: [{ x, y, rx, ry, color, a }], leaves, lights, drag, across, gain, grain })
 *
 * Positions and radii of an area are parts of the width and height. `drag` is how far the camera moved, in pixels; `across: true`
 * moves it sideways.
 */
function paint(o) {
  const { w, h } = o, leaves = o.leaves ?? 5200, lights = o.lights ?? [], drag = o.drag ?? 420, gain = o.gain ?? 0.8, grain = o.grain ?? 8;
  let s = o.seed * 7919 + 13;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const of = (a, b) => a + (b - a) * rnd(), clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  const page = document.body;
  page.dataset.w = w; page.dataset.h = h; page.style.margin = 0;
  const canvas = page.appendChild(Object.assign(document.createElement('canvas'), { width: w, height: h })), g = canvas.getContext('2d', { willReadFrequently: true });
  canvas.style.display = 'block';
  // The picture is painted with a margin above and below, so that streaks enter from outside it.
  const m = o.across ? 0 : drag, n = o.across ? drag : 0, W = w + n * 2, H = h + m * 2;
  const wide = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = wide.getContext('2d', { willReadFrequently: true });
  c.fillStyle = o.ground; c.fillRect(0, 0, W, H);
  for (const { x, y, rx, ry, color, a = 1 } of o.areas) {
    c.save(); c.translate(n + x * w, m + y * h); c.scale(rx * w, ry * h);
    const fade = c.createRadialGradient(0, 0, 0, 0, 0, 1), hex = Math.round(a * 255).toString(16).padStart(2, '0');
    fade.addColorStop(0, color + hex); fade.addColorStop(0.45, color + Math.round(a * 200).toString(16).padStart(2, '0')); fade.addColorStop(1, color + '00');
    c.fillStyle = fade; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  const under = c.getImageData(0, 0, W, H).data;
  const leaf = (x, y, rx, ry, turn, fill) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(rx, ry); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.restore(); c.fillStyle = fill; c.fill(); };
  for (let i = 0; i < leaves; i++) {
    const x = rnd() * W, y = rnd() * H;
    // Take the colour of the ground a little way off, so that neighbouring areas run into one another.
    const px = Math.min(W - 1, Math.max(0, Math.round(x + of(-0.05, 0.05) * w))), py = Math.min(H - 1, Math.max(0, Math.round(y + of(-0.12, 0.12) * h))), at = (py * W + px) * 4;
    const lit = rnd() < 0.55 ? of(0.45, 0.95) : of(1.02, 1.5), warm = of(-16, 16), cool = of(-18, 18);
    const [r, b, l] = [clamp(under[at] * lit + warm), clamp(under[at + 1] * lit + of(-10, 12)), clamp(under[at + 2] * lit + cool)];
    leaf(x, y, of(2.5, 15) * (w / 1600), of(16, 120) * (h / 900), of(-0.5, 0.5), `rgba(${r | 0},${b | 0},${l | 0},${of(0.35, 0.95)})`);
  }
  for (const { x, y, r, color, n: many = 1, spread = 0 } of lights) for (let i = 0; i < many; i++) {
    const k = of(0.5, 1.4) * r * w;
    leaf(n + (x + of(-spread, spread)) * w, m + (y + of(-spread, spread) * 1.6) * h, k, k * of(0.9, 1.5), 0, color);
  }
  // Drag it: a long and a short exposure, each column (or row) with its own length.
  const src = c.getImageData(0, 0, W, H).data, long = new Float32Array(w * h * 3), lines = o.across ? h : w, len = o.across ? W : H;
  let drift = 0;
  const run = new Float32Array(len + 1);
  for (let line = 0; line < lines; line++) {
    drift = drift * 0.93 + of(-0.07, 0.07);
    const reach = Math.max(20, (drag / 2) * (0.82 + drift)), near = reach * 0.28;
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < len; i++) run[i + 1] = run[i] + src[(o.across ? (line * W + i) : (i * W + line)) * 4 + k];
      const mean = (a, b) => { const lo = Math.max(0, a | 0), hi = Math.min(len, (b | 0) + 1); return (run[hi] - run[lo]) / (hi - lo); };
      for (let i = 0; i < (o.across ? w : h); i++) {
        const p = i + (o.across ? n : m), v = 0.72 * mean(p - reach, p + reach) + 0.28 * mean(p - near, p + near);
        long[(o.across ? line * w + i : i * w + line) * 3 + k] = v;
      }
    }
  }
  // A soft lens: the streaks lose their hard sides, and stand out again against the wide average.
  const soften = (f, r) => { const out = new Float32Array(f.length); const count = o.across ? w : h; for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) { const at = (l) => (o.across ? l * w + i : i * w + l) * 3 + k; let sum = 0, size = 0; for (let l = 0; l <= Math.min(r, lines - 1); l++) { sum += f[at(l)]; size++; } for (let l = 0; l < lines; l++) { out[at(l)] = sum / size; if (l + r + 1 < lines) { sum += f[at(l + r + 1)]; size++; } if (l - r >= 0) { sum -= f[at(l - r)]; size--; } } } return out; };
  const fine = soften(soften(long, 2), 2), broad = soften(soften(long, 26), 26), out = g.createImageData(w, h), sat = o.sat ?? 1.06;
  let last = 0;
  for (let i = 0; i < w * h; i++) {
    const v = [0, 1, 2].map((k) => broad[i * 3 + k] + (fine[i * 3 + k] - broad[i * 3 + k]) * gain), y = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2];
    last = last * 0.35 + (rnd() + rnd() - 1) * grain;
    for (let k = 0; k < 3; k++) out.data[i * 4 + k] = clamp(y + (v[k] - y) * sat + last + (rnd() - 0.5) * grain * 0.35);
    out.data[i * 4 + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  window.drawn = true;
}
