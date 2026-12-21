# Word tools

Pictures that land on a spoken word, and the few drawings nearly every explainer needs. The code below is this template's
own and is meant to be used as it is: write it, whole and unchanged, as `modules/shared-1-tell.js` (`kind` `js`) in the batch
that brings the word table. It asks for `W.voice` only once a scene starts, so `modules/shared-2-voice.js`
(`reference/spoken-script.md`) comes after it. Your facts, kit and things follow from `shared-3-…`. Motion's own runner and
kit stay as they are; this adds to `W`.

## What it gives

| Call | Does |
| --- | --- |
| `W.at(id, phrase, nth?)` | The second of scene `id` when its line says `phrase`. For anything with its own clock, and for sounds: `n('fx', at(W.at('flip', 'opposite')), …)`. |
| `W.on(id, phrase, {dur, early, nth, ease}?)` | A function of `t`: 0 before the phrase, 1 once it is said. Made in `init`, called in `render`. |
| `W.label(into, {text, x, y, side, to, color, size})` | One to three words beside a thing; with `to`, a line from the words to the thing. Returns `(p, end?, x?, y?)`; give the points each frame when the thing moves. `side`: where the words sit from `(x, y)`: `left`, `right`, `above`, `below`, `over`. |
| `W.readout(into, {of, x, y, color, size})` | A figure over what it counts. Returns `(text, p?)`; the text comes from `W.facts`. |
| `W.chart(into, {x, y, w, h, xs, ys, log, ticks, rules, lines})` | Axes, tick words, dotted rules, and lines drawn from functions. Returns `show(p, …each line's own 0 to 1)`, and `show.at(x, y)` for the frame's point of a value. |
| `W.timeline(into, {x, y, w, from, to, events, color, lit})` | A line of years or steps; `events` are `[when, text]`. Returns `(value)`: it runs there, and each event stands up as it is passed. |
| `W.film` | `tall` (9:16 or not), `box` (the part of the frame clear of captions and edges), `lead` (0.3, the silence before each line). |

`into` is the scene's ground. Everything here is a function of the numbers you pass, so scrubbing works. A phrase the line
never says is an error in the check's list: fix the phrase or the table.

## In a scene

```js
const { eio } = kit;
kit.scene('flip', {
  init(kit) {
    const ground = kit.h('<div class="ground"></div>');
    kit.stage.append(ground);
    this.bg = FX.backdrop(kit, { into: ground, flat: 'var(--ground)', label: 'Paper box' });
    const turn = W.on('flip', 'opposite', { dur: 0.9, ease: eio });            // on the word, not at 2.1 s
    this.things = W.run(kit, 'flip', this.bg, { copy: (c, o, f) => W.strip(c, o, f, (u) => (1 - 2 * turn(o.t)) * W.noise(u)) });
    this.name = W.label(ground, { text: 'Opposite', x: 960, y: 760, side: 'below' });
    this.turn = turn;
  },
  render(t) { this.things(t); this.name(this.turn(t)); },
});
```

(`W.strip` and `W.noise` are that film's own kit and facts.)

## Rules

- **A word a move.** A scene has one main action on one word; a second and third only where the line lists things.
- **`early` is 0.1** so the eye is there when the ear arrives. A big thing that must have landed on the word: `early` is its
  whole travel time. An answer after a question: `early: -0.4`, so the voice leaves room.
- **Nothing before its word:** a label, a figure or a line that shows before it is said gives the point away.
- **At most three labels** on a wide frame at once, two on a tall one, 36 px or more (a small note
  such as "Illustrative": 28), and none crossing another's line.
- **A chart** gets its axes with the scene and its line with the voice. One line in color; more than three lines is another
  chart. `ys` for bars starts at 0.
- Tall films: `W.chart` full width between `W.film.box.x0` and `x1`, no higher than half the frame; `W.timeline` with at most
  three events, or draw it standing up in your own kit.

## The module

```js
// The template's tools: pictures timed by the spoken word, labels, a read-out, a chart, a timeline
window.W ||= {};
{
  const { seg, eo, clamp01, lerp } = kit, F = W.film = { tall: kit.H > kit.W, lead: 0.3 };
  F.box = F.tall ? { x0: 72, y0: 250, x1: 960, y1: 1500 } : { x0: 96, y0: 72, x1: 1824, y1: 840 };   // clear of the captions, and of a feed's buttons
  const px = (n) => Math.round((n * Math.min(kit.W, kit.H)) / 1080);
  const bare = (s) => s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '');
  const clocks = {};
  const clock = (id) => (clocks[id] ??= (() => {          // every letter of the line, and how far into the line it is said
    const { text, dur, words = [] } = W.voice[id], at = [];
    let letters = '', sum = 0, from = 0;
    for (const ch of text) {
      for (const b of bare(ch)) { letters += b; at.push(sum); sum += /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(b) ? 4 : 1; }
      if (/[.?!。？！]/.test(ch)) sum += 6; else if (/[,;:，、；：—]/.test(ch)) sum += 3;
    }
    const known = [[0, 0.15]];
    for (const said of words) {
      const [word, s] = Array.isArray(said) ? said : [said.text, said.start], i = letters.indexOf(bare(word), from);
      if (i < 0) continue;
      if (at[i] > known.at(-1)[0]) known.push([at[i], s]); else known[known.length - 1][1] = s;
      from = i + bare(word).length;
    }
    known.push([Math.max(sum, known.at(-1)[0] + 1), dur]);
    const second = (i) => { const k = Math.max(1, known.findIndex((p) => p[0] > at[i])), [a, s] = known[k - 1], [b, e] = known[k]; return lerp(s, e, (at[i] - a) / (b - a)); };
    return { letters, second };
  })());
  // The second of its scene at which line `id` says `phrase` (its nth time); a scene's second line has an `at` of its own
  W.at = (id, phrase, nth = 1) => {
    const c = clock(id), start = W.voice[id].at ?? F.lead;
    let i = -1;
    for (let n = 0; n < nth; n++) i = c.letters.indexOf(bare(phrase), i + 1);
    if (i < 0) { console.error(`The line of ${id} never says "${phrase}"`); return start; }
    return start + c.second(i);
  };
  // 0 before the phrase, 1 once it is said: `const flip = W.on('flip', 'opposite')`, then flip(t)
  W.on = (id, phrase, { dur = 0.45, early = 0.1, nth = 1, ease = eo } = {}) => { const s = W.at(id, phrase, nth) - early; return (t) => ease(seg(t, s, s + dur)); };

  const put = (into, html) => { const el = kit.h(html); into.append(el); return el; };
  const shift = { left: '-100%,-50%', right: '0,-50%', above: '-50%,-100%', below: '-50%,0', over: '-50%,-50%' };
  // A word or two beside what it names: (x, y) is the end of its line, `side` where the words sit from there
  W.label = (into, { text, x, y, side = 'above', to, color = 'var(--second)', size = 36 }) => {
    const line = put(into, `<svg viewBox="0 0 ${kit.W} ${kit.H}" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path style="fill:none;stroke:${color};stroke-width:${px(4)};stroke-linecap:round"/><circle r="${px(8)}" style="fill:${color}"/></svg>`);
    const words = put(into, `<b style="position:absolute;white-space:nowrap;padding:.18em .4em;font-size:${px(size)}px;line-height:1.2;font-weight:700;color:${color}"></b>`);
    words.textContent = text;
    return (p, end = to, nx = x, ny = y) => {
      words.style.cssText += `;left:${nx}px;top:${ny}px;opacity:${clamp01(p * 2)};transform:translate(${shift[side]}) translateY(${(1 - p) * px(14)}px)`;
      line.style.opacity = end ? clamp01(p * 4) : 0;
      if (!end) return;
      const ex = lerp(nx, end[0], clamp01(p)), ey = lerp(ny, end[1], clamp01(p));
      line.firstChild.setAttribute('d', `M${nx} ${ny}L${ex} ${ey}`);
      line.lastChild.setAttribute('cx', ex); line.lastChild.setAttribute('cy', ey);
    };
  };
  // A figure read from the model, over what it counts; give it the text to show
  W.readout = (into, { of, x, y, color = 'var(--second)', size = 96 }) => {
    const box = put(into, `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);text-align:center;color:${color}"><b style="display:block;font-size:${px(size)}px;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap"></b><span style="display:block;margin-top:.35em;font-size:${px(36)}px;line-height:1.2;white-space:nowrap"></span></div>`);
    box.lastChild.textContent = of;
    return (text, p = 1) => { box.style.opacity = clamp01(p); if (box.firstChild.textContent !== text) box.firstChild.textContent = text; };
  };
  // Axes, then lines that draw on; `at(x, y)` is a value's place in the frame
  W.chart = (into, { x, y, w, h, xs, ys, log = false, ticks = [], rules = [], lines = [], color = 'var(--second)' }) => {
    const s = log ? Math.log : (v) => v;
    const at = (vx, vy) => [x + (w * (s(vx) - s(xs[0]))) / (s(xs[1]) - s(xs[0])), y + h - (h * (vy - ys[0])) / (ys[1] - ys[0])];
    const path = (f) => 'M' + Array.from({ length: 161 }, (_, i) => { const v = log ? Math.exp(lerp(s(xs[0]), s(xs[1]), i / 160)) : lerp(xs[0], xs[1], i / 160); return at(v, f(v)).map((n) => n.toFixed(1)).join(' '); }).join('L');
    const box = put(into, `<div style="position:absolute;inset:0;color:${color};font-size:${px(34)}px;line-height:1.2"><svg viewBox="0 0 ${kit.W} ${kit.H}" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round"><path d="M${x} ${y}V${y + h}H${x + w}" style="stroke:${color};stroke-width:${px(5)}"/>${rules.map(([v]) => `<path d="M${at(xs[0], v)}L${at(xs[1], v)}" style="stroke:${color};stroke-width:${px(3)};stroke-dasharray:${px(4)} ${px(14)};opacity:.7"/>`).join('')}${lines.map((l) => `<path class="tell-line" pathLength="1" d="${path(l.y)}" style="stroke:${l.color};stroke-width:${px(l.width ?? 12)};stroke-dasharray:1 1.1"/>`).join('')}</svg></div>`);
    const word = (text, [wx, wy], move) => { put(box, `<span style="position:absolute;white-space:nowrap;left:${wx}px;top:${wy}px;transform:translate(${move})"></span>`).textContent = text; };
    for (const [v, text] of ticks) word(text, [at(v, ys[0])[0], y + h + px(14)], '-50%,0');
    for (const [v, text] of rules) word(text, [x + px(18), at(xs[0], v)[1] - px(6)], '0,-100%');
    const drawn = [...box.querySelectorAll('.tell-line')];
    const show = (p, ...each) => { box.style.opacity = clamp01(p); drawn.forEach((d, i) => { d.style.strokeDashoffset = 1 - clamp01(each[i] ?? 0); d.style.opacity = (each[i] ?? 0) > 0.002 ? 1 : 0; }); };
    return Object.assign(show, { at });
  };
  // A line of years (or steps): it runs to the value given, and each event stands up as it is reached
  W.timeline = (into, { x, y, w, from, to, events, color = 'var(--second)', lit = 'var(--accent)' }) => {
    const at = (v) => x + (w * (v - from)) / (to - from);
    const box = put(into, `<div style="position:absolute;inset:0;color:${color};font-size:${px(34)}px;line-height:1.2"><i style="position:absolute;left:${x}px;top:${y - px(3)}px;width:${w}px;height:${px(6)}px;border-radius:9px;background:${color};transform-origin:0 50%"></i></div>`);
    const marks = events.map(([v, text], i) => { const up = i % 2 === 0, el = put(box, `<div style="position:absolute;left:${at(v)}px;top:${y}px"><i style="position:absolute;left:${-px(13)}px;top:${-px(13)}px;width:${px(26)}px;height:${px(26)}px;border-radius:50%;background:${lit}"></i><b style="position:absolute;white-space:nowrap;transform:translateX(-50%);${up ? 'bottom' : 'top'}:${px(30)}px"></b></div>`); el.lastChild.textContent = text; return [v, el]; });
    return (v) => { box.firstChild.style.transform = `scaleX(${clamp01((v - from) / (to - from))})`; for (const [when, el] of marks) { const p = eo(clamp01((v - when) / ((to - from) * 0.04) + 0.5)); el.style.opacity = p; el.firstChild.style.transform = `scale(${p})`; } };
  };
}
```
