// Draws this template's ink cut-outs: thick black line, white fill, spots of brick, ochre and lilac, no background.
//   node examples/slides-illustrated-story/source/art/draw.mjs      (from this repository's top folder)
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = dirname(fileURLToPath(import.meta.url));
const INK = '#141414', WHITE = '#ffffff', BRICK = '#a8452c', OCHRE = '#dc9440', LILAC = '#b99cf7', BUTTER = '#fbe17a', PINK = '#f6c9cf', LEAF = '#5d7a4a';
const W = 9;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r1 = (n) => Math.round(n * 10) / 10;
const at = (x, y, a, s, body) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)}) scale(${s})">${body}</g>`;
const line = (d, w = W, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, fill = WHITE, w = W) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const flat = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const oval = (x, y, rx, ry, fill = WHITE, w = W) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`);

/** A leaf growing up from 0,0. `kind`: plain, veined, dotted or half. */
function leaf(len, wid, fill = WHITE, kind = 'veined') {
  const edge = `M0 0C${wid} ${-len * 0.25} ${wid * 0.95} ${-len * 0.72} 0 ${-len}C${-wid * 0.95} ${-len * 0.72} ${-wid} ${-len * 0.25} 0 0Z`;
  const dark = fill === INK || fill === BRICK || fill === LEAF;
  const c = dark ? WHITE : INK;
  let out = shape(edge, fill);
  if (kind === 'half') out += flat(`M0 0C${wid} ${-len * 0.25} ${wid * 0.95} ${-len * 0.72} 0 ${-len}Z`, INK);
  if (kind === 'veined') {
    out += line(`M0 ${-len * 0.06}L0 ${-len * 0.84}`, 5, c);
    for (let t = 0.24; t < 0.75; t += 0.17) out += line(`M0 ${-len * t}L${wid * 0.44} ${-len * (t + 0.12)}M0 ${-len * t}L${-wid * 0.44} ${-len * (t + 0.12)}`, 4, c);
  }
  if (kind === 'dotted') for (let i = 0; i < 9; i++) { const t = 0.2 + i * 0.07; out += `<circle cx="${r1((rnd() - 0.5) * wid * Math.sin(Math.PI * t) * 1.05)}" cy="${r1(-len * t)}" r="4.5" fill="${c}"/>`; }
  return out;
}
/** A stem with leaves in pairs, `h` tall, bending by `bend`. */
function sprig(h, { bend = 40, pairs = 4, size = 90, wide = 34, fills = [WHITE], kinds = ['veined'], tip = true } = {}) {
  const p = (t) => [bend * t * t, -h * t];
  let out = line(`M0 0Q${bend * 0.05} ${-h * 0.5} ${bend} ${-h}`);
  for (let i = 0; i < pairs; i++) {
    const t = 0.22 + (i / pairs) * 0.72;
    const [x, y] = p(t);
    const k = 1 - t * 0.42;
    for (const side of [-1, 1]) {
      const n = i * 2 + (side > 0 ? 1 : 0);
      out += at(x, y, side * (62 - t * 14) + bend * 0.12, r1(k * 10) / 10, leaf(size, wide, fills[n % fills.length], kinds[n % kinds.length]));
    }
  }
  if (tip) out += at(bend, -h + 6, bend * 0.2, 0.62, leaf(size, wide, fills[0], kinds[0]));
  return out;
}
/** A pot standing on 0,0, `w` wide at the rim. */
function pot(w, h, fill = WHITE, pattern = 'stripes') {
  const b = w * 0.36, t = w * 0.46;
  let out = shape(`M${-t} ${-h}L${-b} -6Q${-b} 0 ${-b + 8} 0L${b - 8} 0Q${b} 0 ${b} -6L${t} ${-h}Z`, fill);
  const c = fill === WHITE || fill === BUTTER || fill === PINK || fill === OCHRE ? INK : WHITE;
  if (pattern === 'stripes') for (const y of [0.34, 0.5]) out += line(`M${-(b + (t - b) * y) + 8} ${-h * y}L${(b + (t - b) * y) - 8} ${-h * y}`, 7, c);
  if (pattern === 'zigzag') { let d = `M${-w * 0.36} ${-h * 0.34}`; for (let i = 1; i <= 8; i++) d += `L${r1(-w * 0.36 + (i * w * 0.72) / 8)} ${-h * (i % 2 ? 0.58 : 0.34)}`; out += line(d, 7, c); }
  if (pattern === 'dots') for (let i = 0; i < 12; i++) out += `<circle cx="${r1((i % 4 - 1.5) * w * 0.17 + (Math.floor(i / 4) % 2) * 9)}" cy="${r1(-h * (0.24 + Math.floor(i / 4) * 0.2))}" r="6" fill="${c}"/>`;
  return out + shape(`M${-w / 2} ${-h - 26}Q${-w / 2} ${-h - 34} ${-w / 2 + 8} ${-h - 34}L${w / 2 - 8} ${-h - 34}Q${w / 2} ${-h - 34} ${w / 2} ${-h - 26}L${w / 2} ${-h + 4}L${-w / 2} ${-h + 4}Z`, fill);
}
/** A black cat sitting, its tail to the right, standing on 0,0. About 300 wide and 440 tall. */
const cat = (look = 1) => line('M96 -28C190 -10 226 -84 186 -140C170 -164 178 -196 206 -200', 34)
  + flat('M-104 0C-128 -96 -104 -196 -66 -246C-84 -286 -86 -340 -80 -404L-34 -366C-12 -374 14 -374 36 -366L82 -404C90 -340 86 -286 68 -246C112 -190 132 -92 104 0Z', INK)
  + `<ellipse cx="-30" cy="-300" rx="17" ry="20" fill="${BUTTER}"/><ellipse cx="34" cy="-300" rx="17" ry="20" fill="${BUTTER}"/><ellipse cx="${-30 + 5 * look}" cy="-300" rx="6" ry="15" fill="${INK}"/><ellipse cx="${34 + 5 * look}" cy="-300" rx="6" ry="15" fill="${INK}"/>`
  + flat('M-7 -272L11 -272L2 -261Z', PINK) + line('M2 -260C0 -250 -12 -248 -17 -254M2 -260C4 -250 16 -248 21 -254', 4, WHITE)
  + line('M-52 -270L-112 -282M-52 -262L-112 -258M56 -270L116 -282M56 -262L116 -258', 3.5, INK) + line('M-52 -270L-74 -274.500M-52 -262L-74 -260.500M56 -270L78 -274.500M56 -262L78 -260.500', 3.5, WHITE)
  + line('M-62 -236C-24 -212 28 -212 66 -236', 15, BRICK) + `<circle cx="2" cy="-208" r="13" fill="${OCHRE}" stroke="${INK}" stroke-width="5"/>`
  + line('M-34 0L-34 -72M38 0L38 -72', 5, WHITE);
/** A round bird facing left, its feet on 0,0. */
const bird = (fill = WHITE, wing = BRICK) => line('M-14 0L-14 -40M22 0L22 -40M-14 0L-32 4M-14 0L2 4M22 0L4 4M22 0L40 4', 7)
  + shape('M-96 -132C-96 -196 -34 -214 6 -186C54 -152 104 -150 156 -176C150 -96 96 -34 10 -34C-56 -34 -96 -74 -96 -132Z', fill)
  + shape('M-6 -128C36 -140 80 -128 104 -104C72 -72 14 -76 -6 -128Z', wing) + line('M22 -116C44 -116 62 -110 74 -102', 5, WHITE)
  + shape('M-92 -150L-138 -134L-94 -118Z', OCHRE) + `<circle cx="-54" cy="-146" r="8" fill="${INK}"/>`;
const bee = () => shape('M-6 -30C-40 -92 -86 -78 -70 -44C-60 -24 -28 -20 -6 -30Z', WHITE, 7) + shape('M10 -30C4 -96 54 -104 58 -66C60 -44 36 -28 10 -30Z', WHITE, 7)
  + oval(0, 0, 62, 38, BUTTER) + line('M-16 -34C-6 -12 -6 12 -16 34M14 -36C24 -12 24 12 14 36', 13) + line('M-56 -16C-76 -34 -84 -34 -92 -26M-60 -4C-82 -14 -92 -10 -98 0', 5) + `<circle cx="-42" cy="-4" r="5" fill="${INK}"/>`;
const drop = () => shape('M0 -26C16 -4 18 4 18 10A18 18 0 0 1 -18 10C-18 4 -16 -4 0 -26Z', LILAC, 6);
/** A watering can standing on 0,0, its spout to the left. */
const can = () => line('M96 -196C196 -214 206 -58 104 -44', 24) + line('M96 -196C196 -214 206 -58 104 -44', 8, WHITE)
  + shape('M-92 -96L-214 -214L-190 -240L-92 -160Z', WHITE) + shape('M-252 -206L-186 -270L-172 -250L-232 -194Z', OCHRE)
  + shape('M-104 -204L104 -204L118 -8Q118 0 110 0L-110 0Q-118 0 -118 -8Z', BRICK) + line('M-108 -152L108 -152M-114 -44L114 -44', 6, WHITE)
  + line('M-58 -204C-54 -296 54 -296 58 -204', 24) + line('M-58 -204C-54 -296 54 -296 58 -204', 8, WHITE);
const spade = () => shape('M-13 -330L13 -330L13 -130L-13 -130Z', OCHRE) + line('M-44 -350L44 -350', 28) + line('M-44 -350L44 -350', 10, WHITE) + shape('M-60 -140L60 -140L60 -56C60 -22 24 -2 0 10C-24 -2 -60 -22 -60 -56Z', WHITE) + line('M0 -112L0 -36', 6);
/** A house front standing on 0,0. */
function house(w, h, fill, roof, door = BRICK) {
  let out = shape(`M${-w / 2} 0L${-w / 2} ${-h}L${w / 2} ${-h}L${w / 2} 0Z`, fill);
  if (roof === 'gable') out += shape(`M${-w / 2 - 22} ${-h}L0 ${-h - w * 0.52}L${w / 2 + 22} ${-h}Z`, INK) + `<circle cx="0" cy="${-h - w * 0.18}" r="22" fill="${BUTTER}"/>`;
  if (roof === 'step') out += shape(`M${-w / 2} ${-h}L${-w / 2} ${-h - 46}L${-w * 0.28} ${-h - 46}L${-w * 0.28} ${-h - 92}L${w * 0.28} ${-h - 92}L${w * 0.28} ${-h - 46}L${w / 2} ${-h - 46}L${w / 2} ${-h}Z`, fill);
  if (roof === 'flat') out += shape(`M${-w / 2 - 16} ${-h}L${-w / 2 - 16} ${-h - 34}L${w / 2 + 16} ${-h - 34}L${w / 2 + 16} ${-h}Z`, INK);
  const lit = [BUTTER, WHITE, LILAC];
  const floors = Math.floor((h - 190) / 130);
  for (let f = 0; f < floors; f++) for (const s of [-1, 1]) {
    const x = s * w * 0.23, y = -h + 40 + f * 130;
    out += shape(`M${x - 30} ${y}L${x + 30} ${y}L${x + 30} ${y + 78}L${x - 30} ${y + 78}Z`, lit[(f + (s > 0 ? 1 : 0)) % 3], 7) + line(`M${x} ${y}L${x} ${y + 78}M${x - 30} ${y + 39}L${x + 30} ${y + 39}`, 5) + line(`M${x - 40} ${y + 84}L${x + 40} ${y + 84}`, 10);
  }
  out += shape(`M-36 0L-36 -110A36 36 0 0 1 36 -110L36 0Z`, door) + `<circle cx="18" cy="-60" r="6" fill="${WHITE}"/>`;
  return out;
}
const ground = (x1, x2, y) => line(`M${x1} ${y}L${x2} ${y}`);
const mix = { fills: [WHITE, BRICK, WHITE, INK], kinds: ['veined', 'veined', 'dotted', 'dotted'] };

// The cover: a street with its garden in front of it.
save('street', 1320, 900, [
  at(250, 800, 0, 1, house(250, 500, WHITE, 'gable')), at(520, 800, 0, 1, house(240, 590, PINK, 'step', INK)), at(800, 800, 0, 1, house(270, 440, WHITE, 'gable', OCHRE)), at(1050, 800, 0, 1, house(210, 560, BUTTER, 'flat')),
  ground(20, 1300, 800),
  at(120, 808, -8, 1, sprig(330, { bend: -36, size: 104, wide: 40, ...mix })), at(388, 812, 4, 0.9, sprig(230, { bend: 30, pairs: 3, size: 110, wide: 46, fills: [LEAF, WHITE], kinds: ['veined', 'dotted'] })),
  at(655, 822, 0, 1, pot(150, 120, OCHRE, 'zigzag')), at(655, 690, 6, 0.82, sprig(240, { bend: 26, size: 104, wide: 38, fills: [BRICK, WHITE], kinds: ['veined', 'veined'] })),
  at(930, 830, 0, 0.74, cat(-1)), at(1196, 812, 0, 1, sprig(340, { bend: 20, size: 108, wide: 40, fills: [WHITE, LEAF, INK, WHITE], kinds: ['dotted', 'veined', 'veined', 'veined'] })),
  at(800, 226, 0, 0.62, bird(WHITE, LILAC)), at(330, 120, -12, 0.8, bee()), at(1130, 90, 14, 0.62, bee()),
].join(''));
save('cat', 460, 520, ground(20, 440, 486) + at(210, 482, 0, 1.08, cat()));
save('bird', 360, 270, at(166, 246, 0, 1.12, bird()));
save('bee', 260, 220, at(142, 142, -10, 1.2, bee()));
save('can', 620, 440, at(330, 400, 0, 1.18, can()) + at(38, 250, 14, 1, drop()) + at(66, 320, 8, 1.15, drop()) + at(30, 382, 0, 0.9, drop()));
save('spade', 420, 520, line('M30 470C90 430 150 440 180 456C220 436 290 436 392 470', 9) + at(180, 440, 12, 1.08, spade()) + at(318, 462, 10, 0.74, sprig(150, { pairs: 2, bend: 14, size: 100, wide: 40, fills: [LEAF, WHITE] })));
save('pot-tall', 460, 760, at(230, 740, 0, 1.3, pot(210, 150, BRICK, 'zigzag')) + at(230, 516, 4, 1.05, sprig(400, { bend: 34, pairs: 5, size: 132, wide: 48, fills: [WHITE, LEAF, INK, WHITE], kinds: ['veined', 'veined', 'dotted', 'dotted'] })));
save('pot-round', 420, 520, at(210, 500, 0, 1.2, pot(220, 130, BUTTER, 'dots')) + [-62, -34, -8, 20, 48, 72].map((a, i) => at(210 + a * 0.5, 310, a, 1, leaf(230 - Math.abs(a) * 0.9, 38, [WHITE, BRICK, LEAF, WHITE, INK, OCHRE][i], ['veined', 'veined', 'veined', 'dotted', 'dotted', 'veined'][i]))).join(''));
// Four stages of one plant, for steps.
const soil = line('M40 330C110 296 250 296 320 330', 9);
save('step-1', 360, 380, soil + at(180, 272, 18, 1.5, shape('M0 26C-24 18 -26 -14 0 -30C26 -14 24 18 0 26Z', OCHRE, 6) + line('M0 -18L0 12', 4)) + at(94, 150, 0, 1.05, drop()) + at(270, 176, 8, 0.9, drop()) + at(186, 116, 0, 1.2, drop()));
save('step-2', 360, 380, soil + at(180, 312, 0, 1, line('M0 0L0 -96') + at(0, -90, -58, 0.9, leaf(116, 42, LEAF)) + at(0, -90, 58, 0.9, leaf(116, 42, WHITE))));
save('step-3', 360, 380, soil + at(180, 312, 0, 1, sprig(206, { bend: 14, pairs: 3, size: 108, wide: 40, fills: [LEAF, WHITE, WHITE, BRICK] })));
const petals = (n, len, wid, fill) => Array.from({ length: n }, (_, i) => at(0, 0, (360 / n) * i, 1, at(0, -18, 0, 1, leaf(len, wid, fill, 'plain')))).join('');
save('step-4', 360, 380, soil + at(180, 312, 0, 1, sprig(170, { bend: 0, pairs: 2, size: 104, wide: 38, fills: [LEAF, WHITE], tip: false }) + at(0, -206, 10, 0.92, petals(9, 84, 25, PINK) + oval(0, 0, 32, 32, OCHRE, 8))));
save('bouquet', 700, 900, [[-46, 470, WHITE], [-24, 560, LEAF], [0, 520, BRICK], [22, 575, WHITE], [45, 480, INK]].map(([a, h, f], i) => at(350, 720, a * 0.62, 1, sprig(h, { bend: a * 0.8, pairs: 5, size: 116, wide: 42, fills: [f, WHITE], kinds: ['veined', i % 2 ? 'dotted' : 'veined'] }))).join('')
  + at(196, 250, -20, 1.05, petals(9, 92, 27, PINK) + oval(0, 0, 34, 34, OCHRE, 8)) + at(500, 214, 12, 1.15, petals(8, 92, 32, BUTTER) + oval(0, 0, 34, 34, BRICK, 8)) + at(352, 130, 0, 0.9, petals(10, 96, 24, LILAC) + oval(0, 0, 34, 34, WHITE, 8))
  + at(350, 880, 0, 1, shape('M-62 -238C-58 -190 -122 -150 -122 -84C-122 -30 -92 0 -64 0L64 0C92 0 122 -30 122 -84C122 -150 58 -190 62 -238Z', OCHRE) + shape('M-80 -262L80 -262L80 -234L-80 -234Z', OCHRE)
    + line('M-114 -116C-70 -96 70 -96 114 -116M-120 -76C-70 -54 70 -54 120 -76', 7) + [-70, -35, 0, 35, 70].map((x) => `<circle cx="${x}" cy="${-30 + Math.abs(x) * -0.08}" r="7" fill="${INK}"/>`).join('')));
// Twigs for the corners of a colour block.
save('corner', 520, 460, [[40, 470, 24, 1, BRICK], [128, 480, 6, 0.86, INK], [214, 476, 30, 0.72, OCHRE]].map(([x, y, a, s, f]) => at(x, y, a, s, sprig(400, { bend: 40, pairs: 5, size: 120, wide: 44, fills: [f, WHITE], kinds: ['veined', 'dotted'] }))).join(''));
save('pot-empty', 420, 520, at(210, 500, 0, 1.2, pot(220, 130, BUTTER, 'dots')) + at(300, 112, 16, 0.9, bee()) + line('M200 268C160 244 236 214 196 178C170 150 204 130 236 124', 6).replace('stroke-linecap', 'stroke-dasharray="2 20" stroke-linecap'));
// The soft shape behind a slide's title, with speckles; the leaves stand on the bottom edge.
seed = 11;
const specks = (cx, cy, w, h, n) => Array.from({ length: n }, () => { const x = cx + (rnd() - 0.5) * w, y = cy + (rnd() - 0.5) * h; return at(x, y, rnd() * 180, 1, `<ellipse rx="${r1(3 + rnd() * 4)}" ry="${r1(6 + rnd() * 9)}" fill="${INK}"/>`); }).join('');
save('blob', 900, 1080, flat('M0 60C150 -10 330 90 470 150C640 220 800 330 790 540C782 720 850 800 800 940C780 1000 760 1040 750 1080L0 1080Z', '#f3e9dd')
  + specks(560, 268, 190, 130, 30) + oval(150, 210, 46, 58, OCHRE, 0) + oval(236, 164, 18, 24, BRICK, 0)
  + at(90, 1096, 6, 1, sprig(380, { bend: 30, pairs: 5, size: 124, wide: 46, fills: [BRICK, WHITE], kinds: ['veined', 'dotted'] })) + at(286, 1096, 14, 0.86, sprig(330, { bend: 36, pairs: 4, size: 124, wide: 46, fills: [INK, WHITE], kinds: ['dotted', 'veined'] })) + at(470, 1100, 26, 0.7, sprig(300, { bend: 30, pairs: 4, size: 120, wide: 44, fills: [OCHRE, WHITE] })));
// A jar of coins, and a wheelbarrow full of plants.
save('jar', 440, 560, shape('M96 128C96 158 52 164 52 214L52 486Q52 524 90 524L350 524Q388 524 388 486L388 214C388 164 344 158 344 128Z', WHITE) + shape('M82 74L358 74L358 130L82 130Z', LILAC)
  + [[112, 484], [186, 490], [262, 486], [332, 482], [148, 430], [226, 434], [302, 428], [118, 380], [190, 378], [268, 382], [336, 376], [232, 326]].map(([x, y], i) => at(x, y, (i * 37) % 24 - 12, 1, oval(0, 0, 40, 27, [BUTTER, OCHRE, BUTTER, BUTTER, OCHRE][i % 5], 7) + line('M-14 0L14 0', 5))).join('')
  + line('M86 226L86 320', 7) + at(226, 214, 10, 1, oval(0, 0, 40, 27, BUTTER, 7) + line('M-14 0L14 0', 5)));
save('barrow', 720, 560, [[250, 300, -14, BRICK], [330, 296, -2, LEAF], [410, 296, 8, WHITE], [482, 300, 20, INK]].map(([x, y, a, f], i) => at(x, y, a, 1, sprig(226 - (i % 2) * 40, { bend: a, pairs: 4, size: 104, wide: 38, fills: [f, WHITE], kinds: ['veined', 'dotted'] }))).join('')
  + line('M560 300L700 262M420 420L470 512M470 420L520 512M462 512L536 512', 12) + line('M150 470L330 408', 12) + shape('M130 286L594 286L520 424L252 424Z', OCHRE) + line('M164 330L566 330', 7)
  + oval(136, 452, 66, 66, WHITE) + oval(136, 452, 34, 34, BRICK, 7) + `<circle cx="136" cy="452" r="8" fill="${WHITE}"/>` + line('M20 522L700 522'));
