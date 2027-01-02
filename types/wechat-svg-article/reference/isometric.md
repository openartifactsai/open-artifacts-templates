# Isometric scenes and the journey

## Blocks

`const g = k.iso(ox, oy, size)` puts the point (0, 0, 0) at `ox, oy`, a cell being `size` units. x runs down to the
right, y down to the left, z up. A plot of w × d cells is `(w + d) × 0.87 × size` wide and `(w + d) × 0.5 × size` high,
plus what stands on it: for a whole screen `size` is 40 to 55 at 14 to 20 cells in all.

```js
g.build([
  { box: [0, 0, 0, 8, 8, 0.5], color: p.line },                       // x, y, z, width, depth, height
  { box: [1, 1, 0.5, 3, 2, 2], color: p.series[0], onRight: k.rect(10, 12, 40, 30, '#FFFFFF') },
  { cylinder: [6, 5, 0.5, 1, 1.6], color: p.series[1] },               // x, y of its middle, z, radius, height
  { space: [2, 5, 0.5, 2, 2, 1], svg: '…' },                           // your own drawing, and the room it takes
], { at: 1, step: 0.14 })
```

`build` finds the order that hides what is behind, in whatever order you list the parts, and drops them in that order.
It needs parts that do not run through each other: cut one that does in two. Parts that appear at different moments
need separate `build` calls or `fade`s: put these from behind forwards yourself (small x + y first, low before high).

- Drawing on a face: `onTop`, `onLeft` (the face towards the lower left), `onRight`. Units are the picture's, from the
  face's own top left corner; the kit slants it. Text there is decoration: what must be read stands beside the scene.
- `g.box(…)` and `g.cylinder(…)` give one block without motion, `g.disc(x, y, z, r, fill)` a flat round one,
  `g.p(x, y, z)` a point, for lines and labels. `still: true` builds without dropping.
- Move a built thing by wrapping it in `<g>` with a `transform('translate', …)`: along x one cell is `0.87 × size` right
  and `0.5 × size` down, along z it is `size` up. Check in Stills that it does not pass through what is in front.
- Water, or any level that rises: three faces as paths whose `d` is animated between two states with the same number of
  points, and the thing that floats moved by the same height, time and easing.

Ten to twenty blocks make a good object. Get its proportions right before adding detail, and give each material one
colour: the faces shade themselves.

## The journey

```js
WxSvg.journey({
  name: 'The way', head: { kicker: '…', title: '…', sub: '…' }, stay: 2.5,
  stops: [{ tag: 'Spring', title: 'The garden', body: 'One or two sentences.',
            build: (iso, accent, p) => [{ box: [1, 1, 0, 6, 2, 1], color: p.series[3] }] }],
  end: { title: '…', sub: '…' },
})
```

It is one entry in `screens`: a road zigzags down, each stop has a plot of 8 × 8 cells on one side and a card on the
other, and a dot travels between them as the page opens. The plot is there already, its top at z = 0: `build` returns
the parts on it, from 0 to 8 in x and y, at most 6 high.

- Four to eight stops, in a true order. With no order, use screens.
- `title` at most 8 Chinese characters, `body` at most 40 (80 letters). `tag` is a date, a place or a stage, not a
  decoration.
- Each stop is a different object, made for it. Never a stock computer or gate because it is at hand.
- In Stills, `#screen-1-2` is its second stop (when the journey is screen 1) and `#screen-1` the whole way, made small
  to fit.
- `stay` is the seconds at each stop (2.5). It must outlast the parts coming down; much longer, and the page stands
  still.
