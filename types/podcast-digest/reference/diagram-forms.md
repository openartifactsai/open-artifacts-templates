# Diagram forms: draw the thing, not a card about it

Read this before you plan the visuals, and again when you draw one. A good figure here is a picture a reader gets in
three seconds: dots, lines, objects and distances carry the point, and a few words name the parts. A box with
sentences in it is prose in a frame. Leave it in the prose.

**The test for every drawing: imagine all its text deleted. Can you still see what is being compared, where it breaks
or which way it goes?** If only empty boxes would remain, choose another form.

## 1. Find the shape in the passage

Go through the planned text paragraph by paragraph and ask what shape its point has. Draw the passages that have one.

| The passage says | Draw | What carries the point |
| --- | --- | --- |
| Control, visibility or responsibility holds in one approach and is lost in the other, along a process | **Two tracks** over the same stages | One solid line to the end; the other fans out into fading dashed branches. A small icon marks every stage where the condition holds |
| "99% of the work", "83 of 412 calls" | **Counted grid**: 10 × 10 for a percentage, one cell per item for a real count up to about 500 | The coloured cells, next to one very large number |
| Many against one, cheap against expensive | **A swarm that forms an object** (shield, wall, net) facing a single mark | The difference in number |
| Who is at the front, who is close, what pushes them | **Frontier arc** | Dots on the arc or inside it, and an arrow toward it |
| How a group decides, meets or reports | **Rooms and tables**: a closed room with one-way arrows beside a round table | Exact seat count, lines across the table |
| What happens if or when; two things at once; a handover | **A river that splits and rejoins**; a branch may be a funnel | Width, the split, many dots narrowing to one |
| The speaker's own metaphor (cake, flywheel, iceberg, bridge, factory) | **That object**, drawn, with values in bars lined up with its parts | The object itself |
| A cycle that feeds itself | **Ring of arrows** that thicken as they go round | Direction and weight |
| A trade-off between two qualities | **Quadrant** with positioned dots | Position |
| When things happened or how long they took | **Timeline to scale** | Length |
| A real series, or four or more values a reader will look up | **Native Docs `chart` or `stat`** (hover and data stay available) | The data |
| Items compared on several named criteria | **Markdown table** | The cells |
| An opinion, a caveat, a story with none of the above | Nothing. Keep it as prose | |

- **No form twice in the doc.** Two figures of the same geometry read as one figure repeated. (One figure placed in both
  tabs is one figure: `reference/visuals-and-media.md`, One drawing, two places.)
- One to three numbers tied to a structure belong inside the drawing. A longer series goes to a native chart, and so do
  two or more before/after pairs with no structure around them.
- The speaker's own image comes first when there is one. It is what listeners remember.
- How many: draw the passages that have a shape and stop there. A short episode dense with shapes earns the full budget;
  a long one that is mostly stories and opinions does not.
- The list is a start, not a limit: a scale, a map, a queue, a filter, a relay or a leaking pipe may fit better.

## 2. Text budget for the whole drawing

| Part | Limit |
| --- | --- |
| Title inside the drawing: the finding, as a person would say it | 22 CJK characters or 60 Latin characters |
| A label | 2–8 CJK characters or 1–3 words |
| A second line under a label | 10 CJK characters or 24 Latin characters |
| One note line for scope or honesty, only when needed | 26 CJK characters or 70 Latin characters |
| **Everything together, title included** | **about 130 CJK characters or 60 words** |

No bullets, no numbered points and no full sentences besides the title and the note. Over budget means cut words or
move them to the paragraph, never shrink the type. Labels follow the target language the way people speak it
(`两三人关门拍板`, not `少数人封闭式决策机制`).

## 3. Look

- **Canvas:** `viewBox='0 0 760 H'` with `H` of 330–460, a full-size `rect` in `#faf9f6` with `rx='12'` (so it also
  reads on a dark theme), 24 units of edge, the title at `x='24' y='38'`.
- **Type:** the reading column shows 760 units at about 0.88. Title 17, labels 14–16, nothing under 13. A key number
  may be 40–50.
- **Room for the words.** A CJK character is as wide as the type is high (14 at size 14), a Latin letter a little over
  half: six characters at 15 are 90 units. Give every label about 10% more than that, since the page's font may be wider.
  The last line of text has its baseline **24 units or more** from the bottom edge (never under 20), and nothing starts
  nearer than 16 to a side.
- **A label stands beside its line, not on it.** Put it 8–12 units off, or 20–40 units away with a short thin leader when
  the place is crowded. Text over a line, an arc or a gridline is the fault seen most, and CJK, with its even weight,
  suffers from it most.
- **Colour has a job, the same one in every figure of the doc.** One main hue in two or three tints for the approach
  the episode argues for (take it from the subject: a brand, a field), slate for the old way and for secondary text, and
  one accent for the single thing to look at in that figure: the break, the risk, or the one still moving. The same
  person or object keeps its colour from figure to figure. Dark text on light fills; white only on dark ones.
- Mix weights: a thick line or a solid mass for the main path, thin dashes for the uncertain one. Let some shapes be
  large. Rows of equal rectangles are the look to avoid.

## 4. Honest pictures

- **A number that was said is drawn exactly**: 60 executives are 60 dots. A number that was not said is not implied:
  use neutral marks and say in the caption that the count, the position or the lines are only indicative.
- **Keep the speaker's degree of certainty.** "Ought to" is not "already does". A hope is labelled a hope, not the
  present state. If a part has no value, write "not stated" there; never fill the bar in.
- **Check every word and number of the figure against the transcript, not against your own digest.** When the figure
  and the paragraph beside it differ, one of them is wrong: go back to the source and correct it.
- The caption adds what the picture does not say (scope, what is indicative, `MM:SS–MM:SS`) and does not repeat the
  title. Number figures in reading order, photos included, and renumber when one is added.

## 5. Draw with a short script

Grids, rings and arcs are arithmetic. Write them with a few lines of code in a scratch file rather than by hand, then
send the SVG strings in one `batch` with their embeds. This helper is enough for every recipe below (Node, no
packages). Where you cannot run code, write the same shapes by hand with fewer marks. Stay with the static shapes the
`docs` type's `reference/diagram.md` lists, and compute positions instead of using `transform`, gradients or clipping. To
look at drafts, put the strings straight into one HTML page. The helper warns when a text comes too near an edge or runs into
another text; it does not see lines, so look for those yourself.

```js
const BG = '#faf9f6', INK = '#1f2a37', SLATE = '#5f6b7a', PALE = '#e6e9ed';
const MAIN = '#1d5fa8', MID = '#4a90d9', TINT = '#dbe9f8', ACCENT = '#c2410c', WARM = '#fbe3d6'; // tint to the subject
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');
const n = (v) => +(+v).toFixed(1);
function fig(h, label) {
  const o = [`<rect x='0' y='0' width='760' height='${h}' rx='12' fill='${BG}'/>`], put = []; // put: the box of each text
  const f = {
    raw: (s) => o.push(s),
    text: (x, y, s, id, { size = 14, fill = INK, at = 'start', bold = false } = {}) => {
      const w = [...String(s)].reduce((sum, c) => sum + (c > '\u2e7f' ? 1 : /[il.,:'|!() ]/.test(c) ? 0.32 : /[A-ZmwMW%]/.test(c) ? 0.74 : 0.56), 0) * size * 1.05;
      const x1 = at === 'middle' ? x - w / 2 : at === 'end' ? x - w : x, box = [x1, y - size * 0.86, x1 + w, y + size * 0.2, s];
      if (box[0] < 14 || box[2] > 746 || box[1] < 10 || y > h - 20) console.warn(`"${s}" is too near the edge`);
      for (const b of put) if (box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3]) console.warn(`"${s}" runs into "${b[4]}"`);
      put.push(box);
      o.push(`<text x='${n(x)}' y='${n(y)}' font-size='${size}' text-anchor='${at}'${bold ? " font-weight='bold'" : ''} fill='${fill}' data-text-id='${id}'>${esc(s)}</text>`);
    },
    dot: (x, y, r, fill, stroke, w = 1.8) =>
      o.push(`<circle cx='${n(x)}' cy='${n(y)}' r='${r}' fill='${fill}'${stroke ? ` stroke='${stroke}' stroke-width='${w}'` : ''}/>`),
    line: (d, stroke, w = 2, { dash, fade } = {}) =>
      o.push(`<path d='${d}' fill='none' stroke='${stroke}' stroke-width='${w}'${dash ? ` stroke-dasharray='${dash}'` : ''}${fade ? ` stroke-opacity='${fade}'` : ''}/>`),
    fill: (d, color, stroke, w = 2) => o.push(`<path d='${d}' fill='${color}'${stroke ? ` stroke='${stroke}' stroke-width='${w}'` : ''}/>`),
    arrow: (x1, y1, x2, y2, color, w = 2, dash) => {
      const a = Math.atan2(y2 - y1, x2 - x1), k = Math.max(9, w * 2.4), bx = x2 - k * Math.cos(a), by = y2 - k * Math.sin(a);
      const px = -Math.sin(a) * k * 0.55, py = Math.cos(a) * k * 0.55;
      f.line(`M${n(x1)} ${n(y1)}L${n(bx)} ${n(by)}`, color, w, { dash });
      f.fill(`M${n(x2)} ${n(y2)}L${n(bx + px)} ${n(by + py)}L${n(bx - px)} ${n(by - py)}Z`, color);
    },
    sweep: (cx, cy, r, from, to, color, w = 4) => { // clockwise arc with a head; degrees, 0 = top
      const at = (deg, q = r) => [n(cx + q * Math.sin((deg * Math.PI) / 180)), n(cy - q * Math.cos((deg * Math.PI) / 180))];
      const k = Math.max(9, w * 1.5), neck = to - ((k * 1.3) / r) * 57.3;
      f.line(`M${at(from)}A${r} ${r} 0 ${neck - from > 180 ? 1 : 0} 1 ${at(neck)}`, color, w);
      f.fill(`M${at(to)}L${at(neck, r + k * 0.8)}L${at(neck, r - k * 0.8)}Z`, color);
    },
    person: (x, y, color, s = 1) => { // centred on the shoulders' base; build other icons the same way, from two or three shapes
      f.dot(x, y - 25 * s, 7 * s, color); f.fill(`M${n(x - 13 * s)} ${y}C${n(x - 13 * s)} ${n(y - 20 * s)} ${n(x + 13 * s)} ${n(y - 20 * s)} ${n(x + 13 * s)} ${y}Z`, color);
    },
    part: (name, draw) => { o.push(`<g data-anchor='${name}'>`); draw(); o.push('</g>'); }, // a comment target
    svg: () => `<svg viewBox='0 0 760 ${h}' aria-label='${esc(label)}'>${o.join('')}</svg>`,
  };
  return f;
}
const ring = (count, cx, cy, r) => Array.from({ length: count }, (_, i) => {
  const a = (2 * Math.PI * i) / count; return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}); // starts at the top, clockwise
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
const curve = (x1, y1, x2, y2) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
```

## 6. Recipes

The recipes give geometry. Their labels are placeholders: never carry them over, and change the proportions to suit
the material.

**Two tracks.** The lost branches fade as they go; the icon (an eye, a lock, a tick) does the talking.

```js
function twoTracks() {
  const f = fig(406, 'The old way loses track after stage two; the new way holds to the end');
  f.text(24, 38, 'Title: what is lost, and what keeps it', 'title', { size: 17, bold: true });
  const X = [170, 300, 430, 560, 690], eye = (x, y) => { f.fill(`M${x - 10} ${y}Q${x} ${y - 10} ${x + 10} ${y}Q${x} ${y + 10} ${x - 10} ${y}Z`, '#ffffff', MAIN); f.dot(x, y, 3.2, MAIN); };
  X.forEach((x, i) => { f.text(x, 84, `Stage ${i + 1}`, `stage-${i}`, { at: 'middle', fill: SLATE }); f.line(`M${x} 96V356`, PALE, 1); });
  f.part('old', () => {
    f.text(24, 186, 'Before', 'old', { size: 16, bold: true });
    const a = [138, 180, 222], b = [122, 151, 180, 209, 238];
    a.forEach((y) => f.line(curve(300, 180, 430, y), ACCENT, 1.8, { dash: '5 5', fade: 0.75 }));
    [[0, 0], [0, 1], [1, 2], [2, 3], [2, 4]].forEach(([i, j]) => f.line(curve(430, a[i], 560, b[j]), ACCENT, 1.6, { dash: '4 6', fade: 0.5 }));
    b.forEach((y) => f.line(`M560 ${y}H680`, ACCENT, 1.5, { dash: '3 7', fade: 0.35 }));
    a.forEach((y) => f.dot(430, y, 7, BG, ACCENT)); b.forEach((y) => { f.dot(560, y, 6, BG, '#dd9a78'); f.text(690, y + 6, '?', `q-${y}`, { size: 17, at: 'middle', fill: '#d08a68', bold: true }); });
    f.line('M170 180H300', MAIN, 5); [170, 300].forEach((x) => { f.dot(x, 180, 9, MAIN); eye(x, 152); });
    f.text(290, 212, 'Handed over', 'break', { at: 'middle', fill: ACCENT, bold: true });
  });
  f.part('new', () => {
    f.text(24, 316, 'After', 'new', { size: 16, bold: true });
    f.raw(`<rect x='150' y='294' width='560' height='32' rx='16' fill='${TINT}'/>`); f.line('M170 310H690', MAIN, 5);
    X.forEach((x) => { f.dot(x, 310, 9, MAIN); eye(x, 278); });
  });
  f.text(24, 382, 'One line of scope, if the claim has a limit', 'note', { fill: SLATE });
  return f.svg();
}
```

**Counted grid and swarm.** Two halves of one claim: the share, and why number wins. Give a swarm an outline, or its
shape will not be recognised.

```js
function gridAndSwarm() {
  const f = fig(330, 'Ninety-nine of a hundred cells coloured; a shield of many small dots faces one attacker');
  f.text(24, 38, 'Title: the share, and what it means', 'title', { size: 17, bold: true });
  f.part('share', () => {
    for (let i = 0; i < 100; i++) f.raw(`<rect x='${24 + (i % 10) * 21}' y='${68 + Math.floor(i / 10) * 21}' width='17' height='17' rx='3' fill='${i < 99 ? MID : ACCENT}'/>`);
    f.text(250, 112, '99%', 'big', { size: 46, fill: MAIN, bold: true }); f.text(251, 138, 'Name it', 'big-label');
    f.line('M234 265.5H250', ACCENT, 1.5); f.text(256, 270, 'The rest', 'rest', { fill: ACCENT, bold: true });
  });
  f.part('swarm', () => {
    const cx = 538, top = 62, w = 168, h = 222, r = w / 2;
    f.fill(`M${cx} ${top}C${cx + 30} ${top + 16} ${cx + 60} ${top + 18} ${cx + r} ${top + 16}V${top + 100}C${cx + r} ${top + 168} ${cx + 44} ${top + 202} ${cx} ${top + h}C${cx - 44} ${top + 202} ${cx - r} ${top + 168} ${cx - r} ${top + 100}V${top + 16}C${cx - 60} ${top + 18} ${cx - 30} ${top + 16} ${cx} ${top}Z`, TINT, MAIN, 3.5);
    for (let y = top + 34, row = 0; y < top + h - 22; y += 14.5, row++) {
      const u = (y - top) / h, half = (r - 13) * (u < 0.42 ? 1 : 1 - ((u - 0.42) / 0.58) ** 2.1) - 2;
      for (let j = -6; j < 7; j++) { const x = j * 16.5 + (row % 2) * 8.25; if (Math.abs(x) <= half) f.dot(cx + x, y, 5.4, MID); }
    }
    f.text(cx, 310, 'Many', 'many', { at: 'middle', fill: MAIN, bold: true });
  });
  f.part('one', () => {
    f.arrow(692, 150, 630, 150, ACCENT, 2.5, '6 5'); f.fill('M708 132L726 150L708 168L690 150Z', ACCENT);
    f.text(704, 192, 'One', 'one-label', { at: 'middle', fill: ACCENT, bold: true });
  });
  return f.svg();
}
```

**Frontier arc.** On the line is "there", inside is "close". What pushes the laggard forward sits below it.

```js
function frontier() {
  const f = fig(392, 'Four fields stand on the frontier; the fifth is close and moving toward it');
  f.text(24, 38, 'Title: how many are already there', 'title', { size: 17, bold: true });
  const cx = 380, cy = 338, R = 232, at = [[166, R], [129, R], [90, 176], [51, R], [14, R]].map(([d, r]) => polar(cx, cy, r, d));
  f.line(`M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}`, MAIN, 4); f.line(`M${cx - R - 16} ${cy}H${cx + R + 16}`, '#b4bcc6', 1.5);
  f.text(cx, 92, 'The frontier', 'line', { at: 'middle', fill: MAIN, bold: true });
  f.fill(`M${cx} ${cy}${at.map(([x, y]) => `L${n(x)} ${n(y)}`).join('')}Z`, TINT);
  at.forEach(([x, y], i) => {
    if (i === 2) return; const left = i < 2, dy = i === 1 || i === 3 ? -12 : -2;
    f.part(`field-${i}`, () => { f.dot(x, y, 10, MAIN); f.text(x + (left ? -20 : 20), y + dy, `Field ${i + 1}`, `f${i}`, { size: 15, at: left ? 'end' : 'start', bold: true }); });
  });
  f.part('close', () => {
    const [x, y] = at[2]; f.arrow(x, y - 12, x, cy - R + 5, ACCENT, 2.5);
    [290, 380, 470].forEach((px, i) => { f.line(`M${px} 244L${x} ${y}`, ACCENT, 1.8, { dash: '4 4' }); f.dot(px, 244, 6, BG, ACCENT); f.text(px, 267, `Partner ${i + 1}`, `p${i}`, { at: 'middle' }); });
    f.dot(x, y, 10, ACCENT); f.text(x + 17, y - 15, 'Field 3', 'f2', { size: 15, bold: true });
  });
  f.text(cx, 370, 'Distance is indicative, not a score', 'note', { at: 'middle', fill: SLATE });
  return f.svg();
}
```

**Room and round table.** `ring()` seats exactly the number that was said, plus a darker seat for whoever leads.

```js
function roomAndTable(seats = 60) {
  const f = fig(440, `A few decide behind a closed door and tell the rest; ${seats} people around one table work directly with each other`);
  f.text(24, 38, 'Title: what changes when everyone is in the room', 'title', { size: 17, bold: true });
  f.part('closed', () => {
    f.text(150, 82, 'Elsewhere', 'l', { size: 15, at: 'middle', fill: SLATE, bold: true });
    f.raw(`<rect x='96' y='108' width='108' height='74' rx='4' fill='#ffffff' stroke='${SLATE}' stroke-width='3'/>`);
    f.line('M126 155L150 130L174 155Z', SLATE, 1.5); [[126, 155], [150, 130], [174, 155]].forEach(([x, y]) => f.dot(x, y, 7, SLATE));
    f.text(150, 206, 'Decide first', 'l1', { at: 'middle' });
    [72, 111, 150, 189, 228].forEach((x) => f.arrow(150 + (x - 150) * 0.35, 220, x, 272, '#b4bcc6', 1.6, '4 4'));
    for (let i = 0; i < 36; i++) f.dot(62 + (i % 9) * 22, 292 + Math.floor(i / 9) * 20, 5, BG, '#b4bcc6');
    f.text(150, 388, 'Tell them later', 'l2', { at: 'middle' });
  });
  f.line('M296 76V416', PALE, 1.5);
  f.part('open', () => {
    const cx = 528, cy = 256, R = 134, s = ring(seats + 1, cx, cy, R);
    f.text(cx, 82, 'Here', 'r', { size: 15, at: 'middle', fill: MAIN, bold: true }); f.dot(cx, cy, R - 14, '#ffffff', TINT, 3);
    for (let i = 1; i <= seats; i += 4) { // lines a fifth to a third of the way round leave the centre free
      const a = s[i], b = s[(i + Math.round(seats * (0.2 + ((i * 7) % 9) / 70))) % (seats + 1) || 1], q = [((a[0] + b[0]) / 2) * 0.7 + cx * 0.3, ((a[1] + b[1]) / 2) * 0.7 + cy * 0.3];
      f.line(`M${n(a[0])} ${n(a[1])}Q${n(q[0])} ${n(q[1])} ${n(b[0])} ${n(b[1])}`, MID, 1.4, { fade: 0.5 });
    }
    s.forEach(([x, y], i) => i && f.dot(x, y, 5.2, MAIN)); f.dot(...s[0], 10, INK); f.text(cx + 17, cy - R - 9, 'Lead', 'lead', { bold: true });
    f.dot(cx, cy, 46, WARM); f.text(cx, cy + 5, 'Problem', 'middle', { size: 15, at: 'middle', fill: ACCENT, bold: true });
  });
  return f.svg();
}
```

**River and funnel.** One mass splits at the event. The upper arm keeps things running, the lower arm narrows a pool
of candidates to one, and both arrive at the same place.

```js
function riverAndFunnel(pool = 60) {
  const f = fig(384, 'After the event one arm keeps operations running while the other narrows many candidates to one');
  f.text(24, 38, 'Title: one arm does this, the other that', 'title', { size: 17, bold: true });
  f.line('M24 208H148', INK, 58); f.text(84, 213, 'Before', 'before', { at: 'middle', fill: '#ffffff', bold: true });
  f.part('run', () => {
    f.line('M150 197C185 197 178 138 220 138H556C610 138 590 196 648 200', MAIN, 36);
    f.text(220, 106, 'Who keeps it running', 'run', { size: 15, fill: MAIN, bold: true });
    ['Role A', 'Role B', 'Role C', 'Role D'].forEach((s, i) => f.text(262 + i * 88, 143, s, `role-${i}`, { at: 'middle', fill: '#ffffff', bold: true }));
  });
  f.part('choose', () => {
    f.fill('M150 217C176 217 176 210 200 210C350 208 420 262 520 262C580 262 590 224 648 214L648 240C600 252 590 290 520 290C400 290 330 338 200 338C176 338 176 237 150 237Z', TINT);
    for (let i = 0; i < pool; i++) f.dot(204 + Math.floor(i / 5) * 13, 238 + (i % 5) * 13, 4.2, MAIN);
    [[384, 262], [384, 276], [384, 290], [412, 268], [412, 284], [440, 276], [470, 276]].forEach(([x, y]) => f.dot(x, y, 4.2, MAIN)); f.dot(510, 276, 6, MAIN);
    f.text(204, 364, 'The pool', 'pool'); f.text(470, 322, 'Who chooses', 'choose', { size: 15, at: 'middle', fill: MAIN, bold: true });
  });
  f.part('event', () => { f.line('M150 74V352', ACCENT, 2.5, { dash: '6 5' }); f.text(150, 66, 'The event', 'event', { at: 'middle', fill: ACCENT, bold: true }); });
  f.dot(686, 212, 46, INK); f.text(686, 217, 'After', 'after', { size: 15, at: 'middle', fill: '#ffffff', bold: true });
  return f.svg();
}
```

**The speaker's object with values beside it.** Here a layer cake; the same pairing works for an iceberg, a building or
a rocket. Bars sit level with the part they measure, and a part without a value says so.

```js
function objectWithBars() {
  const f = fig(430, 'A cake of five layers with the stated share for each layer beside it');
  f.text(24, 38, 'Title: what the speaker wants from every layer', 'title', { size: 17, bold: true });
  const cx = 164, rx = 122, ry = 24, h = 46, base = 362, x0 = 344, k = 3.2;
  const parts = [['Layer 1', null, '#123f73', '#ffffff'], ['Layer 2', [80, 90], MAIN, '#ffffff'], ['Layer 3', [90, 90], MID, INK], ['Layer 4', [90, 90], '#a9cdf0', INK], ['Layer 5', null, '#ecdcb9', INK]];
  f.raw(`<ellipse cx='${cx}' cy='${base + 10}' rx='${rx + 16}' ry='${ry + 6}' fill='#dfe3e8'/>`);
  f.text(x0, 88, 'What the bars measure', 'measure', { bold: true });
  [0, 50, 100].forEach((v) => { f.line(`M${x0 + v * k} 118V394`, PALE, 1.2); f.text(x0 + v * k, 110, `${v}%`, `tick-${v}`, { size: 13, at: 'middle', fill: SLATE }); });
  parts.forEach(([name, v, color, ink], i) => f.part(`layer-${i}`, () => {
    const b = base - h * i, t = b - h, y = b - h / 2 + ry;
    f.fill(`M${cx - rx} ${t}V${b}A${rx} ${ry} 0 0 0 ${cx + rx} ${b}V${t}A${rx} ${ry} 0 0 1 ${cx - rx} ${t}Z`, color);
    if (i === parts.length - 1) f.raw(`<ellipse cx='${cx}' cy='${t}' rx='${rx}' ry='${ry}' fill='#fffaf0' stroke='#eadfc6'/>`);
    f.text(cx, y + 5, name, `layer-${i}-name`, { size: 16, at: 'middle', fill: ink, bold: true }); f.line(`M${cx + rx + 8} ${y}H${x0 - 10}`, '#b4bcc6', 1.2, { dash: '2 4' });
    if (!v) { f.raw(`<rect x='${x0 + 4}' y='${y - 9}' width='92' height='18' fill='${BG}'/>`); f.text(x0 + 6, y + 5, 'Not stated', `layer-${i}-none`, { fill: SLATE }); return; }
    if (v[1] > v[0]) f.raw(`<rect x='${x0}' y='${y - 12}' width='${v[1] * k}' height='24' rx='3' fill='${TINT}'/>`);
    f.raw(`<rect x='${x0}' y='${y - 12}' width='${v[0] * k}' height='24' rx='3' fill='${color}'/>`);
    f.text(x0 + v[1] * k + 8, y + 6, v[1] > v[0] ? `${v[0]}–${v[1]}%` : `${v[0]}%`, `layer-${i}-value`, { size: 16, bold: true });
  }));
  return f.svg();
}
```

**Flywheel.** Each arrow is heavier than the last, so the picture says "it feeds itself" before any label does.

```js
function flywheel() {
  const f = fig(400, 'Four steps feed one another in a circle, and each pass is stronger');
  f.text(24, 38, 'Title: what makes it speed up', 'title', { size: 17, bold: true });
  const cx = 380, cy = 222, R = 118, steps = ['Step 1', 'Step 2', 'Step 3', 'Step 4'];
  steps.forEach((s, i) => f.part(`step-${i}`, () => {
    const [x, y] = polar(cx, cy, R, 90 - i * 90);
    f.sweep(cx, cy, R, i * 90 + 17, i * 90 + 73, i === 3 ? ACCENT : [MID, MID, MAIN][i], 4 + i * 4); f.dot(x, y, 13 + i * 3, i === 3 ? ACCENT : MAIN);
    const side = [[0, -28, 'middle'], [34, 5, 'start'], [0, 42, 'middle'], [-40, 5, 'end']][i];
    f.text(x + side[0], y + side[1], s, `step-${i}-name`, { size: 15, at: side[2], bold: true });
  }));
  f.text(cx, cy + 6, 'What grows', 'core', { size: 16, at: 'middle', fill: SLATE, bold: true });
  return f.svg();
}
```

## 7. Place, look, fix

1. **Send:** create the widgets and insert their embeds, with captions, in one Docs `batch`, each drawing in both tabs. If you have the
   `open-artifacts` command, `open-artifacts artifact --file <call.json>` takes the same call from a file, so long SVG
   strings need not be retyped.
2. **Look at each widget's `screenshot`, then at the open page.** The two may use different fonts: leave about 10%
   spare width around labels, and trust the page.
3. **Fix what you see.** The usual faults: a label crosses a line, an arc or a gridline (move it, or put a canvas-coloured
   `rect` behind it, or stand it off with a leader); two headings crowd each other; an empty band sits above the drawing (shift it up); an object is not
   recognisable (add its outline); the small print is too small to read.
4. **Changing a figure later:** redraw the same widget (`draft` with its current `basePub`), so its place and comments
   stay in both tabs, and update its captions with `set`.
