# The kit

`kit.js` puts one object on the page, `WxSvg`. `article.js` calls `WxSvg.article({…})` once. The functions return
strings of SVG, so your own fragments go anywhere a body goes, and a list of strings is a body too.

## The article

```js
WxSvg.article({
  palette: 'harbour',   // a name below, or an object that changes some of its colours
  speed: 1,             // 1.2 plays a fifth faster
  hold: 1.2,            // seconds to read after a screen's last motion, before the next comes
  screens: [{ name: 'Opening', h: 1600, draw: (k, p) => [ /* … */ ] }],
});
```

A screen: `name` (shown in Stills), `h` (height in units, 1400 to 1900), `draw(k, p)` (`k` the kit, `p` the palette),
and when needed `hold`, `dur` (its whole length, else worked out), `bg` (its own ground), `stills` (moments to look at
besides its end, which Stills always shows, in seconds: `[1.5, 6]`), `reveal` (below).

### How the page grows

Nothing can scroll a WeChat article. What takes a reader along is a bottom edge that keeps moving, so the page opens in
strips of 0.1 to 0.7 of its width, every second or two, each just before something comes in there. The kit works this
out from what a screen draws: when each thing comes in, and where its lower edge is. You write the screen so that it
can:

- **From top to bottom in time.** What comes in later stands lower. Draw a column from its top down, and the ground
  last.
- **Something new, lower down, about every second**, and never more than 2.5 s without. Split a block of text or a row
  of cards into parts that come in one by one. Motion that stays in one place (a count, a machine at work) needs the
  next line to come in below it meanwhile.
- **Short entrances**, 0.2 to 0.5 s, for what comes in with a strip. Only the one thing that moves takes longer.
- What has no entrance opens with what stands above it. The page's own ground needs none.

The kit measures in the page itself, so it makes the article only in a page that is shown. Loaded where nobody sees it (a
tab opened behind another, a closed panel), the page stays empty and makes it the moment it is shown: the preview, a
snapshot and sending never get an article measured blind.
- **A thing that moves counts where it is at each moment**: `follow`, `travel`, a `translate` and `animate` on `y`,
  `cy`, `height` or `d` open the page ahead of them, a loop as far down as it goes. Not `rotate` and `scale`, which
  count as they end. An entrance of up to 1 s (`fly`, `slide`) counts where it ends. The page opens about 700 units a
  second at most: what moves down faster gets ahead of it, and the red box says so.

The first height is what has come in by second 4, between 1 and 1.43 widths. `reveal: [[0, 700], [2.5, 1200]]` sets a
screen's strips by hand (second, lower edge; the rest opens at its end); `reveal: 'whole'` opens it at once, for a
screen that means nothing in parts. A screen too short to open wholly is made longer. The preview's red box says where
the page stands still (over 2.6 s; 5 before the first strip, 6 on a screen with a `tap`) or opens on nothing yet, with
the second: fix the screen's times first, and use `reveal` last.

`cover` draws the cover: with nothing said, the title beside the lowest 1034 units of the first screen, which
often cuts through its words: set `y` below them. Choose better with
`cover: {title: 'Two\nlines', screen: 3, x: 0, y: 330, w: 1080}` (the window on that screen, with its top left corner
and width; it is 400 × 383 in the cover), or draw it whole with `cover: {draw: (k, p) => […]}`, in units of 900 × 383. A
line of the title holds 5 Chinese characters at full size (74). Lines you break with `\n` stay whole: the type gets
smaller, down to 44 (10 characters), and the red box says when that is not enough. 7 or fewer a line read best.

`notes: ['Heading', 'line', …]` adds plain text that readers can copy under the drawing. It is there from the first
second, below the first screen, and moves down as the page grows: use it for links or commands, not for sources.

**Coordinates and times are the screen's own.** x runs from 0 to 1080 (375 px on a phone, so 1 px is about 2.9 units),
y from 0 to `h`; keep 84 units free left and right. Second 0 is when the screen opens. The kit moves both into place,
also in raw SVG: write `begin="1.2s"`, never a time for the whole article. Group with `<g>`, not with an `<svg>` inside:
that one has a clock of its own, and Stills cannot stop it.

| Palette | `bg` | `accent` | `second` |
| --- | --- | --- | --- |
| `harbour` | pale grey-blue | brick red | sea blue |
| `porcelain` | near white, cool | strong blue | ochre |
| `sorbet` | pale peach | raspberry | teal |
| `pine` (dark) | deep green | amber | mint |
| `lamplight` (dark) | navy, nearly black | coral | sky blue |
| `dusk` (dark) | plum | apricot | pale blue |

Each also has `ink`, `quiet`, `line`, `onAccent`, `panel` and `series` (six colours that go together). Text takes `ink`,
`quiet` or `accent`; `series` is for shapes. `panel` is for cards with words on them: as a large shape it hardly shows
on `bg`. Take a `series` colour, or `mix(p.bg, p.second, 0.3)`.

**How long is a screen?** Each still's caption says its own second and the screen's whole length:
`#screen-3-1 · name · 1.6 / 13.2 s`.

## Motion

`at` is the second it starts (0), `dur` how long it takes. All of them stay as they end. A value after `=` is the
default.

| Call | What it does |
| --- | --- |
| `fade(body, at, dur=0.5, {out, outDur=0.4})` | comes in; goes again at second `out` |
| `rise(body, at, dur=0.7, dy=60)`, `slide(body, at, {dx=0, dy=0, dur=0.7})` | comes in from below, or from any side |
| `pop(body, cx, cy, at, {dur=0.55, from=0.3, peak=1.08})` | grows from its centre |
| `slam(body, cx, cy, at, {dur=0.38, from=2.4})` | comes down hard |
| `ring(cx, cy, at, {r=60, to=4, stroke=accent, width=6, dur=0.9})` | the ring that answers it: from radius `r` to `to` times that |
| `drop(body, at, {dy=-90, dx=0, dur=0.65})` | falls into place |
| `draw(d, at, dur=1, {stroke=accent, width=6, fill='none', cap='round', linear=false})` | draws a path, easing in and out; a list of paths one after the other, evenly. Round ends stand out half of `width` at each end: `cap: 'butt'` ends on the point, for a dial or a scale |
| `travel(body, points, at, dur=2, {stops: {2: 1.5}, loop=false})` | moves a body drawn around 0,0 along points, waiting 1.5 s at the third |
| `fly(body, at, {from=[-500, 0], by, dur=0.6})` | flies in along a curve to where it is drawn: `from` and the bend `by` are counted from that place |
| `follow(body, d, at, dur=2, {loop=false})` | carries a body drawn around 0,0 along the path `d`, and stays at its end |
| `float(body, at, {dx=0, dy=-12, period=3})`, `blink(body, at, {low=0.25, period=1.4})`, `pulse(body, cx, cy, at, {by=1.06, period=2})`, `spin(body, cx, cy, at, period=8)` | go on for ever; at most two in view |
| `animate(attribute, values, at, dur, {times, smooth, loop})`, `transform(type, values, at, dur, {…})` | the bare elements, to put inside a shape of yours. Before `at` it looks as if they were not there: put the state it starts from on the shape (`height="0"`), for `transform` as a static `transform` on the same `<g>`. They replace it, so what places the drawing goes on a `<g>` outside |

## Words and shapes

| Call | What it does |
| --- | --- |
| `text(x, y, s, {size=42, weight=400, fill=ink, anchor='start', max})` | one line on its baseline, from `x` (`'middle'`, `'end'`); `max` shrinks it to fit |
| `lines(x, y, s, {max=912, leading=1.6, …})` | wraps a passage, and leaves no one or two characters alone on the last line; `wrap(s, size, max)` gives the lines, to count them |
| `type(x, y, s, {at, step=0.07, …})` | typed out, options as `text`; `typing(s, step)` says how long that takes |
| `count(x, y, to, {from=0, at, dur=1.6, size=240, weight=800, anchor='middle', decimals=0, prefix, suffix, group=true, linear=false, max})` | a number that rolls, fast and then slower, **centred on `x`**; `group` writes 1,000. A unit: `suffix: {text: '℃', size: 120, fill, weight}` (size 0.4 of the number's). A digit is about 0.6 of `size` wide, a 1 about 0.4, a comma 0.3. Beside a `draw`, give both `linear: true` and they keep step |
| `pill(cx, cy, s, {size=36, fill=accent, ink=onAccent, stroke, weight=700, pad=32, height=size*2})` | a label as wide as its words, centred |
| `badge(cx, cy, n, {r=36, size=r*1.15, fill=accent, ink=onAccent, stroke, weight=800})` | a number in a circle, all of one size: for numbered steps |
| `rect(x, y, w, h, fill, {rx=0, stroke, width=3, opacity})`, `path(d, {fill='none', stroke, width=6, dash, opacity})` | plain shapes |
| `bar(x, y, w, h, {at, dur=0.9, fill=accent, track, rx=h/2})` | a bar that fills; work out `w` from the figure; `track` is the width of the pale bar behind |
| `fan([{x, y, w, h, body}], {from=[540, 300], at, step=0.1, dur=0.7})` | cards that fly out of one point |
| `tap(cover, under, {auto=5})` | the cover goes when touched, or by itself after `auto` seconds |
| `frames(files, {x, y, w, h, at, step, mode, hold})`, `image(src, x, y, w, h)` | pictures (`reference/pictures.md`) |
| `iso(ox, oy, size)`, `journey({…})` | `reference/isometric.md` |
| `shade(color, k)`, `mix(a, b, t)`, `random(seed)` | darker or lighter, between two, and chance that repeats (never `Math.random`) |

## A screen, worked

```js
{
  name: 'How high', h: 1500, stills: [2.6],
  draw: (k, p) => {
    const ground = 1300, metre = 27;                                  // one scale for everything drawn
    return [
      k.rise(k.text(84, 240, 'The lake lies higher', { size: 80, weight: 800, max: 912 }), 0.2),
      k.count(84, 520, 26, { at: 0.8, size: 280, fill: p.accent, anchor: 'start' }),
      k.fade(k.text(440, 520, 'metres', { size: 80, weight: 800 }), 2.4),
      `<rect x="390" y="${ground - 26 * metre}" width="300" height="0" fill="${p.second}">${
        k.animate('height', [0, 26 * metre], 1.6, 2, { smooth: true })}</rect>`,   // from the top down, the page with it
      k.draw(`M84 ${ground}H996`, 3.5, 0.4, { stroke: p.ink }),                    // the ground last
      k.fade(k.text(540, ground + 70, 'The sea', { size: 42, anchor: 'middle' }), 3.9, 0.3),
    ];
  },
}
```

Order: the heading at 0.2, the thing that moves from about 0.8, the words that explain it below it. Start the next step
when the last is nearly done, not all at once. A screen takes 5 to 9 seconds.

What goes wrong is shown in a red box above the preview, and in a snapshot's `problems`, with the screen's name: a
mistake in the code, text squeezed below 30 units, a page that stands still, and after Stills opened, text outside the
picture or on other text.
