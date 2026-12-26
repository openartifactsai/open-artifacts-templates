// Pressed plants for a 2D canvas, grown from a seed: stems that taper, petals with veins, translucent where they overlap.
// With `line` they are drawn as an engraving instead (outlines and veins in one ink), for the old botanical sheet.
const tint = (hex, k) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return `#${v.map((x) => Math.round(Math.max(0, Math.min(255, k > 0 ? x + (255 - x) * k : x * (1 + k)))).toString(16).padStart(2, '0')).join('')}`; };
const blend = (a, b, t) => { const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = f(a), y = f(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };

function grower(c, r, line) {
  const at = (x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); };
  // Points along a bent line; bend is how far its middle leaves the straight way, as a part of its length.
  const curve = (x0, y0, x1, y1, bend = 0, n = 28) => { const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; const px = u * u * x0 + 2 * u * t * mx + t * t * x1, py = u * u * y0 + 2 * u * t * my + t * t * y1; return { x: px, y: py, a: Math.atan2(2 * u * (my - y0) + 2 * t * (y1 - my), 2 * u * (mx - x0) + 2 * t * (x1 - mx)), t }; }); };
  const stem = (pts, w0, w1, color) => {
    if (line) { c.strokeStyle = line.ink; c.lineWidth = Math.max(.9, w0 * .22); for (const s of w0 > 3.4 ? [-1, 1] : [0]) { c.beginPath(); pts.forEach((p, i) => { const w = (w0 + (w1 - w0) * p.t) / 2 * s; c[i ? 'lineTo' : 'moveTo'](p.x - Math.sin(p.a) * w, p.y + Math.cos(p.a) * w); }); c.stroke(); } return; }
    const edge = (s) => pts.map((p) => { const w = (w0 + (w1 - w0) * p.t) / 2 * s; return [p.x - Math.sin(p.a) * w, p.y + Math.cos(p.a) * w]; });
    const out = [...edge(1), ...edge(-1).reverse()]; c.beginPath(); out.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = color; c.fill();
    c.strokeStyle = tint(color, -.35); c.globalAlpha = .55; c.lineWidth = Math.max(.5, w0 * .16); c.beginPath(); edge(.8).forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); c.globalAlpha = 1;
  };
  // A petal or a leaf lying along +x from the origin.
  const blade = (len, wid, { full = .8, blunt = 1, teeth = 0, from, to = from, veins = 3, side = 0, vein = .3, alpha = .93, wave = .03, notch = .06 } = {}) => {
    const n = 26, end = teeth ? .93 : 1, ws = r() * 9, half = (t) => wid / 2 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(t, .999), full)), blunt) * (1 + wave * Math.sin(t * 11 + ws)) + .3;
    const up = [], down = []; for (let i = 0; i <= n; i++) { const t = i / n * end; up.push([len * t, -half(t)]); down.push([len * t, half(t) * (1 + wave * Math.sin(t * 9 + ws * 2))]); }
    const top = []; if (teeth) { const w = half(end); for (let i = 1; i < teeth * 6; i++) { const u = i / (teeth * 6), k = Math.abs(((u * teeth) % 1) - .5) * 2; top.push([len * (end + (1 - end) * (Math.sin(Math.PI * u) * .55 + .45) * 1.0 - notch * k * (.6 + .8 * r()) * (u > .06 && u < .94 ? 1 : 0)), -w + 2 * w * u]); } }
    const path = new Path2D(); [...up, ...top, ...down.reverse()].forEach(([x, y], i) => path[i ? 'lineTo' : 'moveTo'](x, y)); path.closePath();
    c.save();
    if (line) { c.fillStyle = line.paper; c.fill(path); }
    else { const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, tint(from, -.12)); g.addColorStop(.3, from); g.addColorStop(1, to); c.globalAlpha = alpha; c.fillStyle = g; c.fill(path); c.globalAlpha = 1; }
    c.save(); c.clip(path);
    c.strokeStyle = line ? line.ink : tint(from, -.45); c.globalAlpha = line ? .8 : vein;
    if (side) { // a leaf: a rib and side veins
      c.lineWidth = line ? 1 : Math.max(.8, wid * .035); c.beginPath(); c.moveTo(0, 0); c.lineTo(len * .97, 0); c.stroke(); c.lineWidth = line ? .7 : Math.max(.5, wid * .018); if (!line) c.globalAlpha = vein * .7;
      for (let i = 1; i < side; i++) for (const s of [-1, 1]) { const t = i / side * .92; c.beginPath(); c.moveTo(len * t, 0); c.quadraticCurveTo(len * (t + .06), s * half(t) * .5, len * (t + .15), s * half(t) * 1.05); c.stroke(); }
    } else for (let j = 0; j < veins; j++) { const u = veins > 1 ? j / (veins - 1) * 2 - 1 : 0; c.lineWidth = line ? .8 : .7 + r() * .7; c.beginPath(); c.moveTo(len * .02, 0); c.bezierCurveTo(len * .3, u * wid * .30, len * .6, u * wid * .46, len * (.97 - .06 * Math.abs(u) - r() * .05), u * wid * .40); c.stroke(); }
    if (!line) for (let i = 0; i < 5; i++) { const x = len * (.2 + .8 * r()), y = (r() - .5) * wid, R = wid * r.of(.1, .4), g = c.createRadialGradient(x, y, 0, x, y, R); const k = r() < .5 ? tint(from, -.4) : tint(to, .35); g.addColorStop(0, k); g.addColorStop(1, `${k}00`); c.globalAlpha = .16; c.fillStyle = g; c.fillRect(0, -wid, len * 1.1, wid * 2); }
    c.restore();
    c.strokeStyle = line ? line.ink : tint(from, -.4); c.globalAlpha = line ? 1 : .42; c.lineWidth = line ? line.w ?? 1.3 : 1; c.stroke(path); c.restore();
  };
  const dot = (x, y, R, color) => { c.beginPath(); c.arc(x, y, R, 0, 7); if (line) { c.fillStyle = line.paper; c.fill(); c.strokeStyle = line.ink; c.lineWidth = .9; c.stroke(); } else { c.fillStyle = color; c.fill(); } };
  return { at, curve, stem, blade, dot };
}

const GREEN = '#7e825f', OLIVE = '#918c63', SAGE = '#8d9886', STRAW = '#b69a63', ROSE = '#bf8a85', PLUM = '#8b6169', BLUE = '#768fa9', OCHRE = '#cd9b4e', IVORY = '#e9dcc0';

const PLANTS = {
  /** Cow parsley: umbels of umbels. */
  parsley(c, w, h, r, line, tone = '#c99d97') {
    const g = grower(c, r, line), S = w / 460;
    const umbel = (x, y, a, R, rays) => { for (let i = 0; i < rays; i++) { const u = (i / (rays - 1)) * 2 - 1, b = a + u * 1.18 + r.of(-.05, .05), L = R * (.80 + .22 * Math.cos(u * 1.3)) * r.of(.9, 1.06), ex = x + Math.cos(b) * L, ey = y + Math.sin(b) * L;
        g.stem(g.curve(x, y, ex, ey, u * .12), 2.4 * S, 1.3 * S, OLIVE);
        const m = 11 + (r() * 5 | 0); for (let j = 0; j < m; j++) { const v = (j / (m - 1)) * 2 - 1, d = b + v * 1.45, l = R * .17 * (.7 + .4 * r()) * (1 - .25 * Math.abs(v)), fx = ex + Math.cos(d) * l, fy = ey + Math.sin(d) * l;
          g.stem(g.curve(ex, ey, fx, fy, 0, 3), 1 * S, .8 * S, OLIVE); const k = blend(tone, r() < .5 ? '#f0dccb' : '#a96f6d', r() * .6); for (let q = 0; q < 5; q++) { const e = q * 1.2566 + r(), s = 2.5 * S * r.of(.8, 1.35); g.dot(fx + Math.cos(e) * s * .95, fy + Math.sin(e) * s * .95, s, tint(k, r.of(-.12, .22))); } if (!line) g.dot(fx, fy, 1.1 * S, '#8f6a4a'); } } };
    const foot = [w * .52, h * .985], top = [w * .50, h * .40], main = g.curve(...foot, ...top, .05);
    const p1 = main[14], p2 = main[19];
    g.stem(g.curve(p1.x, p1.y, w * .235, h * .33, -.10), 3.4 * S, 2.4 * S, OLIVE); umbel(w * .235, h * .33, -1.95, w * .185, 13);
    g.stem(g.curve(p2.x, p2.y, w * .77, h * .34, .10), 3.2 * S, 2.2 * S, OLIVE); umbel(w * .77, h * .34, -1.2, w * .17, 12);
    g.stem(main, 5.4 * S, 3.2 * S, GREEN); umbel(...top, -1.6, w * .36, 19);
    for (const [i, s] of [[12, -1], [8, 1]]) { const p = main[i]; for (let k = 0; k < 7; k++) { const t = k / 6, a = p.a + s * (1.05 - .12 * k), L = w * .21; g.at(p.x + Math.cos(p.a + s * .8) * L * t, p.y + Math.sin(p.a + s * .8) * L * t, a - s * .15 * (k % 2 ? 1 : -1) * 3.2, () => g.blade(w * (.11 - .055 * t), w * .03, { from: GREEN, to: OLIVE, side: 5, full: .85 })); } g.stem(g.curve(p.x, p.y, p.x + Math.cos(p.a + s * .8) * w * .21, p.y + Math.sin(p.a + s * .8) * w * .21, 0), 2 * S, 1 * S, OLIVE); }
  },
  /** A fern frond. */
  fern(c, w, h, r, line) {
    const g = grower(c, r, line), S = w / 400, axis = g.curve(w * .60, h * .985, w * .44, h * .02, -.09, 120);
    for (let i = 22, k = 0; i < 119; i += Math.max(2, 5.2 - i * .028), k++) for (const s of [-1, 1]) { const n = Math.min(119, Math.round(i + (s > 0 ? 1.5 : 0))), p = axis[n], t = (n - 22) / 97, L = w * .455 * Math.pow(Math.sin(Math.PI * Math.pow(t * .93 + .055, .60)), .9) * r.of(.93, 1.04); if (L < 5) continue;
      const a = p.a + s * (1.22 - .40 * t), pin = g.curve(p.x, p.y, p.x + Math.cos(a) * L, p.y + Math.sin(a) * L, -s * .09, 40), m = Math.max(3, Math.round(L / (11.5 * S))), col = blend(blend('#6d7a4c', '#8f8f58', r()), OCHRE, t < .08 ? .4 : r() * .18);
      for (let k2 = 1; k2 <= m; k2++) { const f = k2 / (m + .4), q = pin[Math.min(40, Math.round(f * 40))], l = (15.5 * Math.pow(Math.min(1, L / (w * .30)), .45) * (1 - .66 * f) + 1.5) * S; for (const z of [-1, 1]) g.at(q.x, q.y, q.a + z * (1.12 - .35 * f), () => g.blade(l, l * .60, { from: tint(col, -.08), to: tint(col, .10), veins: 1, full: .62, blunt: .62, vein: .3, alpha: .96 })); }
      g.at(pin[40].x, pin[40].y, pin[40].a, () => g.blade(7 * S, 4 * S, { from: col, veins: 0 })); g.stem(pin, 2 * S, .8 * S, '#7d7a50'); }
    g.stem(axis, 5 * S, 1.4 * S, '#86764a');
  },
  /** Cosmos: eight broad petals and leaves like threads. */
  cosmos(c, w, h, r, line, tone = ROSE) {
    const g = grower(c, r, line), S = w / 420;
    const threads = (p, s, L) => { const a = p.a + s * .75, ax = g.curve(p.x, p.y, p.x + Math.cos(a) * L, p.y + Math.sin(a) * L, -s * .14, 14); g.stem(ax, 2.2 * S, .9 * S, GREEN); for (let i = 3; i < 14; i += 2) for (const z of [-1, 1]) { const q = ax[i], l = L * .40 * (1.05 - q.t * .8), e = q.a + z * .62; g.stem(g.curve(q.x, q.y, q.x + Math.cos(e) * l, q.y + Math.sin(e) * l, -z * .12, 8), 1.8 * S, .7 * S, OLIVE); } };
    const flower = (x, y, R, tilt, squash) => { c.save(); c.translate(x, y); c.rotate(tilt); c.scale(1, squash); const n = 8; for (const pass of [0, 1]) for (let i = pass; i < n; i += 2) g.at(0, 0, i / n * 6.2832 + r.of(-.07, .07), () => g.blade(R * r.of(.94, 1.04), R * .62, { from: tone, to: blend(tone, '#ecccc4', .55), teeth: 3, full: .62, blunt: .72, veins: 9, vein: .24, alpha: .84, notch: .075 }));
      for (let i = 0; i < 90; i++) { const a = i * 2.39996, q = Math.sqrt(i / 90) * R * .16; g.dot(Math.cos(a) * q, Math.sin(a) * q, R * .022 * r.of(.8, 1.3), tint(OCHRE, r.of(-.38, .18))); } c.restore(); };
    const main = g.curve(w * .50, h * .985, w * .56, h * .24, .045); threads(main[7], -1, w * .36); threads(main[11], 1, w * .33); threads(main[4], 1, w * .30);
    const b = main[15], bud = g.curve(b.x, b.y, w * .20, h * .37, -.16); g.stem(bud, 2.8 * S, 2 * S, GREEN);
    g.at(w * .20, h * .37, -2.0, () => { for (const k of [-.42, .42, -.18, .2, 0]) g.at(0, 0, k, () => g.blade(w * .15, w * .072, { from: tone, to: blend(tone, '#ecccc4', .4), teeth: 2, full: .66, blunt: .8, veins: 5, alpha: .9 })); for (const k of [-.55, .55, 0]) g.at(-2 * S, 0, k, () => g.blade(w * .065, w * .026, { from: GREEN, veins: 1 })); });
    g.stem(main, 4.4 * S, 3 * S, GREEN); flower(w * .56, h * .235, w * .385, .2, .95);
  },
  /** Cornflower, pressed from the side. */
  cornflower(c, w, h, r, line, tone = BLUE) {
    const g = grower(c, r, line), S = w / 360;
    const head = (x, y, a, R) => g.at(x, y, a, () => {
      const trumpet = (b, L, W, col) => g.at(R * .10, 0, b, () => { const pts = [[0, -W * .06], [L * .45, -W * .10], [L * .70, -W * .30]]; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1, tip = i % 2 ? 1 : .80; pts.push([L * (tip - .10 * u * u) + (i % 2 ? 0 : -L * .015), u * W * .5]); } pts.push([L * .70, W * .30], [L * .45, W * .10], [0, W * .06]);
        const p = new Path2D(); pts.forEach(([X, Y], i) => p[i ? 'lineTo' : 'moveTo'](X, Y)); p.closePath(); if (line) { c.fillStyle = line.paper; c.fill(p); c.strokeStyle = line.ink; c.lineWidth = 1.1; c.stroke(p); } else { const q = c.createLinearGradient(0, 0, L, 0); q.addColorStop(0, tint(col, .25)); q.addColorStop(.5, col); q.addColorStop(1, tint(col, -.10)); c.fillStyle = q; c.globalAlpha = .88; c.fill(p); c.globalAlpha = .4; c.strokeStyle = tint(col, -.42); c.lineWidth = .9; c.stroke(p); }
        c.strokeStyle = line ? line.ink : tint(col, -.4); c.globalAlpha = line ? .7 : .3; c.lineWidth = .7; for (let i = 1; i < 10; i += 2) { const u = i / 10 * 2 - 1; c.beginPath(); c.moveTo(L * .3, 0); c.quadraticCurveTo(L * .68, u * W * .22, L * .90, u * W * .46); c.stroke(); } c.globalAlpha = 1; });
      const n = 13; for (const pass of [0, 1]) for (let i = pass; i < n; i += 2) { const u = i / (n - 1) * 2 - 1; trumpet(u * 1.75 + r.of(-.05, .05), R * r.of(.92, 1.08) * (1 - .10 * Math.abs(u)), R * .36, blend(tone, r() < .5 ? '#5b7196' : '#93a9c4', r() * .5)); }
      for (let i = 0; i < 17; i++) { const b = (i / 16 * 2 - 1) * .95, L = R * r.of(.34, .55); g.stem(g.curve(R * .1, 0, R * .1 + Math.cos(b) * L, Math.sin(b) * L, r.of(-.12, .12), 8), 2.2 * S, 1.5 * S, blend('#7b5a7e', PLUM, r())); g.dot(R * .1 + Math.cos(b) * L, Math.sin(b) * L, 2 * S, '#5e3e55'); }
      g.at(-R * .30, 0, 0, () => { g.blade(R * .46, R * .30, { from: '#6f7450', to: '#8d8a5a', full: .72, blunt: .6, veins: 0 }); c.lineWidth = 1; for (let row = 0; row < 5; row++) for (let k = -2; k <= 2; k++) { const X = R * (.07 + row * .085), Y = (k + (row % 2) * .5) * R * .062; if (Math.abs(Y) > R * .125) continue; c.strokeStyle = line ? line.ink : '#4d4c35'; c.globalAlpha = line ? .8 : .55; c.beginPath(); c.arc(X, Y, R * .045, -1.3, 1.3); c.stroke(); } c.globalAlpha = 1; }); });
    const main = g.curve(w * .46, h * .985, w * .50, h * .36, -.05), leaf = (p, s, L) => g.at(p.x, p.y, p.a + s * .42, () => g.blade(L, L * .10, { from: '#7f8a72', to: '#97a088', veins: 1, full: .7, blunt: .8 }));
    leaf(main[4], -1, h * .30); leaf(main[8], 1, h * .27); leaf(main[14], -1, h * .20);
    const b = main[13]; g.stem(g.curve(b.x, b.y, w * .80, h * .52, .14), 3 * S, 2.4 * S, '#7f8a72'); head(w * .80, h * .515, -.95, w * .20);
    g.stem(main, 4.4 * S, 3.2 * S, '#7f8a72'); head(w * .50, h * .355, -1.62, w * .40);
  },
  /** Buttercup. */
  buttercup(c, w, h, r, line, tone = OCHRE) {
    const g = grower(c, r, line), S = w / 380;
    const flower = (x, y, R, tilt, squash) => { c.save(); c.translate(x, y); c.rotate(tilt); c.scale(1, squash); for (const i of [0, 2, 4, 1, 3]) g.at(0, 0, i / 5 * 6.2832 + r.of(-.05, .05), () => g.blade(R, R * .98, { from: blend(tone, '#a8702c', .25), to: blend(tone, '#efcf83', .5), full: .60, blunt: .60, veins: 9, vein: .20, alpha: .88, wave: .02 })); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = R * r.of(.20, .33); g.stem([{ x: 0, y: 0, a, t: 0 }, { x: Math.cos(a) * q, y: Math.sin(a) * q, a, t: 1 }], 1.2 * S, 1 * S, '#b98433'); g.dot(Math.cos(a) * q, Math.sin(a) * q, 2.1 * S, '#a36f28'); } for (let i = 0; i < 24; i++) { const a = i * 2.4, q = Math.sqrt(i / 24) * R * .14; g.dot(Math.cos(a) * q, Math.sin(a) * q, 2.4 * S, '#8d8a4c'); } c.restore(); };
    const leaf = (x, y, a, L) => { for (const k of [-.95, .95, -.45, .45, 0]) g.at(x, y, a + k, () => g.blade(L * (1 - .22 * Math.abs(k)), L * .30, { from: GREEN, to: blend(GREEN, OCHRE, .25), side: 5, full: 1.15, teeth: 3, notch: .14, blunt: .8 })); };
    const main = g.curve(w * .47, h * .985, w * .56, h * .25, .05), b1 = main[13], b2 = main[17];
    leaf(main[5].x, main[5].y, main[5].a - 1.05, w * .33); leaf(main[8].x, main[8].y, main[8].a + 1.0, w * .28);
    g.stem(g.curve(b1.x, b1.y, w * .20, h * .39, -.12), 2.8 * S, 2 * S, OLIVE); flower(w * .20, h * .385, w * .165, .5, .86);
    g.stem(g.curve(b2.x, b2.y, w * .84, h * .43, .16), 2.6 * S, 2 * S, OLIVE); g.at(w * .84, h * .43, -.9, () => { for (const k of [-.4, .4, 0]) g.at(0, 0, k, () => g.blade(w * .12, w * .10, { from: tone, to: blend(tone, '#efcf83', .4), full: .62, blunt: .7, veins: 5 })); for (const k of [-.7, .7]) g.at(0, 0, k, () => g.blade(w * .06, w * .03, { from: GREEN })); });
    g.stem(main, 4 * S, 2.8 * S, OLIVE); flower(w * .56, h * .235, w * .285, -.2, .93);
  },
  /** A twig with grey-green leaves. */
  twig(c, w, h, r, line, tone = SAGE) {
    const g = grower(c, r, line), S = w / 300, axis = g.curve(w * .42, h * .985, w * .58, h * .10, -.10, 40);
    for (let i = 5; i < 40; i += 3) { const p = axis[i], s = ((i / 3) | 0) % 2 ? 1 : -1, L = w * (.44 - .17 * p.t) * r.of(.92, 1.06); g.at(p.x, p.y, p.a + s * r.of(.78, .98), () => g.blade(L, L * .40, { from: blend(tone, '#74806a', r() * .6), to: blend(tone, '#b9bfa6', .3 + .3 * r()), side: 7, full: .74, blunt: .8, vein: .28 })); }
    g.at(axis[40].x, axis[40].y, axis[40].a, () => g.blade(w * .26, w * .10, { from: tone, to: blend(tone, '#b9bfa6', .5), side: 6, full: .74, blunt: .8 })); g.stem(axis, 4.2 * S, 1.8 * S, '#8b7a5c');
  },
  /** Lavender, three stems. */
  lavender(c, w, h, r, line) {
    const g = grower(c, r, line), S = w / 260;
    for (const [x, top, b] of [[.24, .16, -.05], [.80, .22, .07], [.52, .035, .02]]) { const ax = g.curve(w * (.5 + (x - .5) * .18), h * .985, w * x, h * top, b, 60); g.stem(ax, 3 * S, 1.7 * S, SAGE);
      for (let k = 0; k < 9; k++) { const p = ax[Math.round(60 - k * (k > 6 ? 3.4 : 2.7))]; for (const u of [-1, 1, -.55, .55, 0]) { const L = w * (.066 + .006 * k) * r.of(.85, 1.1); g.at(p.x, p.y, p.a + u * .85, () => g.blade(L, L * .52, { from: blend('#7b7a9b', PLUM, r() * .35), to: blend('#9d9ab4', '#c4b7c6', r() * .6), full: .72, blunt: .7, veins: 3 })); } }
      for (const s of [-1, 1]) { const p = ax[8 + (r() * 8 | 0)]; g.at(p.x, p.y, p.a + s * .30, () => g.blade(h * .20, h * .017, { from: SAGE, to: blend(SAGE, STRAW, .3), veins: 1, full: .7 })); } }
  },
};
