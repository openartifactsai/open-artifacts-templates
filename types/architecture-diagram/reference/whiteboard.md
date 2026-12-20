# Whiteboard

Drawing the diagram on a whiteboard, the default base. The whiteboard's own instructions (in the create result) own
the writing rules and the element format; this file adds the diagram's parts in board units (1 unit = 1 px at
100 %), every number measured on the board.

## Writing it

1. **Claim first**, in a write of its own: `board/claim-<key>` set to the `{x, y, w, h}` the whole page will fill,
   notes included (Size and notes, below), 24 round it.
2. Work out every position from the recipes and a layout below, then write back to front, at most 500 writes a
   batch: `ArtifactData {action: "batch", url, writes: [{op: "set", path: "elements/e1", data: {…}}, …]}`. Order:
   title, outer boundaries, inner boundaries, cards, arrows, step badges, notes. Ids `e1`, `e2`… above the board's
   highest; a card's parts share a group (`"groups": ["g4"]`). Off the first page, `page` is the first field of every
   element and of the claim.
3. **The last batch ends with two writes**: `board/meta` with every id, back to front, then the claim's end:
   `{"op":"update","path":"board/meta","data":{"title":"…","order":["e1",…,"e25"]}}`,
   `{"op":"set","path":"board/claim-<key>","data":{},"if_match":"*"}`. An element left out of `order` is drawn after
   all listed ones, sorted as text (`e10` before `e9`), so a card's words can fall under its own block. Under a host
   `board/meta` exists already: `update`, not `set`. A `set` over a document that exists needs `if_match`: `"*"`
   replaces it; `null` means "must not exist" and is refused as a conflict; without one the whole batch is refused
   and nothing is written.
4. **Big batches.** A hundred elements with their icons make a call of about 45 KB. Write each element's fields to a
   JSON file in your workspace and send `file_path` instead of `data`
   (`{"op":"set","path":"elements/e7","file_path":"/abs/path/e7.json"}`, absolute or relative to your workspace);
   the 500-write limit still holds.
5. **Checking.** Run the check (`Artifact {action: "call", url, name: "check"}`) and fix what it reports. Then look at
   the page once, at the end, as SKILL.md's Checking says: `Artifact {action: "call", url, name: "snapshot", args:
   {"width": <page width + 200>, "height": <page height + 300>}}` (320–3,840 × 240–2,160). The default 1,440 × 900
   shows a 1,750 × 1,230 page at 51 %, its 14 px words at 7 px; at this size it shows the page at 100 %. There is
   no region argument: it shows the board's first page, fitted and never past 100 %. It returns `image`, a PNG the
   platform keeps in the artifact's `_agent/snapshots/` (the last 20); open it with your own image tool. Look for: a
   label off its line or
   colliding with a number, a word cut or wrapping under its card, a glyph that did not draw, a line through a card
   or a boundary's name, notes overlapping the diagram. Fix by arithmetic; take a second snapshot only if you moved
   something.

## Size and notes

- Heading at (0, 0): the title at size 40, no colour (the board's ink); the subtitle at (0, 64), 18, `#475569`, wrap
  1100. The diagram starts at y 160.
- **The budget counts the whole page**: heading, diagram and its notes (legend, step list, assumptions, questions;
  in `sketch`, the drawing). The board opens a page fitted to the window, never past 100 %. A 1,440 × 900 window holds
  1,280 × 628 of board at 100 % (its bars and margins take the rest; an open pages list takes more), so a page's
  height costs twice its width: the whiteboard's 1,500 × 750 opens at 84 %, 1,800 × 1,000 at 63 %, 1,950 × 1,250 at
  50 % (14 px words at 7 px); the tests' pages of 1,700–1,860 × 1,360–1,520 opened at 41–46 %. Aim for 1,800 ×
  1,000, wide rather than tall, and never pass 1,950 × 1,250: only a nested deployment or a compare comes near it,
  and opens as an overview the person zooms into. Past that, or past 15 components, use pages (the whiteboard's
  `reference/pages.md`): the overview first (a card per part, the main flow), then a page per part with its own title,
  legend and step list; `[@Part](#page-p2)` under the part's card on the overview. A page that is over only because
  of its notes puts the questions and assumptions on a page of their own, linked under the legend.
- **Notes under the diagram** (the usual place): a band from y0 = the diagram's lowest point (card, caption, label,
  boundary) + 64. Columns from the diagram's left edge, 48 apart, tops at y0: the legend (its title at y0, its box at
  y0 + 24), the step list, the assumptions, the questions (two columns of them past three). Wraps 360. The band is as
  tall as its tallest column: the legend 52 + 28 × rows, a text 19 × its lines, the questions 32 + 96 × their count.
- **Notes beside the diagram**, when the diagram is taller than half its width: the same blocks stacked in one column
  at x = the diagram's right + 64 (or on its left, where people and global services already stand outside it), 40
  apart; the page gets 424 wider. Work out both and keep the page nearer 2 : 1, the shape the window shows.
- **Step list**: one text, 14, `#334155`, wrap 360: a bold first line, then `**1** …` a step a line (not `1.`: a list
  breaks its alignment at `2a`).
- **Assumptions** (SKILL.md, What you do not know): one text, 14, `#64748b`, wrap 360, `**Technology assumed**` then
  one choice a line.
- **Questions** (the whiteboard's `reference/existing-board.md`, Questions left on the board): a bold heading text
  (14, `#334155`), then from 32 under it each question as a text (14, `#334155`, wrap 360) with its empty answer
  text 48 under it at the same x and wrap, `"text": ""` and a short `placeholder`; the next question 96 below the
  last. The heading, the questions and the answers share one fresh `groups` id.
- Count in the size: the notes beside or under, and the claim covers them.

## Text widths

Board text is 14 px for labels and notes and 16 px bold for card names. Widths in board units, measured on the
board (within 5 %, a little under for long words in small letters: round up and keep 8 spare):

```js
const w14 = (s) => [...s].reduce((w, c) => w +
  (/[\u2e80-\u9fff\uac00-\ud7af\u3000-\u303f\uff00-\uffef]/.test(c) ? 14 // Chinese, Japanese, Korean, full-width marks
  : /[MW]/.test(c) ? 13 : /[mw]/.test(c) ? 12                          // wide letters
  : /[\s.,:;'|!ilIj]/.test(c) ? 4                                        // narrow
  : /[A-Z0-9#$%&?@]/.test(c) ? 9                                         // other capitals, digits
  : /[frt()[\]\/\-"]/.test(c) ? 5 : 7.5), 0);                            // semi-narrow, other small letters
const w16b = (s) => [...s].reduce((w, c) => w + (w14(c) === 14 ? 16 : w14(c) * 1.32), 0); // a bold card name (includes bold spread)
```

`HTTPS` 45, `order.created` 84, `DNS 查询` 59, `Auto Scaling 组` 98; bold `订单服务` 64, `Order API` 80, `Payment Service` 136.

## How colours behave on a light and a dark board

The board follows the viewer's scheme, and the agent cannot know which one a viewer uses:

- **Drawn as written on both**: a block's fill (`color`), its `ink`, and with `"solid": true` its `stroke`; text that
  lies wholly on a filled `rect` or `rounded` block; the hex colours inside an image's `src`.
- **Moved toward the dark board's ink on a dark board** (mixed 55 % with `#EFEFEF`): every arrow (so every frame and
  lifeline), text on open board or on a section, a block's stroke without `solid`. A darker colour comes out dimmer:
  `#1e1e1e` → `#919191`, `#475569` → `#a3aab3`, `#868e96` → `#c0c3c7`, `#adb5bd` → `#d1d5d9`. A light grey that is
  faint on a light board is the brightest line on a dark one.
- **`currentColor` in a glyph** is the board's ink: near-black on a light board, near-white on a dark one, and a
  muddy grey over a light fill on a dark board.
- A section (`container`) tints its area with its `color` (about 10 % light, 4 % dark).

So:

- A free-standing filled shape (a person, a step badge) is never near-black (`#1e1e1e`, `#111827`, `#232f3e`): it
  vanishes on a dark board.
- A glyph on a card's fill takes a hex colour (the Glyph column below). A glyph on open board or a section (beside a
  boundary's or a panel's name, a removed part) keeps `currentColor` or takes a middle tone that reads on both
  (`#64748b`, a category edge); never a near-black hex.
- Something meant to look faint (a removed part, an optional path) is `#6b7280` at `"weight": 1`: thin and mid-grey
  on both boards. No colour is faint on both.
- `dark` style means dark cards (opaque fills below, bright edges, light words) on the viewer's paper. Its accent
  `#22D3EE` is too pale on a light board: write `#0E7490`, which the board lightens on a dark one.

## Marks

The whiteboard allows four marks (meanings carried by a colour, an outline or a line kind) unless the person asks for
more. Here they count as: the category colours, one mark however many (at most five categories plus `external` grey,
`styles.md`); dashed lines (asynchronous); the accent main path; the boundaries' outlines. A moving dash (`flow`), a
second flow's own colour or lettered steps take one of those places: use them only when a mark is spare, or drop one
(colour fewer categories, or draw the boundaries all solid). `mono` uses line kinds and grey levels only.

## Cards

A card is a block, its glyph and its words, grouped (e3–e5 in the worked example); arrows attach to the block.

- **Overview** (the default): 200 × 64, glyph 32 at (x + 16, y + 16), the name at (x + 60, y + 21). Where the name is
  vague (SKILL.md), the name at (x + 60, y + 10) and the short grey line at (x + 60, y + 34).
- **Detailed**: 200 × 72, glyph 32 at (x + 16, y + 20), the name at (x + 60, y + 14), the second line at
  (x + 60, y + 38); a name alone at y + 25.
- **Wraps** (w − 72): keep 12 spare under `wrap` because bold words wrap at spaces earlier than raw character sums.
  A 200-wide card (wrap 128) holds a bold name of at most 7 Chinese characters or ~12 Latin letters (`w16b` ≤ 116), and
  a second line of 8 Chinese characters or ~15 letters (`w14` ≤ 116); 240 wide (wrap 168): 10 Chinese or ~16 Latin
  (`Payment Service`, `Payment Executor`) and 11 / ~20; 160 wide (wrap 88): 5 and 6, or ~9 Latin letters. Longer:
  widen the card (`w = Math.ceil(w16b(name) / 8) * 8 + 88`) or shorten the words; a wrapped title drops directly onto
  the second line at `y + 34`.
- **Icons**: read `reference/icons/<group>.json` (`Artifact {action: "read", type_url:
  "open-artifacts://type/architecture-diagram", path: "reference/icons/aws.json"}`, only the groups you need; ids in
  `reference/icon-catalog.md`). Copy an entry's `src` into an image like e4 and change what the entry has for a tile:
  `w` and `h` 32 in a card (24 before a boundary's name, 48 for a cloud tile), the position, and `alt` rewritten in
  the diagram's language ("订单库图标"). To colour a glyph, replace every `currentColor` in its `src` with `%23` and
  the hex digits.
- **People**: no icon draws one: a person is a block, `"kind": "person"`. In a card (clean, dark, mono, sketch) it is
  the glyph: 24 × 32 at (x + 20, y + 16) on a 64 card (y + 20 on a 72), `color` and `stroke` the glyph colour,
  `"solid": true`, `"text": ""`, in the card's group; the card is a `client` card named "用户", "顾客"…. Standing alone
  (cloud): 48 × 56, its caption at (cx − 60, y + 64), 14, wrap 120, centred, grouped with it; filled in the arrows'
  colour. C4: 160 × 160, below.
- Blocks have no dashed edge: an assumed card (SKILL.md) is a `"hollow": true` block in a dashed frame 8 outside it.

| Style | Block | Name / second line | Glyph |
| --- | --- | --- | --- |
| clean | `rounded`, the category's fill and edge (`styles.md`) | `#1e293b` / `#64748b` | the card's edge colour (not the icon entry's category) |
| dark | `rounded`, the opaque fill below, the bright edge | `#e2e8f0` / `#94a3b8` | the edge colour |
| mono | `rect`, `#ffffff` endpoints, `#f3f4f6` network gear, `#e5e7eb` deeper; stroke `#111827` | `#111827` / `#4b5563` | `#111827` |
| sketch | `rounded`, the sketch fill, stroke `#1e1e1e` | `#1e1e1e` / `#495057` | `#1e1e1e` (`currentColor` turns grey on the fill on a dark board) |
| c4 | one block with three lines of its own text (C4) | | none |
| cloud | no block: a tile and its caption (Cloud) | | the tile keeps its colours |

Dark-style fills (the style's translucent fill over its `#0F172A` under-layer): client `#0c2234`, edge `#2f2022`,
compute `#0b2d31`, data `#271955`, messaging `#351f22`, ai `#311844`, security `#3f152f`, observability `#1f2f21`,
external `#162033`.

**Cloud.** A 48 tile, its name centred under it, grouped:

```json
{"type":"image","x":404,"y":792,"w":48,"h":48,"by":"agent","style":"plain","alt":"Amazon S3 图标","src":"<aws-s3 src>","groups":["g9"]}
{"type":"text","x":368,"y":848,"text":"Amazon S3","size":14,"wrap":120,"textAlign":"center","color":"#232f3e","groups":["g9"]}
```

Tile centres 184 or more apart. Two services in a row (AWS WAF + Amazon CloudFront): two tiles 56 apart, one
caption. People: a `person` block 48 × 56 in `#545b64`, captioned. Arrows `#545b64`; accent `#0972d3`.

**C4.** The block's own text, three lines, `"size": 14`, `textAlign` centre:

```json
{"type":"shape","kind":"rounded","x":600,"y":360,"w":240,"h":120,"color":"#3878c0","stroke":"#3878c0","solid":true,"ink":"#ffffff","size":14,"text":"**Order API**\n[Container: Go, gRPC]\nTakes orders, writes the order DB"}
```

Person: `"kind": "person"`, 160 × 160, `#08427b`. System `#1168bd`, component `#85bbf0` with `"ink": "#000000"`,
external `#6e6779`. About 15 Chinese characters or 30 letters a line, at most two lines of description. Relations
`#707070`, labelled `verb [technology]`, 200 between boxes.

**Sketch.** The board has no hand-drawn option for blocks or arrows (`style` belongs to images); the hand-drawn feel
comes from one `draft` drawing (an `image` with `"style": "draft"`, the whiteboard's `reference/drawing.md`), never a
person: 240 × 144 at (R − 240, 0), R the diagram's right edge, right of the heading (the subtitle's wrap stops 48
short of it). It shows the system's centrepiece: the hub, the store everything shares, the bus; in a compare, the
change itself (one box splitting into three). Arrows `#1e1e1e` at weight 2, accent `#1971c2` at weight 3.

## Boundaries

- **Frame** (no fill): four `arrow`s round the rectangle with `"head": "none"`, grouped with its name. A deployment or
  trust boundary (cloud account, VPC, cluster) is solid, `"weight": 1.5`; a logical group (region, availability zone,
  scaling group, a phase) is `"dash": true`, `"weight": 1`. In `clean` both are `#94a3b8`, the name `#475569`;
  `cloud` takes its boundary table's colours at weight 2, 1.5 for zones and scaling groups. Not a hollow `rect`: one
  with no smaller card on it blocks the arrow labels inside it, and the board moves them off their lines.
- **Panel** (tinted): a `container` with `color` the edge hex and `"text": ""`, a deployment or trust boundary that
  holds cards directly (subnet, VLAN, DMZ, the event bus). A tint inside a tint muddies: outer levels are frames.
- **Name**, inside the top-left corner: a 24 icon at (x + 16, y + 16), then the words at (x + 48, y + 19), size 14,
  `**VPC** 10.0.0.0/16`, in the name colour (the edge colour, or a darker shade of it for light edges: `#00787a` for
  `#00a4a6`). The icon is the boundary badge in the cloud style (`aws-vpc`, `aws-subnet-private`…: Boundary badges in
  `reference/icon-catalog.md`), otherwise a glyph in the edge colour, or `currentColor` where that is near-black. No
  icon: words at (x + 16, y + 19). Keep arrows that cross the top edge out of the name's span (x to x + 48 + its
  width + 16); when one must enter there, put the name at the bottom left: icon at (x + 16, y + h − 40), words at
  (x + 48, y + h − 37). C4: a dashed `#444444` frame, its name at the bottom left, `**Shop**\n[Software System]` at
  (x + 16, y + h − 56).
- **Nesting**: a child starts 56 below its parent's top and 24 inside its other sides; cards likewise. Keep 16 or more
  between a panel's edge and anything in it (the check warns at 12): a tile's centre 76 from a panel's side. Outer
  before inner, panels before what they hold. account ⊃ region ⊃ VPC ⊃ subnet, zones as columns, is the deepest that
  reads; a scaling group crosses the zones as a dashed frame.

## Arrows

Synchronous: e12 in the worked example. Asynchronous: `"dash": true`. Main path: the style's accent, `"weight": 3`.
Every other line names its weight: an arrow without one is drawn 3 wide, as heavy as the main path. Lines are
`"weight": 1.5` (`sketch` 2). Streaming: `"dash": true, "flow": true`, when a mark is spare (Marks). Network links:
`"head": "none"`, weight 1.5, trunks 3; a VPN dashed, a 20 `lock` glyph on its label's tail side, like a step number.

- **Ends** attach to a card's block, a tile, a caption (leaving from its bottom), a person block; never to a pen line,
  another arrow or a frame's line. A free end `[x, y]` only where a line ends on a boundary's edge (a link into a
  zone, a lifeline), or starts on the side of a tall card level with its target (below). A short elbow ends better on
  a block with `toSide`.
- **Ends that share a side** are spread by the board itself, centred on the side's middle, 24 apart, no nearer than
  12 to a corner; where they do not fit they squeeze closer. A 64-high side holds 2 at 24 (3 at 20), a 72-high side 3
  (4 at 16), a 200-wide side 7. The board orders them so they do not cross (those turning one way, then the straight
  ones, then those turning the other), with `bends` too. Several targets level with different parts of one tall card
  (Rails → MySQL, payment gateway, mail) get bunched in the side's middle and elbows: start each at a free point on
  the card's side level with its target, `[card right, target cy]`, `toSide` on the target, and put the arrow in the
  card's group so the start moves with it.
- **A card many lines meet** (a hub; nginx with seven in a redraw): give each line the side facing its far end, at
  most 2 a side on a 64-high card, 3 on a 72, 4 on a 200-wide top or bottom; place the far ends in the same order
  round the card as the lines leave it, so nothing crosses. Labels go where the lines are apart: on the far leg, near
  the target, never on the stubs by the card. In a layout of your own, a part more than four lines meet is split into
  the cards it is made of (an API and an inbox), or the lines to a whole group end on that group's edge
  (`reference/layouts.md`, A platform overview); a redraw keeps the original's card and spreads its lines this way.
- Bend at most twice; where a route crosses a card, plan it with `bends` (the whiteboard's own
  `reference/elements.md`).
- **Labels** are 14 px (`w14`). A label sits at the middle of a straight line, of the middle leg of an elbow with an
  odd number of legs, or of its longest leg. It stays there when that leg is at least the label + 52 long and nothing
  else is near; otherwise the board slides it along (35 %, 65 %, 20 %, 80 %) or beside the line. Anything near counts:
  words, small shapes and images (a badge), cards, other labels and legs.
- **A label hides its line only where its letters are inked**: the line shows through the empty half of a
  full-width mark, round a spaced dot or plus, and in some spaces (`?（看不清）` shows a stub of line after `?`,
  `房间 · 目录` a hump, `HA 心跳` a dot). In labels write no `（）：，、`, no `·`, no space round `:` or `+`:
  `看不清?`, `房间/目录`, `端口 443`, `回答与出处`; ASCII brackets are fine. Free texts draw all of these, and the
  board cuts the line out under a text's whole box: where a label must keep its marks, write it as a text on the line
  (as for upright stretches, below).
- **Upright stretches** show the line between a label's letters too — including multi-bend elbows whose longest leg is
  vertical. There, leave `label` out and write a text centred on the stretch's middle (mx, my) — or on its horizontal
  leg instead of the vertical one — size 14, the line's colour, `"textAlign": "center"`, `wrap` the label + 24,
  x = mx − wrap / 2, y = my − 10. That arrow takes `"heads": ["none", "arrow"]` (or `["none", "none"]`) instead of
  `head`, or it is drawn around the text.
- So: 144 between cards for a labelled horizontal arrow (labels up to 90), 192 with a step number (or the label + 112),
  and **at least 104** (never 70) between cards for a labelled upright arrow so enough line shows above and below the
  label; nothing but its own number within 16 of a label; no frame line in a label's span (a frame 24 outside its
  cards, 200 between the cards an arrow joins across it).

## Steps

- An `ellipse`, white `ink`, size 14, `**1**` (e14): 28 × 28, 36 × 28 for two characters (`2a`); a smaller one
  grows into an oval.
- **Fill**: the colour of the line it numbers. Near-black lines (`sketch` `#1e1e1e`, `mono` `#111827`) number in the
  style's second-line grey (`#495057`, `#4b5563`): a badge is a free-standing shape.
- **Place** it on the label's tail side, the end its line comes from, so it never meets the head: centre x = the
  label's middle − d × (label width / 2 + 16 + badge width / 2), d = 1 for a line running right, −1 running left;
  centre y = the label's, on the line. On an upright line, at the left of the label's text, level with it.
- A second flow takes letters (A, B, C) in its own line colour: an offline row against an online one.

## Legend

A `container` titled in the person's language ("图例"), outside every boundary, its title above its box:

- `{"type":"container","x":X,"y":Y,"w":92 + the longest row's w14 + 24,"h":28 + rows × 28,"color":"white","text":"图例"}`;
  row i centre `cy = Y + 34 + 28 × i`; the sample at x X + 24, 52 wide; its words at (X + 92, cy − 10), 14,
  `#334155`.
- Samples: a line kind is an arrow from `[X + 24, cy]` to `[X + 76, cy]` with the real lines' colour, `dash`,
  `weight` and `head`; a card colour is a 52 × 20 `rect` block in its fill and edge (`solid`) — not `rounded`, which
  turns into a pill capsule at height 20; a panel is a 52 × 20 `container` in its edge colour; a frame is a headless
  line in its colour, dash and weight.
- Only what the diagram uses; the category colours together count as one mark (Marks). `mono`: line kinds and the
  grey levels only. When arrows could be read either way, the title says which: "图例 · 箭头指向数据流动的方向".

## Layouts in board units

Cards are 200 × H (H 64 overview, 72 detailed) unless noted; x is a card's left edge, cx its centre.

1. **layered**: one panel a tier across the width, H + 80 high (56 for its name, the card, 24), 96 between panels
   for the labelled arrows down; cards at x0 + 24 + 344·i (392·i with step numbers), y = panel top + 56.
2. **pipeline**: cx = 100 + 376·i, one row; a store hangs under its stage, 168 lower; past five stages, a second
   row 400 lower starting again from the left. Phases (offline, online) as dashed frames 24 around their rows.
3. **hub**: the hub 280 × 112 centred at (cx, cy); spokes 200 × 64 centred at cx + {−480, 0, 480},
   cy + {−232, 0, 232}. Middle-row spokes join the hub's left and right, the top and bottom middles go straight,
   corner spokes leave their inner side for the hub's top or bottom (the board may take the nearer side).
4. **nested**: frames account ⊃ region ⊃ VPC, zone columns 384 wide with a 112 lane between (an arrow, its label
   and number), subnet panels 336 wide (zone x + 24) in rows public, application, data, 24 apart (56 where labels
   pass); tiles at subnet x + 76 and + 260. People and DNS, CDN, WAF outside the VPC, on the left.
5. **event**: columns 412 apart (cards 220); producers at y 200; the bus panel at y 376, 120 high, 24 past the
   columns; topic pills (`rounded` 200 × 40, messaging fill and edge, `solid`, `"ink": "#be185d"`, size 14) at bus
   y + 56; consumers at y 600, stores at y 768. Publishing ends on the pill; consuming starts at a free point on the
   bus's bottom edge; both dashed, labelled with the topic.
6. **network**: a tree down one column, rows 150 apart; side devices (standby firewall, branch) 320 to the side;
   zones as panels 472 × 152 holding two cards, off the firewall or core switch, links ending on their edge.
7. **sequence**: participants 200 × 64, 280 apart; lifelines dashed headless arrows down from each card's bottom
   middle, `#94a3b8`, 1.5; messages free-point arrows 56 apart, from 56 under the cards, replies dashed. Across an
   even number of gaps a label's middle is on a lifeline: the board slides it to 35 % of the way; number it there.
8. **compare** (`reference/layouts.md` §8 for the marks):
   - **Panels**: plain sections (`"color": "white"`, `text` the panel's title, "现在：…" / "提议：…"), 48 apart, their
     tops at y 192 (the title sits above the box). Cards 160 × 64 (wrap 88); columns 336 apart (176 between: a label
     up to 64 with its number), rows 160 apart; the skeleton starts 32 inside the panel's left, top and right and
     ends 32 above its bottom (16 below a removed frame there). A panel of c columns is 64 + 160c + 176(c − 1) wide:
     896 for three, the most for two panels (1,840 across). The same component sits at the same column and row in
     every panel; a column a panel does not use stays empty there.
   - **Removed**, where it stood: a frame the card's size, `#6b7280`, `"dash": true`, `"weight": 1`, the glyph and
     words `#6b7280` on open board. Only append "（已移除）" / " (removed)" on line 1 when `w16b` stays ≤ wrap − 12;
     otherwise keep the name alone on line 1 and put `已移除 · <原因>` on line 2 so the title never wraps onto it.
     Replaced in place: the frame goes round the parts that replace it, from (x0 − 24, y0 − 24) to (x1 + 24, y1 + 56)
     where (x0, y0)–(x1, y1) is their box, its name at (x0 − 8, y1 + 19), 14, `#6b7280`, "**Rails 单体**（已移除）". An
     arrow that crosses it keeps its label 24 clear of the frame's lines.
   - **Stage transitions** (for multi-stage architecture evolution, e.g. 2015 → 2017 → 2023): widen the gap between
     panels from 48 to 112 and draw a bold arrow between each panel's right edge and the next panel's left edge
     labelled with the trigger that forced the migration (e.g. `内存溢出`, `10s GC 停顿`), so the causal story reads at
     a glance on the canvas itself.
   - **Under each panel**, 32 below it: its step list at the panel's x and the "what changes and why" text at
     x + (P + 48) / 2, both wrap (P − 48) / 2, P the panel's width; numbers restart in each panel; the proposal's
     text ends with its cost.
   - **Once, under everything** (64 below the tallest of those texts): the legend, the assumptions and the
     questions, as the notes band, questions in two columns. Two panels of three columns and four rows, with four
     questions, come to about 1,840 × 1,250; past 1,950 × 1,250, the questions and assumptions go to a page of their
     own.

## A worked example

Three cards, clean, pipeline, overview. The claim alone first: `{"op":"set","path":"board/claim-k3x9w2ab","data":{"x":-24,
"y":-24,"w":1000,"h":500}}`; then one batch (icon `src` from `reference/icons/generic.json`, `currentColor` replaced):

```json
[
{"op":"set","path":"elements/e1","data":{"type":"text","x":0,"y":0,"text":"Checkout","size":40}},
{"op":"set","path":"elements/e2","data":{"type":"text","x":0,"y":64,"text":"How an order is placed","size":18,"color":"#475569"}},
{"op":"set","path":"elements/e3","data":{"type":"shape","kind":"rounded","x":0,"y":160,"w":200,"h":64,"color":"#eff6ff","stroke":"#3b82f6","solid":true,"text":"","groups":["g1"]}},
{"op":"set","path":"elements/e4","data":{"type":"image","x":16,"y":176,"w":32,"h":32,"by":"agent","style":"plain","alt":"Web app icon","src":"<browser, %233b82f6>","groups":["g1"]}},
{"op":"set","path":"elements/e5","data":{"type":"text","x":60,"y":181,"text":"**Web app**","wrap":128,"color":"#1e293b","groups":["g1"]}},
{"op":"set","path":"elements/e6","data":{"type":"shape","kind":"rounded","x":376,"y":160,"w":200,"h":64,"color":"#fff7ed","stroke":"#f97316","solid":true,"text":"","groups":["g2"]}},
{"op":"set","path":"elements/e7","data":{"type":"image","x":392,"y":176,"w":32,"h":32,"by":"agent","style":"plain","alt":"Order API icon","src":"<server, %23f97316>","groups":["g2"]}},
{"op":"set","path":"elements/e8","data":{"type":"text","x":436,"y":181,"text":"**Order API**","wrap":128,"color":"#1e293b","groups":["g2"]}},
{"op":"set","path":"elements/e9","data":{"type":"shape","kind":"rounded","x":752,"y":160,"w":200,"h":64,"color":"#ecfdf5","stroke":"#10b981","solid":true,"text":"","groups":["g3"]}},
{"op":"set","path":"elements/e10","data":{"type":"image","x":768,"y":176,"w":32,"h":32,"by":"agent","style":"plain","alt":"Orders DB icon","src":"<database, %2310b981>","groups":["g3"]}},
{"op":"set","path":"elements/e11","data":{"type":"text","x":812,"y":181,"text":"**Orders DB**","wrap":128,"color":"#1e293b","groups":["g3"]}},
{"op":"set","path":"elements/e12","data":{"type":"arrow","from":"e3","to":"e6","fromSide":"right","toSide":"left","color":"#475569","weight":1.5,"label":"HTTPS"}},
{"op":"set","path":"elements/e13","data":{"type":"arrow","from":"e6","to":"e9","fromSide":"right","toSide":"left","color":"#475569","weight":1.5,"label":"SQL"}},
{"op":"set","path":"elements/e14","data":{"type":"shape","kind":"ellipse","x":222,"y":178,"w":28,"h":28,"color":"#475569","ink":"#ffffff","size":14,"text":"**1**"}},
{"op":"set","path":"elements/e15","data":{"type":"shape","kind":"ellipse","x":607,"y":178,"w":28,"h":28,"color":"#475569","ink":"#ffffff","size":14,"text":"**2**"}},
{"op":"set","path":"elements/e16","data":{"type":"container","x":0,"y":312,"w":164,"h":140,"color":"white","text":"Legend"}},
{"op":"set","path":"elements/e17","data":{"type":"arrow","from":[24,346],"to":[76,346],"color":"#475569","weight":1.5}},
{"op":"set","path":"elements/e18","data":{"type":"text","x":92,"y":336,"text":"Call","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e19","data":{"type":"shape","kind":"rect","x":24,"y":364,"w":52,"h":20,"color":"#eff6ff","stroke":"#3b82f6","solid":true,"text":""}},
{"op":"set","path":"elements/e20","data":{"type":"text","x":92,"y":364,"text":"Client","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e21","data":{"type":"shape","kind":"rect","x":24,"y":392,"w":52,"h":20,"color":"#fff7ed","stroke":"#f97316","solid":true,"text":""}},
{"op":"set","path":"elements/e22","data":{"type":"text","x":92,"y":392,"text":"Service","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e23","data":{"type":"shape","kind":"rect","x":24,"y":420,"w":52,"h":20,"color":"#ecfdf5","stroke":"#10b981","solid":true,"text":""}},
{"op":"set","path":"elements/e24","data":{"type":"text","x":92,"y":420,"text":"Data","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e25","data":{"type":"text","x":212,"y":288,"text":"**How an order is placed**\n**1** The browser sends the order\n**2** The API stores it","size":14,"wrap":360,"color":"#334155"}},
{"op":"update","path":"board/meta","data":{"title":"Checkout","order":["e1","e2","e3","e4","e5","e6","e7","e8","e9","e10","e11","e12","e13","e14","e15","e16","e17","e18","e19","e20","e21","e22","e23","e24","e25"]}},
{"op":"set","path":"board/claim-k3x9w2ab","data":{},"if_match":"*"}
]
```

Cards 376 apart leave 176, enough for `HTTPS` (45) + 112. The line runs from 206 to 370 (ends sit 6 off a block), so
its middle is 288 and badge 1's centre is 288 − 22.5 − 16 − 14 ≈ 236; `SQL` (27) at 664 puts badge 2's at 621. The
cards end at y 224, so the notes start at 288: the legend's title there and its box at 312, 92 + 48 (`Service`) + 24
= 164 wide and 28 + 4 × 28 = 140 high; the step list 48 to its right. The page is 952 × 452: page + 200 × + 300
is 1,152 × 752, under the snapshot's default 1,440 × 900, so it needs no `args`.
