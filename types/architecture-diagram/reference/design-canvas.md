# The design canvas: a finished diagram

Cards, arrows and labels placed absolutely on an artboard, each retyped and dragged alone. The design type's
instructions and `reference/diagrams.md` cover the format; this file adds what an architecture diagram needs.

## The starter

| Page | Artboard | Use |
| --- | --- | --- |
| 架构图 Diagram | `Main.dc.html`, 1600 × 1000 | **Yours.** A placeholder in `clean` + `layered` (bands, 12 cards, steps 1–7, step list, legend): rewrite it. More diagrams go beside it as `02-<name>.dc.html`. |
| 布局库 Layouts | `layout-layered`, `-pipeline`, `-hub`, `-nested`, `-event`, `-network`, `-sequence`, `-compare` (`.dc.html`), 1200 × 800 (`compare` 1200 × 960) | One board per layout, each drawn in one style: `clean`, `dark`, `dark`, `cloud`, `clean`, `mono`, `c4`, `sketch`. |
| 样式库 Styles | `Styles.dc.html`, 1920 × 1300 | The six styles: swatches with hex values, the same small diagram in each. |
| 元素库 Elements | `Elements.dc.html`, 1600 × 3430 | Every icon as an inline `<svg data-icon="…">`, one per line; copy, never edit (Icons, below). |

Keep the library pages. The starter's `canvas.json` has no `title`: add one, the artifact's own name (the name the
person gave it, in quotes in their first request, or the title you created the artifact with), never a placeholder
such as "Architecture diagram". `Main`'s name strip shows the `<title>` of `Main.dc.html`: write the diagram's title
there when you rewrite it.

### Which board to copy from

A layout board gives the **arrangement** (what goes in which row, column or boundary); a style's board gives the
**markup** (cards, boundaries, arrows, labels, step list, legend). They are two different boards unless your pair is
one the starter drew:

| Style | Copy the markup from |
| --- | --- |
| clean | `Main.dc.html` (cards, bands, step list, legend box); `layout-layered`, `layout-event` |
| dark | `layout-pipeline`, `layout-hub` (cards, the grid background, legend row); `Styles` (dark panel) |
| cloud | `layout-nested` (tile cards, nested boundaries with badges, vendor-category legend); `Styles` (cloud panel) |
| c4 | `layout-sequence` (participants, messages); `Styles` (c4 panel: person and container boxes) |
| sketch | `layout-compare` (cards, step lists under panels, legend row); `Styles` (sketch panel) |
| mono | `layout-network` (devices, zones, plain links); `Styles` (mono panel) |

So `cloud` + `layered` takes the bands and rows from `layout-layered` and the tile cards and legend from
`layout-nested`; `clean` + `nested` takes the boundaries' nesting from `layout-nested` and draws them as `clean`
panels. Colours and fonts by style: `reference/styles.md` and the tables below. Then lay the cards out on your own
artboard's grid (Laying it out, below): the boards' coordinates are for 1200 × 800 and are never scaled up.

## Artboards

- **Size**: 1600 × 1000 (16:10) by default; 1920 × 1080 for a slide; 1200 × 800 for a document column. Grow it
  before shrinking text. Keep everything 64 px inside the edges.
- **Header**: title at (64, 52), 30 px / 700, line height 39; the subtitle (the question) 6 px below it, 16 px / 24.
  The first band or boundary starts at y 152.
- **Below the diagram** (y ≈ 800): step list left, legend right, outside every boundary; or both in a right column.
- **The root** sets the style's background and font, as `Main.dc.html` does:
  `<div style="position: relative; width: 1600px; height: 1000px; overflow: hidden; background: #FFFFFF; font-family: Inter, 'Noto Sans SC', system-ui, sans-serif; color: #1E293B">`.
- **Paint order**: boundaries, arrows, cards, arrow labels, then title, step list and legend (marked by comments).

| Style | Google Fonts in `<helmet>` (`css2?…&display=swap`) | `font-family` |
| --- | --- | --- |
| clean | `family=Inter:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700` | `Inter, 'Noto Sans SC', system-ui, sans-serif` |
| dark | `family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700` | `'JetBrains Mono', 'Noto Sans SC', ui-monospace, monospace` |
| cloud, c4 | `family=Inter:wght@400;500;600;700` (add Noto Sans SC for Chinese) | `Inter, system-ui, sans-serif` |
| sketch | `family=Kalam:wght@400;700` | `Kalam, 'Kaiti SC', 'STKaiti', cursive` |
| mono | `family=IBM+Plex+Sans:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700` | `'IBM Plex Sans', 'Noto Sans SC', system-ui, sans-serif` |

`dark` backgrounds carry the grid: `background-color: #020617; background-image: linear-gradient(#1E293B 1px,
transparent 1px), linear-gradient(90deg, #1E293B 1px, transparent 1px); background-size: 40px 40px`.
`sketch` puts one hidden filter first and adds `filter: url(#sketch-wobble)` to each arrow svg's `style`:

```html
<svg width="0" height="0" aria-hidden="true" style="position: absolute; left: 0px; top: 0px; width: 0px; height: 0px"><filter id="sketch-wobble" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.5"/></filter></svg>
```

## Cards

A card is one `<div>`: the icon, then ONE `<span>` holding the name in `<b>` and the optional second line. The
`clean` card from `Main.dc.html`:

```html
<div style="position: absolute; left: 464px; top: 508px; width: 196px; height: 64px; box-sizing: border-box; padding: 0 14px; display: flex; align-items: center; gap: 10px; background: #FFF7ED; border: 1.5px solid #F97316; border-radius: 10px; color: #1E293B; font-size: 15px; line-height: 20px"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; color: #F97316"><rect x="3" y="3.5" width="18" height="7" rx="1.75"/><rect x="3" y="13.5" width="18" height="7" rx="1.75"/><circle cx="6.75" cy="7" r="0.95" fill="currentColor" stroke="none"/><circle cx="6.75" cy="17" r="0.95" fill="currentColor" stroke="none"/><path d="M11 7h6.5M11 17h6.5"/></svg><span><b style="font-weight: 600">Service A</b><br><span style="font-size: 12px; line-height: 16px; color: #475569">Core API</span></span></div>
```

Other styles keep the structure and change the style after `box-sizing: border-box;`, the icon and text sizes
(category fills and edges: `reference/styles.md`):

| Style | Card style | Icon | `<b>` / second line |
| --- | --- | --- | --- |
| clean | `padding: 0 14px; display: flex; align-items: center; gap: 10px; background: <fill>; border: 1.5px solid <edge>; border-radius: 10px; color: #1E293B; font-size: 15px; line-height: 20px` | 28, edge colour | 600 / 12 px, line 16, `#475569` |
| dark | same flex; `background: linear-gradient(<rgba fill>, <rgba fill>), #0F172A; border: 1.5px solid <edge>; border-radius: 6px; color: #E2E8F0; font-size: 13.5px; line-height: 18px` | 24, edge | 600 / 11.5 px, line 15, `#94A3B8` |
| cloud | `display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: #232F3E; font-size: 13px; line-height: 16px` (no box: the tile is the card; Cloud cards, below) | provider tile 40–48 as drawn | 600 / 12 px, `#545B64` |
| c4 | `padding: 10px 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-align: center; background: <kind>; border: 1px solid rgba(0,0,0,.25); border-radius: 8px; color: #FFFFFF; font-size: 12.5px; line-height: 17px` (a person: radius 24) | 20, white | 15 px / 20, then `[Container: Go]` 12 px at opacity 0.85, then a sentence |
| sketch | `padding: 0 14px; display: flex; align-items: center; gap: 10px; background: <marker fill>; border: 2px solid #1E1E1E; border-radius: 14px 6px 12px 5px / 6px 12px 5px 14px; color: #1E1E1E; font-size: 18px; line-height: 22px` | 28, `#1E1E1E`, stroke-width 2 | 700 / 14 px, line 18 |
| mono | `padding: 0 12px; display: flex; align-items: center; gap: 10px; background: #FFFFFF (or #F3F4F6, #E5E7EB by depth); border: 1.25px solid #111827; border-radius: 4px; color: #111827; font-size: 14.5px; line-height: 19px` | 24, `#111827` | 600 / 12 px, line 16, `#4B5563` |

Widen a card until BOTH its name and its second line fit on one line each (196 × 64 at 15 px; widen to 240–272 for
long names or multi-tool subtitles like `Sentry · Grafana · Prometheus`). The second line, when `detailed`, is the
part's technology, and for software you run its port where the port tells something (`PostgreSQL :5432`); a managed
service gets no port (443 on every one of them says nothing). Replicas: two copies of its box **5 and 10 px down and
right** (just before it, faded), so incoming top arrows never cross ghost cards; count the +10 px overhang when
placing right/bottom arrows and labels.

- **Assumed** (a part the material never mentions): a dashed edge and `?` after the name; in `cloud`, the outline
  below. A part whose job is known but not its technology is a normal card; the technology you picked goes in the
  one "Technology assumed: …" note, not in a dashed edge.
- **In `compare`** a card's colour says what happened to it, not its category (`reference/layouts.md`, compare):
  kept is the style's plain grey, added green, changed amber with what changed on its second line, removed has no
  fill, a grey dashed `#9A9A9A` edge, faded words (`#6B6B6B`) and "(removed)" after its name. An assumed part there
  only takes the `?`: a dashed edge means removed. `layout-compare` shows the four marks in `sketch`.

### Cloud cards

A cloud card is a tile with its caption under it, and its box is invisible, so every distance is measured from what
shows: the tile and each caption line at its own width.

- **The box**: as wide as the tile or the widest caption line, whichever is wider (rounded up to even); as tall as
  the tile + 6 + 16 a caption line. Place it by the tile's centre: `left` = centre − width / 2. Cards in a row line
  up by their tiles' tops.
- **Lines**: a horizontal line meets the tile's left or right edge at the tile's middle (tile top + tile / 2), never
  the middle of the box, which sits lower because it holds the caption. Two lines on one side meet it 8 px above and
  below the middle (RDS primary on `layout-nested`). A vertical line meets the top of the tile, or the bottom of the
  caption, at the tile's centre.
- **Labels**: 8 px or more from the tile and from each caption line, 8 px or more from a boundary's edge, and never
  across one. The empty width of a box beside a narrow tile is free space, not card.
- **A labelled arrow across a boundary**: its label sits wholly on one side of the boundary's edge, so the gap
  between that edge and the nearest tile is at least the label's width + 16 (8 each side): Users and CloudFront on
  `layout-nested` are 164 apart for the 82 px "1 HTTPS". Place such a label by its own `left`, not centred on the
  whole arrow. Between subnet rows there is no room: put the label beside the tile it reaches, inside one boundary
  (`4 SQL` on `layout-nested`).
- **Boundary-straddling gateways** (IGW, VGW, VPC Endpoints on a VPC edge; an ALB between two AZs): place the tile
  centred on the boundary edge (or in a ≥ 72 px lane between AZ 1 and AZ 2) with an opaque white halo
  (`background: #FFFFFF; padding: 4px 6px; border-radius: 8px;`) so no border line cuts behind the icon or caption,
  and leave ≥ 16 px below its caption before the next boundary box.
- **Assumed**: the tile and caption inside a dashed `#7D8998` outline, 1 px, radius 8, 8 px out from them all round
  (`padding: 7px`), a `?` after the name. The outline is now the card: its `top` is the tile's top − 8 so the tile
  stays in line with its row, lines meet its sides at the tile's middle and its top and bottom edges.

```html
<div style="position: absolute; left: 348px; top: 152px; width: 104px; height: 86px; box-sizing: border-box; padding: 7px; border: 1px dashed #7D8998; border-radius: 8px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: #232F3E; font-size: 13px; line-height: 16px"><svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" style="flex: none"><rect x="2" y="2" width="44" height="44" rx="8" fill="#7D8998"/><g transform="translate(10 10) scale(1.16667)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="color: #FFFFFF"><rect x="3" y="3.5" width="18" height="7" rx="1.75"/><rect x="3" y="13.5" width="18" height="7" rx="1.75"/><circle cx="6.75" cy="7" r="0.95" fill="currentColor" stroke="none"/><circle cx="6.75" cy="17" r="0.95" fill="currentColor" stroke="none"/><path d="M11 7h6.5M11 17h6.5"/></g></svg><span><b style="font-weight: 600">Upload API ?</b></span></div>
```

People are the `user` glyph on a `#232F3E` tile, and a component with no tile of its own the glyph of what it is on
a `#7D8998` tile: both drawn out in `reference/icon-catalog.md` (In the cloud style).

## Boundaries

A boundary is an empty `<div>` plus its name as a separate label 12 px in and 6 px down from its top-left corner.
Cards sit 24 px or more inside; a nested boundary 20–24 px inside its parent.

Solid panel or band (`clean`), name in upper case for a band:

```html
<div style="position: absolute; left: 64px; top: 152px; width: 1472px; height: 144px; box-sizing: border-box; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px"></div>
<div style="position: absolute; left: 88px; top: 216px; width: 62px; height: 16px; box-sizing: border-box; display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; line-height: 16px; color: #64748B; white-space: nowrap; letter-spacing: 0.08em; text-transform: uppercase">Clients</div>
```

Dashed group (`dark` region; a namespace: 1 px; a cluster: solid `#326CE5` 1.5 px, fill 8 %):

```html
<div style="position: absolute; left: 64px; top: 248px; width: 916px; height: 660px; box-sizing: border-box; background: rgba(251,191,36,.04); border: 1.5px dashed #FBBF24; border-radius: 8px"></div>
<div style="position: absolute; left: 76px; top: 258px; width: 176px; height: 16px; box-sizing: border-box; display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; line-height: 16px; color: #FBBF24; white-space: nowrap">Cloud region · eu-west-1</div>
```

Nested cloud groups (`cloud`): square corners; region dashed `#00A4A6` 1.5 px; VPC solid `#8C4FFF` 1.5 px; AZ dashed
`#00A4A6` 1 px; public subnet `#F2F6E8` / `#7AA116`, private `#E6F6F7` / `#00A4A6`. All but an AZ carry a boundary
badge (`aws-region`, `aws-vpc`, `aws-subnet-public` / `-private`; more in `reference/icon-catalog.md`), 24 px (20 in a
subnet) flush in the top-left corner, the name 8 px after it in one block. The VPC, from `layout-nested.dc.html`:

```html
<div style="position: absolute; left: 356px; top: 188px; width: 760px; height: 460px; box-sizing: border-box; background: none; border: 1.5px solid #8C4FFF; border-radius: 0px"></div>
<div style="position: absolute; left: 356px; top: 188px; width: 130px; height: 24px; box-sizing: border-box; display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 600; line-height: 24px; color: #232F3E; white-space: nowrap"><svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true" style="flex: none"><rect x="2" y="2" width="44" height="44" rx="4" fill="#8C4FFF"/><g transform="translate(10 10) scale(1.16667)" fill="none" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19.75a4.25 4.25 0 0 1-.45-8.48 5.75 5.75 0 0 1 11.15-1.45A4.75 4.75 0 0 1 17 19.75z"/><rect x="8" y="12.25" width="8" height="6" rx="1.25" fill="#FFFFFF" stroke="none"/><path d="M10 12.25v-1.25a2 2 0 0 1 4 0v1.25"/></g></svg><span>VPC 10.0.0.0/16</span></div>
```

A line may cross a boundary; a label or card may not sit on its edge or name. Bands are the one exception: a label
on an arrow from one band to the next sits centred in the 14 px gap between them, as on `Main`.

## Arrows

Draw arrows as the design type's `reference/diagrams.md` says (one 8 px `<svg>` per straight segment, its own
numbered marker, path 2 stroke-widths short of the tip, tip 1 px short of the card, `aria-label` on the head's
segment). Dashed is `stroke-dasharray: 6 6`. A two-way channel (a WebSocket) is ONE path with both heads: a second
marker with `orient="auto-start-reverse"` named by `marker-start`, the path 2 stroke-widths short at both ends (the
User A arrow in the example's `Main.dc.html`). A line meets a box card in the middle of a side; a cloud card as
Cloud cards says.

| Style | Arrow | Main path | Label text | Step badge |
| --- | --- | --- | --- | --- |
| clean | `#475569` 1.5 | `#2563EB` 2.5 | `#334155` | `#1E293B`, white numeral |
| dark | `#64748B` 1.5 | `#22D3EE` 2.5 | `#CBD5E1` | `#22D3EE`, `#020617` numeral |
| cloud | `#545B64` 1.5 | `#0972D3` 2.5 | `#232F3E` | `#232F3E`, white |
| c4 | `#707070` 1.5, labelled `Verb [Tech]` | — (steps carry the order) | `#374151` | `#08427B`, white |
| sketch | `#1E1E1E` 2, wobble filter | `#1971C2` 3 | `#1E1E1E`, 15 px | `#1E1E1E`, `#FFFDF7` numeral, 24 px |
| mono | `#111827` 1.25 (network links: no heads, uplinks 2.5) | `#2563EB` 2.25 | `#111827` | `#111827`, white |

## Labels, step badges, step list, legend

An arrow label is its own `<div>`, 13 px / 500 (sketch 15 / 400), on a chip of the surface under it (`#FFFFFF` on
the page, `#F8FAFC` on a panel). The chip is 24 px tall and sits 10 px off its line: above a horizontal line at y,
`top` = y − 34 (below: y + 10); beside a vertical line at x, `left` = x + 10, centred on the segment. Its width is
the text plus 12 (plus 26 with a badge). It stays 6 px or more from a box card, 8 from a tile or caption, 8 from a
boundary's edge. A step badge leads its label:

```html
<div style="position: absolute; left: 572px; top: 291px; width: 82px; height: 24px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 6px; background: #FFFFFF; border-radius: 12px; font-size: 13px; font-weight: 500; line-height: 16px; color: #334155; white-space: nowrap"><span style="flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: #1E293B; color: #FFFFFF; font-size: 11px; font-weight: 700; line-height: 1">1</span><span>HTTPS</span></div>
```

The step list and the legend are each one block: a heading (12 px / 700, upper case, letter-spacing 0.08em), then a
grid. Copy the step list from the end of `Main.dc.html` (or `layout-compare` in `sketch`) and the legend from the
board of your style (Which board to copy from), keep only entries the diagram uses, and colour them by style:

| Style | Step list text | Headings | Legend | Legend entries |
| --- | --- | --- | --- | --- |
| clean | 14 px / 22, `#334155` | `#64748B` | box `#FFFFFF`, 1 px `#CBD5E1`, radius 10 | category swatches 16 × 16 in the card's fill and 1.5 px edge, then line kinds |
| dark | 14 px / 22, `#CBD5E1` | `#94A3B8` | box `#0F172A`, 1 px `#1E293B`, or a row on the grid | category swatches in the card's translucent fill and edge, then line kinds |
| cloud | 14 px / 22, `#232F3E` | `#545B64` | box `#FFFFFF`, 1 px `#E2E8F0`, or a row | the vendor categories of the tiles drawn: solid 16 × 16 squares in the tile colour, radius 4, named as `reference/styles.md` names them ("Compute", "Database", "Networking & content delivery", "General" for people); then boundaries (square swatches in their edge and fill); then line kinds |
| c4 | 14 px / 22, `#374151` | `#4B5563` | box `#FFFFFF`, 1 px `#E2E8F0` | element kinds in their fills (person `#08427B`, system `#1168BD`, container `#3878C0`, component `#85BBF0`, external `#6E6779`), then line kinds |
| sketch | 16 px / 26, `#1E1E1E` | `#4A4A4A` (the legend's 14 px) | a row under the panels, no box | marker fills with a 2 px `#1E1E1E` edge, radius 6 (in `compare`: kept, added, changed, removed), then line kinds |
| mono | 14 px / 22, `#111827` | `#4B5563` | box `#FFFFFF`, 1 px `#E2E8F0` | depth greys (`#FFFFFF`, `#F3F4F6`, `#E5E7EB`) with a 1.25 px `#111827` edge, the accent path, line kinds; no category colours |

Step list size: up to 4 steps one column, up to 8 two columns of 4 (h = 24 + rows × 22 + (rows − 1) × 8 = 136,
`Main`). For 9–12 steps use three columns of 4 when every step fits about 300 px (40 characters at 14 px), so the
list keeps its 136 px; else two columns of 6 (h 196) and an artboard 64 px taller (1600 × 1064), never smaller text.
On 1920 × 1080 the list may run 1152 wide with the legend (608) beside it. Past 12, number only the main flow, or
split the diagram in two.

## Icons

Find the id in `reference/icon-catalog.md`. `Elements.dc.html` is large (about 190 KB): do not read it whole. Each
icon's `<svg>` is on a line of its own, so take only the ones you need:

```sh
grep -E 'data-icon="(user|aws-s3|aws-mediaconvert)"' <root>/project/Elements.dc.html
```

(PowerShell: `Select-String -Path <root>\project\Elements.dc.html -Pattern 'data-icon="(user|aws-s3)"' |
ForEach-Object { $_.Line.Trim() }`.) Put each into its card before the `<span>`, and change only:

- `width` / `height` to the style's icon size (table above);
- `role="img" aria-label="…" data-icon="…"` to `aria-hidden="true"` (the card names it);
- a glyph (`viewBox="0 0 24 24"`, drawn in `currentColor`): its `style` to `flex: none; color: <edge colour>`;
- a provider tile or badge (`viewBox="0 0 48 48"`): add `style="flex: none"` and keep its colours.

No icon for a component: `reference/icon-catalog.md` (When nothing fits) says what to draw. Never a vendor's logo.

## Laying it out

The layout boards are 1200 × 800 drawings: take from them which rows, columns and boundaries there are and what goes
where, and work out the coordinates again for your artboard:

1. **Frame**: 64 px margins; the header ends at y 152; the step list and legend end 64 px above the bottom (on
   `Main` they start at y 802) or sit in a right column. The diagram gets what is between.
2. **Columns**: count the cards in the widest row. The gap between neighbours holds the widest label on an arrow
   between them with 8 px each side (+ 26 for a step badge), and at least 64 px; on `Main` cards 196 wide sit 284
   apart (an 88 px gap for "6 gRPC"). Centre the columns in the space left after band names or boundaries.
3. **Rows**: the gap between rows holds a label beside a vertical arrow, 24 px tall, with 8 px above and below: at
   least 40, 56 or more where a boundary edge runs between them (`Main`: bands 144 tall, 158 apart).
4. **Boundaries**: 24 px or more round the cards they hold; a nested one 20–24 px inside its parent. Then check every
   labelled arrow that crosses a boundary for room (Cloud cards).
5. Round every coordinate to a whole pixel; put centres on even numbers.

| Layout | The board, in px |
| --- | --- |
| layered | Bands x 64, 780 × 160 at y 164 / 340 / 516; name at (84, top + 72). Cards 184 × 64 at x 196 / 420 / 644, y 212 / 388 / 564. External column x 944, cards 180 wide, heading at y 172. Main (1600 × 1000): bands 1472 × 144 at 152 / 310 / 468 / 626; cards 196 × 64 at x 180 + 284n, y 192 / 350 / 508 / 666. |
| pipeline | Stage headings y 214; cards 124 × 92 (icon above name) at x 64 / 301 / 538 / 775 / 1012; main row centre y 300, side row 500. |
| hub | Centres x 260 / 600 / 940, y 232 / 420 / 608; spokes 200 × 64; the hub 320 × 120 centred at (600, 420); spokes to the hub's edge at x 476 / 600 / 724. |
| nested | Region (336, 156, 800 × 508) ⊃ VPC +20 ⊃ AZ columns x 376 / 744, 352 × 328 at y 304 ⊃ subnet rows +12, 328 × 90 at y 330 / 430 / 530. Tiles 40, cards fitted to tile and caption, tile centres x 640 / 1008. Users (x 96) and edge services (x 260) left of the region. Legend in two rows: vendor categories, then boundaries and lines. |
| event | Producers 200 × 64 centred x 300 / 600 / 900 at y 180; bus 1072 × 64 at (64, 320) with topic pills; consumers 196 × 64 centred x 213 / 471 / 729 / 987 at y 448, stores at y 600. Bus arrows dashed, named by topic. |
| network | Spine centre x 520; devices 196 × 52, row tops 160 / 248 / 336 / 432 / 528 / 624; zones `#F3F4F6` with 1 px `#9CA3AF`, a VLAN dashed; plain lines, uplinks 2.5 px. |
| sequence | Participants 216 × 100 at y 156, centred x 180 / 452 / 724 / 996; lifelines dashed `4 4` to y 664; messages 44 px apart from y 304, replies dashed; a phase band behind its messages. |
| compare | 1200 × 960. Panels 520 × 470 at x 64 / 616, y 160; the same cards (216 × 64) centred at x + 150 / x + 390, rows 216 / 324 / 432 / 540. Under each panel its own step list (from 1, at y 654, rows 26) and, 16 px below, two to four lines on what changes and why (the proposal's cost too); one legend row at y 888. Kept grey, added green, changed amber, removed dashed and faded. |

## Checking

1. Run the design type's check on the folder (`open-artifacts check <root>`, or the `check` call) and fix every error.
2. Look at the artboard as a picture (your visual review, else the design type's `reference/checking.md`)
   and go through SKILL.md, Checking. Usual faults: a name or subtitle wrapping onto two lines inside a 64–68 px card
   (widen the card), a multi-segment elbow passing behind an unrelated card (verify every segment against every card's
   bounding box), a label on a boundary's edge or name, a label touching a tile or caption, a boundary line cutting
   behind a straddling gateway tile (add a white halo), a line meeting a cloud card below its tile's middle, a tip
   short of or inside a card, a legend entry nothing uses, a cloud legend naming the other styles' categories.

## Export

The person exports from **Share → Export** (PNG, SVG or PDF of one artboard); say which one holds the diagram.
