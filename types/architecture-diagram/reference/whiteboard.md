# Whiteboard

Drawing the diagram on a whiteboard, the default base. The whiteboard's own instructions (in the create result) own
the writing rules and the element format; this file adds the diagram's parts in board units (1 unit = 1 px at
100 %), every number measured on the board.

## Writing it

1. **Claim first**, in a write of its own: `board/claim-<key>` set to the `{x, y, w, h}` the diagram will fill.
2. Work out every position from the recipes and a layout below, then write back to front, at most 500 writes a
   batch: `ArtifactData {action: "batch", url, writes: [{op: "set", path: "elements/e1", data: {…}}, …]}`.
   Order: title, outer boundaries, inner boundaries, cards, arrows, step badges, legend, step list; each new element
   lies on top of the earlier ones, so `order` needs no update. The last write sets the claim to `{}`.
3. Ids `e1`, `e2`… above the board's highest; a card's parts share a group (`"groups": ["g4"]`). Off the first
   page, `page` is the first field of every element and of the claim.
4. **Checking.** The whiteboard wants no screenshot or read-back unless the person asks, so the arithmetic is the
   check. Run the check once (`Artifact {action: "call", url, name: "check"}`), fix what it reports, and go
   through SKILL.md's Checking list against your numbers.

## Size and pages

- Heading at (0, 0): the title at size 40, no colour (the board's ink); the subtitle at (0, 64), 18, `#475569`, wrap
  1100. The diagram starts at y 160.
- A page reads well up to 1,500 × 900, a nested deployment up to 1,950 × 1,300. Past that, or past 15 components,
  use pages (the whiteboard's `reference/pages.md`): the overview first (a card per part, the main flow), then a page
  per part with its own title, legend and step list; `[@Part](#page-p2)` under the part's card on the overview.

## How colours behave on a light and a dark board

The board follows the viewer's scheme: a block's fill (`color`), `ink` and, with `"solid": true`, its `stroke` are
drawn as written on both; text in a hex colour is lightened on a dark board unless it lies wholly on a filled `rect`
or `rounded` block; arrows always follow the scheme; a section (`container`) tints its area with its `color`
(about 10 % light, 4 % dark). So cards and their words look the same on both boards, and:

- Never fill a free-standing shape (a person, a step badge) near-black like `#232F3E`: it vanishes on a dark board.
  Use the arrows' colour.
- `dark` style means dark cards (opaque fills below, bright edges, light words) on the viewer's paper. Its accent
  `#22D3EE` is too pale on a light board: write `#0E7490`, which the board lightens on a dark one.

## Cards

A card is a block, its glyph and its words, grouped (e3–e6 in the worked example); arrows attach to the block.

- `detailed`: h 72, glyph 32 at (x + 16, y + 20), name at (x + 60, y + 14), the second line at (x + 60, y + 38).
  `overview`: h 64, no second line, name at (x + 60, y + 21), glyph at y + 16.
- A 200-wide card (wrap 128) holds a bold name of about 8 Chinese characters or 16 letters, and a second line of 9
  Chinese characters or 17 letters. Longer: w 240 (wrap 168) or shorter words; a wrapped line spills under the card.
- Icons: read `reference/icons/<group>.json` (`Artifact {action: "read", type_url:
  "open-artifacts://type/architecture-diagram", path: "reference/icons/aws.json"}`, only the groups you need; ids in
  `elements.md`) and copy the entry's `src` and `alt` into an image like e4.
  To colour a glyph, replace every `currentColor` in its `src` with `%23` and the hex digits. No icon draws a person:
  a person is a block, `"kind": "person"`.
- Blocks have no dashed edge: an assumed card (SKILL.md) is a `"hollow": true` block in a dashed frame 8 outside it.

| Style | Block | Name / second line | Glyph |
| --- | --- | --- | --- |
| clean | `rounded`, the category's fill and edge (`styles.md`) | `#1e293b` / `#64748b` | the edge colour |
| dark | `rounded`, the opaque fill below, the bright edge | `#e2e8f0` / `#94a3b8` | the edge colour |
| mono | `rect`, `#ffffff` endpoints, `#f3f4f6` network gear, `#e5e7eb` deeper; stroke `#111827` | `#111827` / `#4b5563` | `#111827` |
| sketch | `rounded`, the sketch fill, stroke `#1e1e1e` | `#1e1e1e` / `#495057` | `currentColor` kept: the ink that reads on the fill |
| c4 | one block with three lines of its own text (C4) | | none |
| cloud | no block: a tile and its caption (Cloud) | | the tile keeps its colours |

Dark-style fills (the style's translucent fill over its `#0F172A` under-layer): client `#0c2234`, edge `#2f2022`,
compute `#0b2d31`, data `#271955`, messaging `#351f22`, ai `#311844`, security `#3f152f`, observability `#1f2f21`,
external `#162033`.

**Cloud.** A 48 tile, its name centred under it, grouped:

```json
{"type":"image","x":404,"y":792,"w":48,"h":48,"by":"agent","style":"plain","alt":"Amazon S3 icon","src":"<aws-s3 src>","groups":["g9"]}
{"type":"text","x":368,"y":848,"text":"Amazon S3","size":14,"wrap":120,"textAlign":"center","color":"#232f3e","groups":["g9"]}
```

Tile centres 184 or more apart. Two services in a row (AWS WAF + Amazon CloudFront): two tiles 56 apart, one
caption. People: a `person` block 48 × 56 in the arrows' colour, captioned. Arrows `#545b64`; accent `#0972d3`.

**C4.** The block's own text, three lines, `"size": 14`, `textAlign` centre:

```json
{"type":"shape","kind":"rounded","x":600,"y":360,"w":240,"h":120,"color":"#3878c0","stroke":"#3878c0","solid":true,"ink":"#ffffff","size":14,"text":"**Order API**\n[Container: Go, gRPC]\nTakes orders, writes the order DB"}
```

Person: `"kind": "person"`, 160 × 160, `#08427b`. System `#1168bd`, component `#85bbf0` with `"ink": "#000000"`,
external `#6e6779`. About 15 Chinese characters or 30 letters a line, at most two lines of description. Relations
`#707070`, labelled `verb [technology]`, 200 between boxes.

**Sketch.** Blocks keep clean edges; the hand-drawn feel comes from a `draft` drawing beside the diagram (an `image`
with `"style": "draft"`, the whiteboard's `reference/drawing.md`), about 240 × 160, of the system's centrepiece,
never a person. Arrows `#1e1e1e`, accent `#1971c2` at weight 3.

## Boundaries

- **Frame** (no fill): four `arrow`s around the rectangle with `"head": "none"`, grouped with its name; weight 2, 1.5
  for inner ones. Solid for a deployment or trust boundary (cloud account, VPC, cluster), `"dash": true` for a logical
  group (region, availability zone, scaling group, a phase). Not a hollow `rect`: one with no smaller card on it
  blocks the arrow labels inside it, and the board moves them off their lines.
- **Panel** (tinted): a `container` with `color` the edge hex and `"text": ""`, a deployment or trust boundary that
  holds cards directly (subnet, VLAN, DMZ, the event bus). A tint inside a tint muddies: outer levels are frames.
- **Name**, inside the top-left corner: a 24 icon at (x + 16, y + 16), then the words at (x + 48, y + 19), size 14,
  `**VPC** 10.0.0.0/16`, in the edge colour or a darker shade of it for light edges (`#00787a` for `#00a4a6`). The
  icon is the boundary badge in the cloud style (`aws-vpc`, `aws-subnet-private`…: Boundary badges in
  `elements.md`), otherwise a glyph in the edge colour. No icon: words at (x + 16, y + 19). C4: a dashed `#444444`
  frame, its name at the bottom left, `**Shop**\n[Software System]` at (x + 16, y + h − 56).
- **Nesting**: a child starts 56 below its parent's top and 24 inside its other sides; cards likewise. Keep 16 or more
  between a panel's edge and anything in it (the check warns at 12): a tile's centre 76 from a panel's side. Outer
  before inner, panels before what they hold. account ⊃ region ⊃ VPC ⊃ subnet, zones as columns, is the deepest that
  reads; a scaling group crosses the zones as a dashed frame.

## Arrows

Synchronous: e15 in the worked example. Asynchronous: `"dash": true`. Streaming: `"dash": true, "flow": true`.
Main path: the style's accent, `"weight": 3`. Network links: `"head": "none"`, weight 1.5, trunks 3; a VPN dashed,
a 20 `lock` glyph before its label.

- **Ends** attach to a card's block, a tile, a caption (leaving from its bottom), a person block; never to a pen line,
  another arrow or a frame's line. A free end `[x, y]` only where a line ends on a boundary's edge (a link into a
  zone, a lifeline): it does not move with anything. A short elbow ends better on a block with `toSide`.
- Ends leave from the middle of a side; several on one side are spread along it. Bend at most twice; where a route
  crosses a card, plan it with `bends` (the whiteboard's `reference/elements.md`).
- **Labels** are 14 px: a Chinese character is 14 wide, a capital or digit 9, a small letter 7.5, a space, dot or
  narrow letter 4 (`HTTPS` 45, `order.created` 87, `DNS 查询` 61). A label sits at the middle of a straight line, of
  the middle leg of an elbow with an odd number of legs, or of its longest leg. It stays there when that leg is at
  least the label + 52 long and nothing else is near; otherwise the board slides it along (35 %, 65 %, 20 %, 80 %)
  or beside the line. Anything near counts: words, small shapes and images (a badge), cards, other labels and legs.
- **Upright stretches** show the line between a label's letters. There, leave `label` out and write a text centred
  on the stretch's middle (mx, my): size 14, the line's colour, `"textAlign": "center"`, `wrap` the label + 24,
  x = mx − wrap / 2, y = my − 10; the board cuts a line where it crosses a text. That arrow takes `"heads": ["none",
  "arrow"]` (or `["none", "none"]`) instead of `head`, or it is drawn around the text.
- So: 144 between cards for a labelled arrow (labels up to 90), 192 with a step number (or the label + 112), 70 for
  an upright one; nothing but its own number within 16 of a label; no frame line in a label's span (a frame 24
  outside its cards, 200 between the cards an arrow joins across it).

## Steps

- An `ellipse`, white `ink`, size 14, `**1**` (e17): 28 × 28, 36 × 28 for two characters (`2a`); a smaller one
  grows into an oval. Fill: its line's colour.
- Just before its label: centre x = the label's middle − label width / 2 − 16 − badge width / 2, centre y = the
  label's: on a level line, on the line; on an upright one, left of the line.
- A second flow takes letters (A, B, C) in its own line colour: an offline row against an online one.
- The step list: one text, 14, `#334155`, wrap 280–560, outside every boundary: a bold first line, then
  `**1** …` a step (not `1.`: a list breaks its alignment at `2a`).

## Legend

A `container` titled in the person's language, outside every boundary, with a row every 28:

- `{"type":"container","x":X,"y":Y,"w":280,"h":24 + rows × 28 + 4,"color":"white","text":"图例"}`;
  row i centre `cy = Y + 34 + 28 × i`; the sample at x X + 24, 52 wide; its words at (X + 92, cy − 10), 14,
  `#334155`.
- Samples: a line kind is an arrow from `[X + 24, cy]` to `[X + 76, cy]` with the real lines' colour, `dash`,
  `weight` and `head`; a card colour is a 52 × 20 block in its fill and edge (`solid`); a panel is a 52 × 20
  `container` in its edge colour; a frame is a headless line in its colour and dash.
- Only what the diagram uses. `mono`: line kinds and the grey levels only.

## Layouts in board units

Cards 200 × 72 unless noted; x is a card's left edge, cx its centre.

1. **layered**: one panel a tier across the width, 152 high (56 for its name, the card, 24), 96 between panels for
   the labelled arrows down; cards at x0 + 24 + 344·i (392·i with step numbers), y = panel top + 56.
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
8. **compare**: equal plain sections side by side, 48 apart, titled by their `text`, the same skeleton in each;
   additions in the accent, removals hollow in a dashed frame, a one-line verdict under each.

## A worked example

Three cards, clean, pipeline. The claim alone first: `{"op":"set","path":"board/claim-k3x9w2ab","data":{"x":-24,
"y":-24,"w":1000,"h":480}}`; then one batch (icon `src` from `reference/icons/generic.json`, `currentColor` replaced):

```json
[
{"op":"set","path":"elements/e1","data":{"type":"text","x":0,"y":0,"text":"Checkout","size":40}},
{"op":"set","path":"elements/e2","data":{"type":"text","x":0,"y":64,"text":"How an order is placed","size":18,"color":"#475569"}},
{"op":"set","path":"elements/e3","data":{"type":"shape","kind":"rounded","x":0,"y":160,"w":200,"h":72,"color":"#eff6ff","stroke":"#3b82f6","solid":true,"text":"","groups":["g1"]}},
{"op":"set","path":"elements/e4","data":{"type":"image","x":16,"y":180,"w":32,"h":32,"by":"agent","style":"plain","alt":"Web app icon","src":"<browser, %233b82f6>","groups":["g1"]}},
{"op":"set","path":"elements/e5","data":{"type":"text","x":60,"y":174,"text":"**Web app**","wrap":128,"color":"#1e293b","groups":["g1"]}},
{"op":"set","path":"elements/e6","data":{"type":"text","x":60,"y":198,"text":"React","size":14,"wrap":128,"color":"#64748b","groups":["g1"]}},
{"op":"set","path":"elements/e7","data":{"type":"shape","kind":"rounded","x":376,"y":160,"w":200,"h":72,"color":"#fff7ed","stroke":"#f97316","solid":true,"text":"","groups":["g2"]}},
{"op":"set","path":"elements/e8","data":{"type":"image","x":392,"y":180,"w":32,"h":32,"by":"agent","style":"plain","alt":"Order API icon","src":"<server, %23f97316>","groups":["g2"]}},
{"op":"set","path":"elements/e9","data":{"type":"text","x":436,"y":174,"text":"**Order API**","wrap":128,"color":"#1e293b","groups":["g2"]}},
{"op":"set","path":"elements/e10","data":{"type":"text","x":436,"y":198,"text":"Go · gRPC","size":14,"wrap":128,"color":"#64748b","groups":["g2"]}},
{"op":"set","path":"elements/e11","data":{"type":"shape","kind":"rounded","x":752,"y":160,"w":200,"h":72,"color":"#ecfdf5","stroke":"#10b981","solid":true,"text":"","groups":["g3"]}},
{"op":"set","path":"elements/e12","data":{"type":"image","x":768,"y":180,"w":32,"h":32,"by":"agent","style":"plain","alt":"Orders DB icon","src":"<database, %2310b981>","groups":["g3"]}},
{"op":"set","path":"elements/e13","data":{"type":"text","x":812,"y":174,"text":"**Orders DB**","wrap":128,"color":"#1e293b","groups":["g3"]}},
{"op":"set","path":"elements/e14","data":{"type":"text","x":812,"y":198,"text":"PostgreSQL","size":14,"wrap":128,"color":"#64748b","groups":["g3"]}},
{"op":"set","path":"elements/e15","data":{"type":"arrow","from":"e3","to":"e7","fromSide":"right","toSide":"left","color":"#475569","label":"HTTPS"}},
{"op":"set","path":"elements/e16","data":{"type":"arrow","from":"e7","to":"e11","fromSide":"right","toSide":"left","color":"#475569","label":"SQL"}},
{"op":"set","path":"elements/e17","data":{"type":"shape","kind":"ellipse","x":222,"y":182,"w":28,"h":28,"color":"#475569","ink":"#ffffff","size":14,"text":"**1**"}},
{"op":"set","path":"elements/e18","data":{"type":"shape","kind":"ellipse","x":607,"y":182,"w":28,"h":28,"color":"#475569","ink":"#ffffff","size":14,"text":"**2**"}},
{"op":"set","path":"elements/e19","data":{"type":"container","x":0,"y":300,"w":240,"h":140,"color":"white","text":"Legend"}},
{"op":"set","path":"elements/e20","data":{"type":"arrow","from":[24,334],"to":[76,334],"color":"#475569"}},
{"op":"set","path":"elements/e21","data":{"type":"text","x":92,"y":324,"text":"Call","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e22","data":{"type":"shape","kind":"rounded","x":24,"y":352,"w":52,"h":20,"color":"#eff6ff","stroke":"#3b82f6","solid":true,"text":""}},
{"op":"set","path":"elements/e23","data":{"type":"text","x":92,"y":352,"text":"Client","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e24","data":{"type":"shape","kind":"rounded","x":24,"y":380,"w":52,"h":20,"color":"#fff7ed","stroke":"#f97316","solid":true,"text":""}},
{"op":"set","path":"elements/e25","data":{"type":"text","x":92,"y":380,"text":"Service","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e26","data":{"type":"shape","kind":"rounded","x":24,"y":408,"w":52,"h":20,"color":"#ecfdf5","stroke":"#10b981","solid":true,"text":""}},
{"op":"set","path":"elements/e27","data":{"type":"text","x":92,"y":408,"text":"Data","size":14,"color":"#334155"}},
{"op":"set","path":"elements/e28","data":{"type":"text","x":376,"y":300,"text":"**1** The browser sends the order\n**2** The API stores it","size":14,"wrap":400,"color":"#334155"}},
{"op":"set","path":"board/claim-k3x9w2ab","data":{}}
]
```

Cards 376 apart leave 176, enough for `HTTPS` (45) + 112. Its middle is 288, so badge 1's centre is
288 − 22.5 − 16 − 14 ≈ 236; `SQL` (27) at 664 puts badge 2's at 621. The legend is 24 + 4 × 28 + 4 = 140 high.
