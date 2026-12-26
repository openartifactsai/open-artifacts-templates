/**
 * A flower photographed at night, out of focus and with a little movement: soft petals over a dark blurred bed, then
 * grain. Each petal is laid from many thin streaks from its root to its rim, so the colour runs along it as in a real one.
 *
 *   flower({ w, h, seed, ground, beds: [[x, y, r, color] …], rings: [{ n, long, wide, tip, turn, root, rim, shade }], heart, at: [x, y], tilt, soft, drag, stay })
 */
function flower(o) {
  const { w, h } = o; let s = o.seed * 7919 + 13;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, of = (a, b) => a + (b - a) * rnd();
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.min(255, Math.max(0, v)))).join(',')},${a})`;
  document.body.dataset.w = w; document.body.dataset.h = h; document.body.style.margin = 0;
  const make = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const a = make(), c = a.getContext('2d'), b = make(), d = b.getContext('2d'), show = document.body.appendChild(make()), g = show.getContext('2d');
  show.style.display = 'block';
  c.fillStyle = o.ground; c.fillRect(0, 0, w, h);
  for (const [x, y, r, color] of o.beds) { const f = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w); f.addColorStop(0, color); f.addColorStop(1, color + '00'); c.fillStyle = f; c.fillRect(0, 0, w, h); }
  // Leaves and stems behind, far out of focus.
  c.filter = 'blur(26px)';
  for (let i = 0; i < 46; i++) { const [, , , color] = o.beds[(rnd() * o.beds.length) | 0]; c.save(); c.translate(of(0, w), of(0, h)); c.rotate(of(-0.7, 0.7)); c.fillStyle = css(rgb(color).map((v) => v * of(0.5, 1.5)), 0.5); c.beginPath(); c.ellipse(0, 0, of(12, 46), of(90, 300), 0, 0, 7); c.fill(); c.restore(); }
  c.filter = 'none';
  const [cx, cy] = [o.at[0] * w, o.at[1] * h];
  for (const ring of o.rings) for (let i = 0; i < ring.n; i++) {
    const turn = ring.turn + (i / ring.n) * Math.PI * 2 + of(-0.07, 0.07), long = ring.long * w * of(0.92, 1.08), wide = ring.wide * w, root = rgb(ring.root), rim = rgb(ring.rim), shade = rgb(ring.shade), side = of(-1, 1);
    d.clearRect(0, 0, w, h); d.save(); d.translate(cx, cy); d.scale(1, o.tilt ?? 0.9); d.rotate(turn); d.filter = 'blur(3px)';
    for (let k = 0; k < 150; k++) {
      const v = (k / 149) * 2 - 1, reach = long * (1 - Math.pow(Math.abs(v), ring.tip) * 0.42) * of(0.985, 1.015), y = v * wide;
      const light = 0.5 + 0.5 * Math.cos(v * 2.4 + side) + of(-0.12, 0.12), line = d.createLinearGradient(0, 0, reach, 0), tone = mix(shade, rim, Math.min(1, Math.max(0, light)));
      line.addColorStop(0, css(root, 0.9)); line.addColorStop(0.32, css(mix(root, tone, 0.75), 0.9)); line.addColorStop(0.8, css(tone, 0.95)); line.addColorStop(1, css(mix(tone, rim, 0.6), 0.95));
      d.strokeStyle = line; d.lineWidth = (wide * 2 / 149) * 2.6; d.lineCap = 'round'; d.beginPath(); d.moveTo(long * 0.03, y * 0.08); d.bezierCurveTo(reach * 0.3, y * 0.75, reach * 0.62, y * 1.16, reach, y * 0.62); d.stroke();
    }
    d.restore(); d.filter = 'none';
    c.save(); c.shadowColor = 'rgba(8,16,28,.42)'; c.shadowBlur = 46; c.shadowOffsetY = 16; c.drawImage(b, 0, 0); c.restore();
  }
  const heart = rgb(o.heart); c.filter = 'blur(5px)';
  for (let i = 0; i < 40; i++) { const t = of(0, 7), r = of(0.01, 0.06) * w; c.fillStyle = css(mix(heart, [255, 244, 214], of(0, 0.6)), 0.8); c.beginPath(); c.ellipse(cx + Math.cos(t) * r, cy + Math.sin(t) * r * 0.85, of(4, 11), of(4, 12), 0, 0, 7); c.fill(); }
  c.filter = 'none';
  // The lens and the hand: out of focus, then most of the light dragged down the picture, each column by its own length.
  g.filter = `blur(${o.soft ?? 7}px)`; g.drawImage(a, 0, 0); g.filter = 'none';
  const out = g.getImageData(0, 0, w, h), px = out.data, src = Float32Array.from(px), run = new Float32Array(h + 1), drag = o.drag ?? 300, stay = o.stay ?? 0.34, sway = []; let drift = 0, last = 0;
  for (let x = 0; x < w + 8; x++) sway.push((drift = drift * 0.9 + of(-0.12, 0.12)));
  for (let x = 0; x < w; x++) {
    drift = 0; for (let i = 0; i < 8; i++) drift += sway[x + i] / 8; const reach = (drag / 2) * (0.85 + drift), near = reach * 0.3, lit = 1 + drift * 0.13;
    for (let k = 0; k < 3; k++) {
      for (let y = 0; y < h; y++) run[y + 1] = run[y] + src[(y * w + x) * 4 + k];
      const mean = (p, q) => { const lo = Math.max(0, p | 0), hi = Math.min(h, (q | 0) + 1); return (run[hi] - run[lo]) / (hi - lo); };
      for (let y = 0; y < h; y++) px[(y * w + x) * 4 + k] = (src[(y * w + x) * 4 + k] * stay + (0.6 * mean(y - reach * 0.6, y + reach * 1.4) + 0.4 * mean(y - near, y + near)) * (1 - stay)) * lit;
    }
  }
  for (let i = 0; i < px.length; i += 4) { last = last * 0.35 + (rnd() + rnd() - 1) * 8; for (let k = 0; k < 3; k++) px[i + k] += last + (rnd() - 0.5) * 3; px[i + 3] = 255; }
  g.putImageData(out, 0, 0); window.drawn = true;
}
