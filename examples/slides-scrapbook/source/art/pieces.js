// The papers and cut-outs of the deck, one line or two each: size, what is drawn on it, and which paper it is.
const plant = (name, w, h, seed, tone, margin = 10) => ({ w, h, seed, sticker: { margin, gap: 22 }, draw: (c, W, H, r) => { c.translate(38, 36); PLANTS[name](c, W - 76, H - 70, r, null, tone); }, glsl: 'vec4 piece(vec2 p) { vec4 a = vec4(0); sticker(a, p); return a; }' });
const v2 = (x, y) => `vec2(${(+x).toFixed(1)}, ${(+y).toFixed(1)})`, f1 = (x) => (+x).toFixed(3);
/** A sheet torn all round. m: room for its shadow. */
const ragged = (w, h, face, { m = 30, seed = 1, amp = 14, lip = 12, round = 6, draw, quality, scale } = {}) => ({ w, h, draw, seed, quality, scale, glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); vec2 c = ${v2(w / 2 - 3, h / 2 - 5)}, b = ${v2(w / 2 - m - amp, h / 2 - m - amp)};
  float d = sdRect(p, c, b, ${f1(round)}); vec2 q = p - vec2(4, 7); shade(a, sdRect(q, c, b, ${f1(round)}) + wob(q, ${f1(seed)}, ${f1(amp)}), sdRect(p - vec2(8, 15), c, b, ${f1(round)}) + wob(p, ${f1(seed)}, ${f1(amp * .7)}), 22.);
  vec3 f = ${face}; torn(a, p, d, ${f1(seed)}, ${f1(amp)}, ${f1(lip)}, f); return a; }` });
/** A sheet cut straight. */
const trimmed = (w, h, face, { m = 28, round = 3, draw, seed = 1, quality, lift = 22, scale } = {}) => ({ w, h, draw, seed, quality, scale, glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); vec2 c = ${v2(w / 2 - 2, h / 2 - 5)}, b = ${v2(w / 2 - m, h / 2 - m)}; float bow = .8 * (gn(p / 160.) - .5) * 3.;
  shade(a, sdRect(p - vec2(3, 5), c, b, ${f1(round)}), sdRect(p - vec2(7, 14), c, b, 8.), ${f1(lift)}); vec3 f = ${face}; cut(a, sdRect(p, c, b, ${f1(round)}) + bow, f); return a; }` });
const rules = (pitch, first, k = .7) => `f = mix(f, hex(0x9fb4c3), ${f1(k)} * smoothstep(1.5, .5, abs(mod(p.y - ${f1(first)}, ${f1(pitch)}) - ${f1(pitch / 2)})) * (.7 + .5 * gn(p / 8.)));`;
const line = (ink, w = 1.3) => ({ ink, paper: '#ffffff', w });
const hatch = (c, x0, y0, x1, y1, step, jitter, r) => { for (let y = y0; y < y1; y += step) { c.beginPath(); c.moveTo(x0, y + r.of(-jitter, jitter)); c.lineTo(x1, y + r.of(-jitter, jitter)); c.stroke(); } };

const PIECES = {
  // Grounds: they fill the slide.
  'ground-cream': { w: 1920, h: 1080, quality: 72, glsl: `vec4 piece(vec2 p) { return vec4(sheet(p, handmade(0xefe6d6)), 1); }` },
  'ground-kraft': { w: 1920, h: 1080, quality: 72, glsl: `vec4 piece(vec2 p) { Look k = kraft(0xc2a588); k.crush = .15; k.size = 330.; return vec4(sheet(p, k), 1); }` },
  'ground-blue': { w: 1920, h: 1080, quality: 72, glsl: `vec4 piece(vec2 p) { Look k = handmade(0xabbcc7); k.crush = .06; k.size = 420.; return vec4(sheet(p, k), 1); }` },

  // Torn layers that come in from a corner or an edge.
  'corner-kraft': { w: 980, h: 560, glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); vec2 A = vec2(880, -200), B = vec2(700, 240), C = vec2(430, 380), D = vec2(-200, 430);
    float d = smax_(smax_(sdLine(p, A, B), sdLine(p, B, C), 90.), sdLine(p, C, D), 90.); shade(a, d + wob(p - vec2(4, 7), 5., 17.) - 5., d - 12. + wob(p, 5., 10.), 24.);
    Look k = kraft(0xb6967a); k.crush = .13; k.size = 260.; torn(a, p, d, 5., 17., 19., sheet(p, k)); return a; }` },
  'botanical': { w: 860, h: 860, seed: 21, draw: (c, w, h, r) => { const L = line('#6d5a44', 1.5); c.strokeStyle = '#7d6a50'; c.lineWidth = 2.4; c.strokeRect(70, 70, w + 80, h - 118); c.lineWidth = 1; c.strokeRect(80, 80, w + 80, h - 138);
      const set = (name, x, y, W, H, a) => { c.save(); c.translate(x, y); c.rotate(a); PLANTS[name](c, W, H, r, L); c.restore(); }; set('twig', 560, 80, 280, 700, .16); set('cosmos', 230, 150, 400, 650, -.05); set('buttercup', 120, 440, 260, 370, -.22); set('lavender', 640, 330, 190, 470, .05); },
    glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); float d = smax_(sdLine(p, vec2(26, 900), vec2(120, 400)), smax_(sdLine(p, vec2(120, 400), vec2(400, 96)), sdLine(p, vec2(400, 96), vec2(900, 40)), 80.), 80.);
    shade(a, d + wob(p + vec2(3, 4), 11., 15.) - 4., d - 9. + wob(p, 11., 9.), 24.); Look k = handmade(0xe7dcc0); k.mottle = .22; k.crush = .05; k.size = 300.; vec3 f = sheet(p, k); f *= mix(vec3(1), vec3(.95, .89, .78), smoothstep(-90., 0., d) * .8 + .5 * smoothstep(.62, .85, fbm(p / 120. + 9.)));
    f *= 1. - .30 * smoothstep(.80, .92, gn(p / 13. + 60.)) * smoothstep(.5, .8, gn(p / 150. + 9.)); f = print(f, p, .80); torn(a, p, d, 11., 15., 13., f); return a; }` },
  'toile': { w: 1000, h: 1140, seed: 33, draw: (c, w, h, r) => { const L = line('#7f97ab', 1.6); const set = (n, x, y, W, H, a) => { c.save(); c.translate(x, y); c.rotate(a); c.translate(-W / 2, -H / 2); PLANTS[n](c, W, H, r, L); c.restore(); };
      set('cosmos', 200, 250, 300, 460, -.35); set('twig', 520, 210, 210, 440, .5); set('cornflower', 830, 300, 280, 480, .15); set('buttercup', 470, 620, 300, 440, -.1); set('lavender', 150, 730, 170, 420, .3); set('twig', 830, 800, 210, 460, -.5); set('cosmos', 540, 1000, 280, 420, .5); set('cornflower', 230, 1080, 250, 420, -.3); },
    glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); float d = sdLine(p, vec2(70, 1200), vec2(96, -60)); d += 26. * (gn(vec2(p.y / 260., 3.)) - .5) * 2.; shade(a, d + wob(p + vec2(3, 2), 13., 14.) - 4., d - 9. + wob(p, 13., 9.), 24.);
    vec3 f = sheet(p, handmade(0xc9d4da)); f = print(f, p, .72); torn(a, p, d, 13., 14., 15., f); return a; }` },

  // Papers to write on.
  'note': { w: 1040, h: 580, glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); vec2 c = vec2(520, 285), b = vec2(478, 226); float t = abs(p.y - c.y) - b.y, x = sdRect(p, c, vec2(478, 400), 3.); vec2 q = p - vec2(4, 7);
    shade(a, max(abs(q.y - c.y) - b.y + wob(q, 3., 17.), sdRect(q, c, vec2(478, 400), 3.)), max(abs(p.y - 15. - c.y) - b.y + wob(p, 3., 10.), sdRect(p - vec2(8, 0), c, vec2(478, 400), 3.)), 22.);
    vec3 f = sheet(p, smooth_(0xf9f6ef)); ${rules(74, 0, .75)} half_torn(a, p, t, x, 3., 17., 13., f); return a; }` },
  'note-tall': { w: 760, h: 600, glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); vec2 c = vec2(380, 295), b = vec2(340, 252); float t = abs(p.y - c.y) - b.y, x = sdRect(p, c, vec2(340, 400), 3.); vec2 q = p - vec2(4, 7);
    shade(a, max(abs(q.y - c.y) - b.y + wob(q, 5., 17.), sdRect(q, c, vec2(340, 400), 3.)), max(abs(p.y - 15. - c.y) - b.y + wob(p, 5., 10.), sdRect(p - vec2(8, 0), c, vec2(340, 400), 3.)), 22.);
    vec3 f = sheet(p, smooth_(0xf9f6ef)); ${rules(66, -2, .75)} half_torn(a, p, t, x, 5., 17., 13., f); return a; }` },
  'sheet': ragged(1460, 860, 'sheet(p, handmade(0xf7f1e5))', { seed: 17, amp: 15, lip: 15 }),
  'page': trimmed(1720, 900, 'sheet(p, handmade(0xf6efe2)); f *= 1. - .10 * smoothstep(-70., 0., sdRect(p, c, b, 4.)) * vec3(.5, .8, 1.3)', { round: 5 }),
  'letter': ragged(960, 1060, 'sheet(p, handmade(0xf8f2e6)); fold(f, p.y - 372. - 3. * sin(p.x / 200.), 1., p); fold(f, p.y - 700. + 3. * sin(p.x / 260.), -1., p)', { seed: 23, amp: 3.2, lip: 4, round: 4 }),
  'ruled': { w: 1000, h: 1120, glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); vec2 c = vec2(498, 560), b = vec2(470, 526); float x = sdRect(p, c, b, 6.), t = 26. - p.y + 8.; vec2 q = p - vec2(4, 7); shade(a, max(sdRect(q, c, b, 6.), t + wob(q, 29., 9.)), max(sdRect(p - vec2(8, 15), c, b, 8.), t + wob(p, 29., 6.)), 22.);
    vec3 f = sheet(p, smooth_(0xf9f6ed)); ${rules(58, 95, .75)} f = mix(f, hex(0xcf9f98), .8 * smoothstep(1.8, .6, abs(p.x - 158.)));
    float hole = min(min(length(p - vec2(88, 180)), length(p - vec2(88, 560))), length(p - vec2(88, 940))) - 15.; f *= 1. - .12 * smoothstep(4., 0., hole); half_torn(a, p, t, max(x, -hole), 29., 9., 9., f); return a; }` },
  'ledger': trimmed(1640, 830, 'sheet(p, smooth_(0xeaece0)); f *= 1. - .09 * smoothstep(-80., 0., sdRect(p, c, b, 4.)) * vec3(.6, .7, 1.2); f = mix(f, hex(0xb9c7c4), .55 * smoothstep(-1., 1., 118. - p.y))', { round: 8 }),
  'folded': trimmed(1260, 960, 'sheet(p, handmade(0xf1e8d2)); f *= 1. - .16 * smoothstep(.55, .85, fbm(p / 170. + 3.)) * vec3(.4, .7, 1.2); fold(f, p.x - 330., 1., p); fold(f, p.x - 630., -1., p); fold(f, p.x - 930., 1., p); fold(f, p.y - 478., -1., p)', { round: 4 }),
  'strip-kraft': ragged(1000, 250, 'sheet(p, kraft(0xb99a7d))', { seed: 8, amp: 13, lip: 15, round: 14 }),
  'strip-rose': ragged(1000, 250, 'sheet(p, handmade(0xcfa8a0))', { seed: 41, amp: 11, lip: 14, round: 10 }),
  'strip-cream': ragged(1000, 250, 'sheet(p, handmade(0xf8f2e6))', { seed: 59, amp: 11, lip: 12, round: 10 }),
  'envelope': trimmed(940, 640, `sheet(p, handmade(0xf3ead8)); { vec2 e = abs(p - c) - b; float band = max(e.x, e.y); float s = fract((p.x + p.y) / 92.); float on = smoothstep(-24.5, -23.5, band); vec3 k = s < .28 ? hex(0xb8807c) : s > .5 && s < .78 ? hex(0x7f98ae) : f; f = mix(f, mix(f, k, .85 * (.8 + .3 * gn(p / 7.))), on); }
    { float s = min(sdSeg(p, vec2(28, 28), vec2(400, 330)), sdSeg(p, vec2(912, 28), vec2(540, 330))); f *= 1. - .03 * exp(-s * s / 30.); }`, { round: 6 }),

  // Index dividers: the same card, its tab further along each time.
  ...Object.fromEntries([['kraft', 'kraft(0xbd9e81)', 60], ['rose', 'handmade(0xd0aba3)', 350], ['cream', 'handmade(0xf5edde)', 640], ['blue', 'handmade(0xa6b9c6)', 930], ['straw', 'handmade(0xdcc48f)', 1220]].map(([n, k, x]) => [`divider-${n}`, { w: 1660, h: 340, glsl: `
    float card(vec2 p) { float b = sdRect(p, vec2(830, 330), vec2(800, 236), 10.), t = sdRect(p, vec2(${x + 190}, 90), vec2(160, 70), 20.); return -smax_(-b, -t, 26.) ; }
    vec4 piece(vec2 p) { vec4 a = vec4(0); shade(a, card(p - vec2(1, -2)), card(p - vec2(3, -9)), 20.); vec3 f = sheet(p, ${k}); float d = card(p); f *= 1. + .05 * smoothstep(-5., -1., d); cut(a, d, f); return a; }` }])),

  // Tickets.
  ...Object.fromEntries([['kraft', 'kraft(0xc6a88a)', '#6b4d36'], ['cream', 'smooth_(0xf5eddb)', '#8a5e58'], ['blue', 'smooth_(0xb4c4ce)', '#3f566a'], ['rose', 'smooth_(0xdab9b0)', '#77484a']].map(([n, k, ink]) => [`ticket-${n}`, { w: 380, h: 600, seed: 3, draw: (c, w, h, r) => {
      c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2.6; c.strokeRect(46, 46, w - 96, 362); c.lineWidth = 1; c.strokeRect(53, 53, w - 110, 348);
      for (const [x, y] of [[46, 46], [w - 50, 46], [46, 408], [w - 50, 408]]) { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.restore(); c.lineWidth = 2; c.beginPath(); c.arc(x, y, 17, 0, 7); c.save(); c.clip(new Path2D(`M46 46H${w - 50}V408H46Z`)); c.stroke(); c.restore(); }
      c.setLineDash([9, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(44, 443); c.lineTo(w - 48, 443); c.stroke(); c.setLineDash([]); },
    glsl: `float form(vec2 p) { float d = sdRect(p, vec2(188, 294), vec2(162, 270), 8.); d = max(d, 17. - min(length(p - vec2(26, 443)), length(p - vec2(350, 443)))); vec2 q = vec2(mod(p.x - 26., 23.14) - 11.57, min(abs(p.y - 24.), abs(p.y - 564.))); return max(d, 6. - length(q)); }
    vec4 piece(vec2 p) { vec4 a = vec4(0); shade(a, form(p - vec2(3, 5)), form(p - vec2(6, 12)), 16.); vec3 f = sheet(p, ${k}); f *= 1. - .07 * smoothstep(-50., 0., sdRect(p, vec2(188, 294), vec2(162, 270), 8.)); f = print(f, p, .8); cut(a, form(p), f); return a; }` }])),

  // Stamps: our own engravings, with room above for a number.
  ...Object.fromEntries([['lake', '#5d7689', 0xdfe5e4], ['jar', '#9a5f5a', 0xf0ddd2], ['boat', '#6f6a45', 0xe9e3c8], ['path', '#8a6238', 0xf0e0c2]].map(([n, inkC, bg], i) => [`stamp-${n}`, { w: 420, h: 520, seed: 60 + i, draw: (c, w, h, r) => engrave(n, c, w, h, r, inkC), glsl: `
    float form(vec2 p) { vec2 c = vec2(207, 254), b = vec2(180, 230); float d = sdRect(p, c, b, 0.); vec2 s = vec2(360. / 15., 460. / 19.); vec2 l = p - (c - b); float hx = length(vec2(mod(l.x, s.x) - s.x * .5, abs(p.y - c.y) - b.y)), hy = length(vec2(abs(p.x - c.x) - b.x, mod(l.y, s.y) - s.y * .5)); return max(d, 7.4 - min(hx, hy)); }
    vec4 piece(vec2 p) { vec4 a = vec4(0); shade(a, form(p - vec2(3, 5)), form(p - vec2(6, 12)), 15.); vec3 f = sheet(p, smooth_(0xfbf8f0)); f = mix(f, f * hex(${bg}), smoothstep(1., -1., sdRect(p, vec2(207, 254), vec2(156, 206), 2.))); f = print(f, p, .92); cut(a, form(p), f); return a; }` }])),
  'postmark': { w: 460, h: 260, seed: 5, draw: (c, w, h, r) => { c.strokeStyle = c.fillStyle = '#3d4650'; c.lineWidth = 5; const o = [130, 130]; c.beginPath(); c.arc(...o, 108, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(...o, 72, 0, 7); c.stroke();
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; c.lineWidth = i % 2 ? 2.5 : 6; c.beginPath(); c.moveTo(o[0] + Math.cos(a) * (i % 2 ? 80 : 84), o[1] + Math.sin(a) * (i % 2 ? 80 : 84)); c.lineTo(o[0] + Math.cos(a) * (i % 2 ? 100 : 96), o[1] + Math.sin(a) * (i % 2 ? 100 : 96)); c.stroke(); }
      c.lineWidth = 4; for (const y of [-22, 0, 22]) { c.beginPath(); for (let x = -48; x <= 48; x += 3) c[x === -48 ? 'moveTo' : 'lineTo'](o[0] + x * Math.sqrt(1 - (y / 72) ** 2), o[1] + y + 6 * Math.sin(x / 9)); c.stroke(); }
      c.lineWidth = 4.5; for (let i = 0; i < 6; i++) { c.beginPath(); for (let x = 250; x <= 446; x += 4) c[x === 250 ? 'moveTo' : 'lineTo'](x, 48 + i * 32 + 9 * Math.sin(x / 17)); c.stroke(); } },
    glsl: `vec4 piece(vec2 p) { vec4 s = src(p + 1.2 * (vec2(gn(p / 4.), gn(p / 4. + 9.)) - .5)); return s * .78 * smoothstep(.16, .55, gn(p / 60.) * .6 + gn(p / 3.) * .5 + .02); }` },

  // Washi tape, see-through, its ends torn off by hand.
  ...Object.fromEntries([['straw', 0xdcc08a, 0xc9a767, 'step(.5, fract((p.x + p.y) / 26.)) * .0'], ['blue', 0xa9bccb, 0xeef1ee, 'smoothstep(.40, .46, abs(fract((p.x + p.y) / 30.) - .5) * 2.) * .75'], ['rose', 0xd6aaa3, 0xf7ece4, 'smoothstep(5.6, 4.6, length(mod(p + vec2(0., 12. * step(1., mod(floor(p.x / 24.), 2.))), 24.) - 12.)) * .85']].map(([n, c1, c2, k]) => [`tape-${n}`, { w: 340, h: 110, glsl: `
    float form(vec2 p) { float z = abs(fract(p.y / 9.) - .5) * 9.; return max(abs(p.y - 52.) - 36. + .8 * (gn(p / 40.) - .5), abs(p.x - 168.) - 146. + z * .8 + 7. * (gn(vec2(p.y / 13., step(168., p.x) * 9.)) - .5)); }
    vec4 piece(vec2 p) { vec4 a = vec4(0); float d = form(p), s = .20 * smoothstep(7., -7., form(p - vec2(3, 6))); vec3 f = sheet(p, smooth_(${c1})); f = mix(f, hex(${c2}), ${k}); float w = gn(vec2(p.x / 7., p.y / 90.)); f *= 1. + .16 * (smoothstep(.62, .75, w) - smoothstep(.40, .28, w)) * gn(p / 50.); f *= 1. + .06 * smoothstep(4., 0., abs(d + 3.)); float cover = smoothstep(.6, -.6, d), al = ${n === 'straw' ? '.80' : '.86'};
      put(a, vec4(vec3(.17, .12, .08) * s, s * 1.)); a *= 1. - cover; return a + vec4(f * al, al) * cover; }` }])),
  'clip': { w: 90, h: 220, draw: (c) => { const run = (color, w, dx = 0) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(31 + dx, 74); c.lineTo(31 + dx, 178); c.arc(45 + dx, 178, 14, Math.PI, 0, true); c.lineTo(59 + dx, 34); c.arc(39.5 + dx, 34, 19.5, 0, Math.PI, true); c.lineTo(20 + dx, 66); c.stroke(); }; c.lineCap = 'round'; run('#5d5a55', 7.5); run('#8f8b84', 6); run('#c9c5bc', 3.4, -.6); run('#f6f3ec', 1.3, -1.2); c.globalCompositeOperation = 'destination-out'; c.fillRect(0, 62, 25.5, 160); },
    glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); lay(a, p, vec2(3, 6), 5., .55); return a; }` },
  'film': { w: 1960, h: 400, glsl: `vec4 piece(vec2 p) { vec4 a = vec4(0); float d = sdRect(p, vec2(980, 192), vec2(1100, 172), 2.); vec2 q = vec2(mod(p.x, 46.) - 23., abs(p.y - 192.) - 146.); float hole = sdRect(q, vec2(0), vec2(12, 9), 4.); d = max(d, -hole);
    vec2 u = p - vec2(5, 10); float s = sdRect(u, vec2(980, 192), vec2(1100, 172), 2.); s = max(s, -sdRect(vec2(mod(u.x, 46.) - 23., abs(u.y - 192.) - 146.), vec2(0), vec2(12, 9), 4.)); shade(a, s, s - 4., 16.);
    vec3 f = hex(0x30261f) * (1. + .22 * smoothstep(.45, .8, fbm(vec2(p.x / 320. + p.y / 500., p.y / 700.))) + .05 * (gn(p / 4.) - .5)); f = mix(f, hex(0xc98a4a), .55 * smoothstep(1., -1., sdRect(vec2(mod(p.x, 368.) - 184., abs(p.y - 192.) - 121.), vec2(0), vec2(16, 3), 1.))); f += .05 * smoothstep(1.5, .5, abs(d + 2.)); cut(a, d, f); return a; }` },
  'ring': { w: 380, h: 380, glsl: `vec4 piece(vec2 p) { vec2 q = p - 190.; float r = length(q) + 5. * (gn(q / 60. + 9.) - .5) * 2., t = atan(q.y, q.x); float w = gn(vec2(cos(t), sin(t)) * 1.7 + 4.); float k = .55 * smoothstep(4.5, 1., abs(r - 158.)) * smoothstep(.2, .7, w) + .22 * smoothstep(150., 158., r) * smoothstep(172., 160., r) + .10 * smoothstep(158., 120., r) * smoothstep(.45, .75, gn(p / 60. + 3.)); k *= .75 + .5 * gn(p / 9.); k += .35 * smoothstep(5., 3., length(q - vec2(150, -96))) + .3 * smoothstep(3.4, 2., length(q - vec2(166, -72))); return vec4(hex(0x9c6b4a) * k, k) * .55; }` },

  // Pressed plants.
  'parsley': plant('parsley', 460, 760, 3),
  'fern': plant('fern', 420, 760, 4),
  'cosmos': plant('cosmos', 430, 760, 5),
  'cornflower': plant('cornflower', 380, 760, 6),
  'buttercup': plant('buttercup', 400, 700, 7),
  'twig': plant('twig', 320, 700, 8),
  'lavender': plant('lavender', 300, 700, 9),
};

/** The pictures on the stamps: line engraving in one ink. The top 45% stays open for a number. */
function engrave(name, c, w, h, r, inkC) {
  const X0 = 51, Y0 = 48, X1 = 363, Y1 = 460; c.strokeStyle = c.fillStyle = inkC; c.lineWidth = 3; c.strokeRect(X0 + 7, Y0 + 7, X1 - X0 - 14, Y1 - Y0 - 14); c.save(); c.beginPath(); c.rect(X0 + 13, Y0 + 13, X1 - X0 - 26, Y1 - Y0 - 26); c.clip();
  const shape = (d, hatchStep, a = 0, lw = 1.2, fill = '#fff') => { const p = new Path2D(d); c.fillStyle = fill; c.fill(p); c.save(); c.clip(p); if (hatchStep) { c.translate(207, 330); c.rotate(a); c.lineWidth = lw; hatch(c, -330, -330, 330, 330, hatchStep, .25, r); } c.restore(); c.lineWidth = 2.4; c.strokeStyle = inkC; c.stroke(p); c.fillStyle = inkC; };
  const waves = (y0, y1, step) => { c.lineWidth = 1.5; for (let y = y0, k = 0; y < y1; y += step, k++) for (let x = X0 + (k % 2) * 26 - 30; x < X1; x += 58) { const l = r.of(26, 50); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 4, y - 5, x + l / 2, y); c.quadraticCurveTo(x + l * .75, y + 5, x + l, y); c.stroke(); } };
  c.lineWidth = .8; hatch(c, X0, Y0 + 150, X1, 330, 5.5, .1, r); // the sky darkens towards the ground
  if (name === 'lake') { c.save(); c.beginPath(); c.arc(276, 262, 30, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.4; c.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; c.lineWidth = 1.6; c.beginPath(); c.moveTo(276 + Math.cos(a) * 37, 262 + Math.sin(a) * 37); c.lineTo(276 + Math.cos(a) * (i % 2 ? 46 : 54), 262 + Math.sin(a) * (i % 2 ? 46 : 54)); c.stroke(); } c.restore();
    shape('M40 330 C90 262 130 252 170 290 C200 316 240 330 300 300 C340 282 370 290 380 300 V380 H40Z', 6, -.5); shape('M40 352 C110 306 170 330 220 346 C280 362 330 330 380 322 V400 H40Z', 4.5, .35); shape('M40 366 H380 V470 H40Z', 0); waves(380, 456, 13); }
  if (name === 'jar') { shape('M40 400 H380 V470 H40Z', 6, 0); shape('M140 268 H274 C292 284 296 300 296 322 V406 C296 424 288 432 270 432 H144 C126 432 118 424 118 406 V322 C118 300 122 284 140 268Z', 0); c.save(); c.clip(new Path2D('M126 312 H288 V426 H126Z')); for (let y = 326; y < 436; y += 25) for (let x = 134 + ((y / 25) | 0) % 2 * 13; x < 292; x += 27) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 13.4, 0, 7); c.fill(); c.lineWidth = 1.8; c.stroke(); c.lineWidth = 1; for (let k = 1; k < 5; k++) { c.beginPath(); c.arc(x, y, 13.4 - k * 2.4, .1, 1.9); c.stroke(); } } c.restore(); c.fillStyle = inkC;
    shape('M160 336 H254 V398 H160Z', 0); c.lineWidth = 1; c.strokeRect(166, 342, 82, 50); c.lineWidth = 1.6; for (const y of [360, 374]) { c.beginPath(); c.moveTo(178, y); c.lineTo(236, y); c.stroke(); } shape('M122 262 C130 250 138 240 146 230 C180 222 234 222 268 230 C276 240 284 250 292 262 C280 270 272 262 262 270 C250 264 240 272 228 268 C214 274 200 268 186 272 C174 266 164 272 152 266 C140 270 130 268 122 262Z', 5, .7); c.lineWidth = 3; c.beginPath(); c.moveTo(142, 252); c.quadraticCurveTo(207, 262, 272, 252); c.stroke(); }
  if (name === 'boat') { shape('M40 306 C100 284 150 296 200 292 C260 286 320 292 380 280 V350 H40Z', 5, .25); shape('M40 338 H380 V470 H40Z', 0); waves(352, 456, 13); shape('M96 344 C150 364 262 364 322 336 C316 376 290 398 262 400 H152 C122 398 104 376 96 344Z', 5, .02); shape('M96 344 C150 364 262 364 322 336 L318 350 C262 376 152 376 100 358Z', 0); c.lineWidth = 6; c.beginPath(); c.moveTo(168, 318); c.lineTo(292, 424); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = inkC; shape('M284 414 L300 406 L328 436 C330 446 318 452 310 446Z', 0); c.lineWidth = 1.6; for (const y of [410, 420]) { c.beginPath(); c.moveTo(120, y); c.lineTo(262, y + 1); c.stroke(); } }
  if (name === 'path') { shape('M40 330 C110 288 180 300 230 318 C290 338 330 322 380 306 V470 H40Z', 6, -.2, 1); shape('M196 470 C150 430 262 410 226 380 C206 362 186 352 210 330 L222 332 C212 352 236 358 256 380 C296 420 214 432 268 470Z', 0); const pine = (x, y, s) => { shape(`M${x - 3 * s} ${y} V${y - 16 * s} H${x + 3 * s} V${y}Z`, 0); for (const [d, k] of [[12, 30], [32, 24], [52, 17]]) shape(`M${x} ${y - (d + 40) * s} L${x + k * s} ${y - d * s} Q${x} ${y - (d - 6) * s} ${x - k * s} ${y - d * s}Z`, 3.6, .9, 1.1); }; pine(108, 404, 1.25); pine(152, 372, .8); pine(318, 418, 1.4); pine(278, 360, .7); }
  c.restore();
}
