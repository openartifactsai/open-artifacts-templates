// The five drawings in the example's Highlights tab, made the way the template's reference/diagram-forms.md says: each
// passage's own shape, a different form every time, few words. Counts that were said are drawn exactly (412 squares, 83
// of them coloured); what is only indicative is said in the caption (docs.gen.mjs).
const BG = '#faf9f6', INK = '#1f2a37', SLATE = '#5f6b7a', PALE = '#e6e9ed';
const MAIN = '#3b3f9c', MID = '#7a7fd6', TINT = '#e3e5f7', ACCENT = '#c2410c', WARM = '#fbe3d6'; // a night theme
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');
const n = (v) => +(+v).toFixed(1);
function fig(h, label) {
  const o = [`<rect x='0' y='0' width='760' height='${h}' rx='12' fill='${BG}'/>`];
  const f = {
    raw: (s) => o.push(s),
    text: (x, y, s, id, { size = 14, fill = INK, at = 'start', bold = false } = {}) =>
      o.push(`<text x='${n(x)}' y='${n(y)}' font-size='${size}' text-anchor='${at}'${bold ? " font-weight='bold'" : ''} fill='${fill}' data-text-id='${id}'>${esc(s)}</text>`),
    dot: (x, y, r, fill, stroke, w = 1.8) =>
      o.push(`<circle cx='${n(x)}' cy='${n(y)}' r='${r}' fill='${fill}'${stroke ? ` stroke='${stroke}' stroke-width='${w}'` : ''}/>`),
    line: (d, stroke, w = 2, { dash, fade } = {}) =>
      o.push(`<path d='${d}' fill='none' stroke='${stroke}' stroke-width='${w}'${dash ? ` stroke-dasharray='${dash}'` : ''}${fade ? ` stroke-opacity='${fade}'` : ''}/>`),
    fill: (d, color, stroke, w = 2) => o.push(`<path d='${d}' fill='${color}'${stroke ? ` stroke='${stroke}' stroke-width='${w}'` : ''}/>`),
    part: (name, draw) => { o.push(`<g data-anchor='${name}'>`); draw(); o.push('</g>'); }, // a comment target
    svg: () => `<svg viewBox='0 0 760 ${h}' aria-label='${esc(label)}'>${o.join('')}</svg>`,
  };
  return f;
}
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];

// ---- small icons, plain coordinates only ----
const bell = (f, x, y, s, c) => {
  const p = (a, b) => `${n(x + a * s)} ${n(y + b * s)}`;
  f.fill(`M${p(0, -13)}C${p(-9, -13)} ${p(-9, -5)} ${p(-9, 1)}L${p(-13, 8)}H${n(x + 13 * s)}L${p(9, 1)}C${p(9, -5)} ${p(9, -13)} ${p(0, -13)}Z`, c);
  f.dot(x, y + 11 * s, n(3 * s), c);
};
const person = (f, x, y, s, c) => {
  f.dot(x, y - 9 * s, n(7 * s), c);
  f.fill(`M${n(x - 13 * s)} ${n(y + 16 * s)}C${n(x - 13 * s)} ${n(y - 3 * s)} ${n(x + 13 * s)} ${n(y - 3 * s)} ${n(x + 13 * s)} ${n(y + 16 * s)}Z`, c);
};
const moon = (f, x, y, r, c) => f.fill(`M${n(x + r * 0.45)} ${n(y - r * 0.9)}A${r} ${r} 0 1 0 ${n(x + r * 0.9)} ${n(y + r * 0.45)}A${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(x + r * 0.45)} ${n(y - r * 0.9)}Z`, c);
const eye = (f, x, y, w, c) => { f.fill(`M${x - w} ${y}Q${x} ${y - w} ${x + w} ${y}Q${x} ${y + w} ${x - w} ${y}Z`, '#ffffff', c, 3); f.dot(x, y, n(w * 0.32), c); };
const head = (f, x, y, deg, k, c) => { // arrow head whose tip is at x,y; k scales with the line
  const a = (deg * Math.PI) / 180, bx = x - k * Math.cos(a), by = y - k * Math.sin(a), px = -Math.sin(a) * k * 0.6, py = Math.cos(a) * k * 0.6;
  f.fill(`M${n(x)} ${n(y)}L${n(bx + px)} ${n(by + py)}L${n(bx - px)} ${n(by - py)}Z`, c);
};

// Counted grid: every one of the 412 pages is a cell.
export function pages() {
  const f = fig(352, '412 squares, one per page; the 83 that needed a person are coloured, about one in five');
  f.text(24, 38, 'About four in five pages needed nobody', 'title', { size: 17, bold: true });
  const cols = 26, p = 16.6, x0 = 24, y0 = 62;
  const cell = (i) => f.raw(`<rect x='${n(x0 + (i % cols) * p)}' y='${n(y0 + Math.floor(i / cols) * p)}' width='13.4' height='13.4' rx='3' fill='${i < 83 ? MAIN : '#d5dae0'}'/>`);
  f.part('needed', () => {
    for (let i = 0; i < 83; i++) cell(i);
    f.text(484, 106, '83', 'needed-number', { size: 50, fill: MAIN, bold: true });
    f.text(560, 87, 'needed a person', 'needed-label', { size: 16, bold: true }); f.text(560, 107, 'within the hour', 'needed-when');
  });
  f.part('noise', () => {
    for (let i = 83; i < 412; i++) cell(i);
    f.text(453, 323, '412 in all', 'total', { size: 13, at: 'end', fill: SLATE });
    f.text(484, 182, '329 needed nobody', 'noise-label', { size: 16, fill: SLATE, bold: true });
    f.line('M486 200V306', '#b4bcc6', 2);
    ['Disk at 85%', 'Nightly CPU spike', 'Flapping health check'].forEach((s, i) => { f.dot(486, 214 + i * 38, 5, BG, SLATE); f.text(504, 219 + i * 38, s, `noise-${i}`); });
  });
  return f.svg();
}

// A pipe with three sieves: what fails one drops into a tray.
export function sieves() {
  const f = fig(390, 'Alerts pass three sieves in turn; one that fails any of them drops into a ticket tray, and only what passes all three pages the on-call engineer');
  f.text(24, 38, 'Only what passes all three tests wakes someone', 'title', { size: 17, bold: true });
  const cy = 152, G = [214, 358, 502], H = [48, 34, 21, 10], end = 640;
  f.fill(`M24 ${cy - H[0]}H${G[0]}L${G[0] + 26} ${cy - H[1]}H${G[1]}L${G[1] + 26} ${cy - H[2]}H${G[2]}L${G[2] + 26} ${cy - H[3]}H${end}V${cy + H[3]}H${G[2] + 26}L${G[2]} ${cy + H[2]}H${G[1] + 26}L${G[1]} ${cy + H[1]}H${G[0] + 26}L${G[0]} ${cy + H[0]}H24Z`, TINT);
  const GREY = '#9aa5b1';
  f.part('alerts', () => {
    f.text(24, 84, 'All alerts', 'alerts', { size: 15, bold: true });
    [[44, 124], [44, 152], [44, 180], [78, 116], [78, 140], [78, 164], [78, 188], [112, 124], [112, 180], [146, 116], [146, 140], [146, 188], [180, 124], [180, 152], [180, 180]].forEach(([x, y], i) => f.dot(x, y, 6.5, [1, 5, 13].includes(i) ? MAIN : GREY));
    [[262, 134], [262, 170], [290, 152], [318, 134], [318, 170], [338, 146], [404, 142], [430, 162], [458, 144], [478, 160]].forEach(([x, y], i) => f.dot(x, y, 6.5, [2, 5, 7, 8].includes(i) ? MAIN : GREY));
    [548, 580, 612].forEach((x) => f.dot(x, cy, 6.5, MAIN));
  });
  ['Urgent', 'Actionable', 'Customer-visible'].forEach((s, i) => f.part(`gate-${i}`, () => {
    f.line(`M${G[i]} 98V206`, MAIN, 6, { dash: '13 6' });
    f.text(G[i], 84, s, `gate-${i}-name`, { size: 15, at: 'middle', fill: MAIN, bold: true });
    f.line(`M${G[i] - 14} ${cy + H[i] + 6}C${G[i] - 14} 240 ${G[i]} 240 ${G[i]} 282`, SLATE, 2, { dash: '4 5' }); head(f, G[i], 292, 90, 11, SLATE);
  }));
  f.part('ticket', () => {
    f.line('M132 290V366H570V290', SLATE, 4);
    G.forEach((g) => [-30, -10, 10, 30].forEach((d, j) => f.dot(g + d, 314 + (j % 2) * 7, 6.5, GREY)));
    f.text(378, 351, 'Ticket for working hours', 'ticket', { size: 15, at: 'middle', bold: true });
    f.dot(G[0] - 30, 314, 6.5, GREY, ACCENT, 3); f.text(G[0] - 30, 351, 'Disk at 85%', 'disk-85', { at: 'middle', fill: ACCENT, bold: true });
  });
  f.part('page', () => {
    f.dot(682, cy, 40, MAIN); bell(f, 682, cy - 1, 1.6, '#ffffff');
    f.text(682, 218, 'Page on-call', 'page', { size: 15, at: 'middle', fill: MAIN, bold: true });
    f.dot(612, cy, 6.5, MAIN, ACCENT, 3); f.text(586, 188, 'Disk at 97%', 'disk-97', { at: 'middle', fill: ACCENT, bold: true });
  });
  return f.svg();
}

// A one-way line beside a closed weekly loop.
export function handover() {
  const f = fig(430, 'Before, an alert ran one way from its author to the person it woke; now that person decides at the Monday handover, which closes the loop');
  f.text(24, 38, 'Whoever gets woken up decides', 'title', { size: 17, bold: true });
  f.part('before', () => {
    f.text(136, 84, 'Before', 'before', { size: 15, at: 'middle', fill: SLATE, bold: true });
    person(f, 72, 128, 1.3, SLATE); f.text(104, 130, 'Whoever wrote it', 'author', { size: 15, bold: true }); f.text(104, 151, 'often not on call', 'author-role', { fill: SLATE, size: 14 });
    f.line('M72 160V206', SLATE, 3); bell(f, 72, 228, 1.1, SLATE); f.line('M72 250V286', SLATE, 3); head(f, 72, 298, 90, 13, SLATE);
    person(f, 72, 330, 1.3, ACCENT); moon(f, 46, 304, 9, ACCENT); f.text(104, 332, 'On-call engineer', 'sleeper', { size: 15, bold: true }); f.text(104, 353, 'woken at night', 'sleeper-role', { fill: ACCENT, size: 14 });
  });
  f.line('M268 76V404', PALE, 1.5);
  f.part('now', () => {
    f.text(500, 84, 'Now', 'now', { size: 15, at: 'middle', fill: MAIN, bold: true });
    f.line('M528 128C600 128 640 150 640 186', MAIN, 3); head(f, 640, 198, 90, 12, MAIN);
    f.line('M640 268C640 320 600 342 556 342', MAIN, 5); head(f, 542, 342, 180, 16, MAIN);
    [[250, 'Keep', 38], [343.3, 'Fix cause', 72], [450, 'Change', 58]].forEach(([k, s, w], i) => {
      const x = 0.25 * 466 + 0.75 * k; f.line(`M466 342C${k} 342 ${k} 128 466 128`, MID, 4);
      f.raw(`<rect x='${n(x - w / 2 - 6)}' y='222' width='${w + 12}' height='26' fill='${BG}'/>`); f.text(x, 240, s, `choice-${i}`, { size: 15, at: 'middle', fill: MAIN, bold: true });
    });
    head(f, 480, 128, 0, 16, MID);
    bell(f, 504, 126, 1.4, MAIN);
    person(f, 640, 228, 1.5, MAIN); moon(f, 668, 200, 9, ACCENT); 
    f.text(610, 232, 'On call', 'owner', { size: 16, at: 'end', bold: true }); f.text(610, 253, 'has the final say', 'owner-2', { at: 'end' });
    person(f, 486, 338, 1.1, MID); person(f, 522, 338, 1.1, MAIN); f.line('M468 358H540', INK, 5);
    f.text(504, 386, 'Monday handover, 15 min', 'monday', { size: 15, at: 'middle', bold: true });
  });
  return f.svg();
}

// Where the listening happens: wires inside the machine, or an eye on its windows.
export function outside() {
  const f = fig(384, 'The system as a box: alerts used to hang on four gauges inside it, and now an eye outside watches the three windows customers use');
  f.text(24, 38, 'Pages now come from what customers feel', 'title', { size: 17, bold: true });
  const L = 214, R = 398, Y = [112, 176, 240, 304], W = [128, 208, 288];
  f.raw(`<rect x='${L}' y='72' width='${R - L}' height='272' rx='10' fill='#ffffff' stroke='${SLATE}' stroke-width='3'/>`);
  f.part('causes', () => {
    f.dot(76, 208, 32, PALE); bell(f, 76, 207, 1.3, SLATE);
    f.text(76, 264, 'Before: causes', 'old', { size: 15, at: 'middle', fill: SLATE, bold: true });
    ['CPU', 'Memory', 'Queue length', 'Replica lag'].forEach((s, i) => {
      const y = Y[i], a = [35, 80, 120, 60][i], [hx, hy] = polar(254, y + 8, 17, a);
      f.line(`M110 208L226 ${y}`, SLATE, 1.6, { dash: '5 5', fade: 0.7 });
      f.line(`M232 ${y + 8}A22 22 0 0 1 276 ${y + 8}`, '#9aa5b1', 5); f.line(`M254 ${y + 8}L${n(hx)} ${n(hy)}`, SLATE, 2.5); f.dot(254, y + 8, 3.5, SLATE);
      f.text(290, y + 8, s, `cause-${i}`, { fill: SLATE });
    });
  });
  f.part('symptoms', () => {
    ['Search', 'Book', 'Confirmation'].forEach((s, i) => {
      const y = W[i]; const tx = R + 13, a = Math.atan2(y - 208, tx - 664);
      f.line(`M664 208L${n(tx - 11 * Math.cos(a))} ${n(y - 11 * Math.sin(a))}`, MAIN, 3); head(f, tx, y, (a * 180) / Math.PI, 14, MAIN);
      f.raw(`<rect x='${R - 9}' y='${y - 23}' width='18' height='46' rx='4' fill='${MID}'/>`);
      f.text(R + 38, i === 2 ? y + 24 : y - 12, s, `symptom-${i}`, { size: 15, bold: true });
    });
    eye(f, 692, 208, 34, MAIN);
    f.text(685, 256, 'Now: symptoms', 'new', { size: 15, at: 'middle', fill: MAIN, bold: true }); f.text(685, 278, 'every minute', 'new-2', { at: 'middle', fill: SLATE });
  });
  return f.svg();
}

// The allowance to scale, then magnified into a level that drains.
export function budget() {
  const f = fig(410, 'A bar whose thin right edge is the share allowed to fail; magnified, a short failure lowers it a little and only a fast drain pages someone');
  f.text(24, 38, 'A blip can wait; a fast burn pages someone', 'title', { size: 17, bold: true });
  f.part('target', () => {
    f.raw(`<rect x='24' y='58' width='712' height='30' fill='${TINT}'/><rect x='732.4' y='58' width='3.6' height='30' fill='${ACCENT}'/>`);
    f.text(380, 79, '30-day target: 99.5% of bookings', 'target', { size: 15, at: 'middle', fill: MAIN, bold: true });
  });
  f.fill('M732.4 88H736V146H24Z', WARM);
  f.text(722, 128, 'The 0.5% that may fail, magnified', 'allowance', { size: 15, at: 'end', fill: ACCENT, bold: true });
  f.raw(`<rect x='24' y='146' width='712' height='222' fill='#ffffff'/>`);
  f.part('level', () => {
    const top = 'M24 160L226 168L244 192L486 202L566 276';
    f.fill(`${top}V368H24Z`, TINT); f.line('M24 160L226 168L244 192L486 202', MAIN, 5); f.line('M486 202L566 276', ACCENT, 5);
    f.line('M566 276L664 366', ACCENT, 2.5, { dash: '6 6' }); f.line('M24 368H736', INK, 2.5);
    f.text(44, 340, 'Allowance left', 'left', { fill: MAIN, bold: true });
  });
  f.part('blip', () => { moon(f, 252, 222, 9, SLATE); f.text(270, 228, 'Night blip', 'blip', { size: 15, bold: true }); f.text(270, 249, 'morning report', 'blip-2', { fill: SLATE }); });
  f.part('page', () => {
    f.dot(566, 276, 25, ACCENT); bell(f, 566, 275, 1.05, '#ffffff'); f.text(602, 262, 'Page now', 'page', { size: 16, fill: ACCENT, bold: true });
    f.text(664, 390, 'Empty in hours', 'empty', { at: 'middle', fill: ACCENT, bold: true });
  });
  return f.svg();
}
