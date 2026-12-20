# The page: an interactive explainer

One page explains one system: a title and the question it answers, the diagram, a step player, the legend, then the
steps in words and a few cards on the decisions. Readers hover a component to trace its connections, step through the
flow (buttons, or ← →; Esc shows all) and switch between the six styles; the page remembers their style.

## The starter comes first

The page type's own instructions still hold: where the files go, nothing fetched from another site, checking with
`snapshot`. Its `reference/design.md` and `reference/diagrams.md` (the page type's, not this template's) are written for
pages designed and drawn by hand, and on three points this starter's `arch.css` and `arch.js` decide instead:

- **Drawing.** The diagram is the markup below, laid out and routed by `arch.js`. Don't draw it as hand-written SVG,
  Mermaid or a canvas.
- **Colour tokens.** The colours are the six styles' tokens in `arch.css`. Don't define a palette of your own, and
  don't restyle a style. The `dark` style is a near-black blueprint with bright accents on purpose: it is one of the
  styles, not the look `design.md` warns about.
- **Light and dark.** The reader picks a style with the switch, and you pick the default (below). The page does not
  follow `prefers-color-scheme`: add no dark-theme block.

On everything else those two guides still apply.

## Files

| File | What it is |
| --- | --- |
| `index.html` | **Yours.** The text, the diagram's markup, the steps and the cards. The only file you edit. |
| `arch.js` | Lays the diagram out on a grid, routes the arrows, places labels, numbers steps, builds the legend and the player, inlines the icons, re-lays out on resize. Do not edit. |
| `arch.css` | The six styles (tokens from `reference/styles.md`) and the page around the diagram. Do not edit. |
| `icons.svg` | Every icon in `reference/icon-catalog.md`. Do not edit. |

A small `<style>` in `index.html` is fine for page-specific touches. Never load anything from another site (web
fonts, CDNs, images by URL): the page may only reach its own files.

When you write `index.html`, replace the starter's example, and:

- Set `<title>` to the artifact's name: the title in quotes in the first request, the one the artifact was made with.
  The starter's "Untitled architecture" is only a placeholder. Rewrite the `<meta name="description">` for your system
  too.
- Keep the comment at the top of the figure (it starts "THE DIAGRAM"). It is the markup's contract, for you and for
  whoever edits the page next; rewriting the file is no reason to drop it.

You never write coordinates: you place cards on grid cells, and `arch.js` sizes the columns, widens a gap when a
label needs room, and routes every arrow through the gaps.

## The markup

### The diagram

```html
<figure class="arch-figure" id="figure">
  <div class="arch" id="arch" data-cols="5" data-rows="4" aria-label="One or two sentences: what talks to what.">
    …groups, lanes, nodes, links…
  </div>
  <div data-arch-player="arch"></div>
  <div data-arch-legend="arch"></div>
</figure>
```

| Attribute | Values |
| --- | --- |
| `id` | Required; the player, legend and step list name it. |
| `data-cols`, `data-rows` | The grid's size, from 1. Most diagrams fit in 3–6 columns and 2–5 rows. |
| `data-flow` | `down` (default) or `right`: which way an arrow between diagonal cells leaves first. |
| `data-layout` | `sequence` for a sequence diagram (below); omit otherwise. |
| `data-gap` | `"x,y"`: the gaps between cards in px instead of the style's, e.g. `"96,72"`. Rarely needed. |
| `data-card` | A card width in px for this diagram, instead of the style's. |
| `aria-label` | What the diagram shows, in words, for screen readers. |

Several diagrams on a page each need their own `id`, player, legend and step list.

### Nodes (cards)

```html
<div class="node" id="api" data-at="3,1" data-cat="edge" data-icon="api-gateway">
  <b>Support API</b><small>auth · limits</small>
  <p>What it does, one sentence: shown when the reader hovers it.</p>
</div>
```

| Attribute or child | Values |
| --- | --- |
| `id` | Required, unique on the page; links name it. |
| `data-at` | `"col,row"`, from `1,1` at the top left. One card a cell. |
| `data-span` | `"cols,rows"` to fill several cells, e.g. `"4"` or `"4,1"` for a bus or wide gateway across columns. Reserve `data-span` for genuinely spanning bars (event bus, wide API gateway), not single services: in the `cloud` style, spanned cards render as bars instead of borderless tiles. |
| `data-cat` | `client` `edge` `compute` `data` `messaging` `ai` `security` `observability` `external`: its colour and legend entry. |
| `data-icon` | An icon id from `reference/icon-catalog.md` (generic, `network-*`, `aws-*`, `gcp-*`, `azure-*`, `k8s-*`). Omit for no icon. |
| `data-c4` | In the `c4` style, the type line: `Person`, `Software System`, `Container: Go`, `Component`, `External System: …`, or in Chinese `人` (or `用户`), `软件系统` (or `系统`), `容器：Go`, `组件`, `外部系统：…` (or `外部`). Its first word sets the C4 role and colour, with or without a colon after it. Without it the role comes from `data-cat` and the icon, and the `<small>` becomes the technology. |
| `data-count` | `3` shows a ×3 badge for identical copies. |
| `data-step` | Optional step key (e.g. `6`) on a `.node` or an inner `<span class="chip" data-step="6">` for an in-component step (such as a wallet check or in-memory order-book match). Draws a step badge on the card or chip and participates in the step player just like a link step. |
| `data-change` | `added`, `changed` or `removed`, for `compare` (below). Once a diagram uses it, a card's colour says what happened to it, not its category (its icon still says that): kept cards take the style's plain grey, `added` is green, `changed` amber (say what changed on its `<small>` line), and `removed` has no fill, a grey dashed edge, faded words and "(removed)" / "（已移除）" after its name. `mono` has no green: added takes its blue, changed a heavier black edge. The legend lists the changes used instead of the categories. |
| `data-assumed` | A part you inferred rather than were told: dashed, with "?" after the name. In a diagram with `data-change` it only takes the "?" and keeps its change's edge, since a dashed edge there means removed. |
| `<b>` | The name, required. Two or three words. |
| `<small>` | Optional second line: the technology or a qualifier. Keep it under ~16 characters. The `c4` style reads it as the technology (`[Container: Redis]`); when it says what the part does instead (`owns orders`, `编排这一轮`), give the card a `data-c4` so the C4 view does not call that a technology. |
| `<span class="chip">` | Optional chips after the name, e.g. a bus's topics. |
| `<p>` | Optional description, hidden in the card, shown on hover and read by screen readers. |

### Groups (boundaries)

```html
<div class="group" data-area="2,2 4,4" data-kind="vpc" data-label="VPC 10.0.0.0/16" data-icon="aws-vpc"></div>
```

| Attribute | Values |
| --- | --- |
| `id` | Optional, unique on the page: give a group an `id` when a link should start or end on the whole group's boundary edge (e.g. an API gateway routing to a domain group, or a monitor watching a cluster). |
| `data-area` | `"c1,r1 c2,r2"`: the cells it encloses, corners included. |
| `data-kind` | Shaded box: `boundary` (default), `cloud`, `account`, `vpc`, `subnet-public`, `subnet-private`, `cluster`, `zone`, `dmz`, `panel` (bold title, for `compare`). Dashed outline: `group`, `region`, `az`, `asg`, `onprem`, `namespace`, `system`, `security-group`. The `cloud` and `dark` styles colour the AWS kinds as AWS does. |
| `data-label` | Its name, drawn in its top-left corner (bottom-left in `c4`) where no line runs. |
| `data-icon` | Optional icon before the name. In the `cloud` style use the boundary's badge (`aws-region`, `aws-vpc`, `aws-subnet-public`, `aws-subnet-private`, `gcp-project`, `azure-vnet`, `k8s-cluster` …: the "Boundary badges" table in `icon-catalog.md`). |
| `data-c4` | In `c4`, a type after the name, e.g. `Software System`. |
| `data-change` | Only `removed`, in a `compare`: a removed part replaced in place, drawn as a grey dashed frame round the parts that replace it, its name and "(removed)" at the bottom left. |

Groups nest by containment: a group whose area lies inside another's is drawn inside it, and the gaps grow to fit
each level's padding and name. Groups may share an edge (two panels side by side) but must not partly overlap.

### Lanes

```html
<div class="lane" data-row="1" data-label="Clients"></div>   <!-- a band across a row, its name in a rail on the left -->
<div class="lane" data-col="2" data-label="Ingest"></div>    <!-- a column, its name on top -->
```

Use lanes for the tiers of `layered` (rows) and the stages of `pipeline` (columns). Don't mix row and column lanes.

### Links (arrows)

```html
<div class="link" data-from="api" data-to="agent" data-label="run" data-step="3" data-main></div>
```

| Attribute | Values |
| --- | --- |
| `data-from`, `data-to` | Node ids, or a `.group` id when the arrow starts or ends on a whole group's boundary edge; the arrowhead is at `data-to`. |
| `data-label` | Optional; what moves or the protocol, 1–2 words (`HTTPS`, `order.created`, `top 20`). Long labels widen gaps and shrink the whole drawing. |
| `data-kind` | `sync` (default, solid: a call that waits), `async` (dashed: an event, batch or background path), `stream` (dotted, moving: a real-time stream). When a diagram has three distinct flows (such as critical path, real-time market data and reporting), map them to `data-main`, `data-kind="stream"` and `data-kind="async"` and rename them with `data-names` on the legend. |
| `data-step` | A key in the step player, e.g. `1`, `2`, `4a`, `A`. Several links may share a key; it is drawn as a badge on the label. |
| `data-main` | Draws the main path in the accent colour. Mark the 4–8 hops a reader should follow. |
| `data-both` | An arrowhead at both ends: one line for a two-way link with one label. A request and its reply are two links (below). |
| `data-thick` | A thick line: uplinks, trunks, the backbone. |
| `data-exit`, `data-enter` | `top` `right` `bottom` `left`: force the side the arrow leaves its source or enters its target. |
| `data-assumed` | A link you inferred rather than were told, e.g. `<div class="link" data-from="gw" data-to="auth" data-label="verify" data-assumed></div>`: drawn fainter, its label dashed with "?" after it, and an "Inferred link" line in the legend (only when one is used). Like `data-assumed` on a card. |
| `data-phase` | `sequence` only: starts a shaded phase band with this name at this message. |

A reply or a return flow (the answer to a request, SSE streamed back, an acknowledgement) is a second link from the
target back to the source, with its own label and step:

```html
<div class="link" data-from="web" data-to="gw" data-label="HTTPS" data-step="1"></div>
<div class="link" data-from="gw" data-to="web" data-label="SSE" data-kind="stream" data-step="9"></div>
```

The two are drawn side by side, and each label sits on its own line's outer side (left and right of a vertical pair,
above and below a horizontal one), so neither covers the other. No `data-exit` / `data-enter` or wider gap is needed
for that.

### Steps, player, legend and style switch

```html
<div class="arch-styles" data-arch-styles></div>          <!-- in the header; data-styles="clean dark" to offer fewer -->
<div data-arch-player="arch"></div>                       <!-- Prev, Play, Next and a line that explains what is lit -->
<div data-arch-legend="arch" data-names='{"compute":"Services"}'></div>
<ol class="steps" data-for="arch">
  <li data-step="1"><b>The widget sends the question</b> to the support API.</li>
</ol>
```

- The step list gives the order: every `data-step` on a link needs an `<li>` with the same key, and the player
  follows the list from top to bottom (two lists for one diagram are read in page order, e.g. the online steps
  `1`–`8`, then an offline row `A`–`D`). Without a list, steps run in the order of their keys.
- Start each item with the action in `<b>`, then one clause of why or what. Hovering an item lights its links;
  clicking it (or Enter) shows that step, and scrolls the diagram into view when it is off screen. The line under the
  player shows the item's text while it plays, and a hovered card's connections in step order.
- The legend lists only what the diagram uses. `data-names` renames entries; keys are a category, `sync`, `async`,
  `stream`, `main`, `both`, `assumed`, `added`, `changed`, `removed` or a C4 role. Without a `data-arch-legend` or `data-arch-player` box, both are
  added after the diagram.

### The page around it

The starter's order is the one to keep: `header.top` (`h1`, `p.lede` with the question the page answers, an
`.example` pill only while the system is an example, the style switch), the figure, then `.below` with two columns:
the step list(s) under an `h2` on the left, `.cards` on the right, then `footer.foot`.

```html
<div class="cards">
  <article class="card"><h3>Guardrails stand in front of the model</h3>
    <p>What was decided, in one or two sentences.</p>
    <p class="why">Why: the trade-off, the number or the incident behind it.</p></article>
</div>
```

Write 3–5 cards on decisions and trade-offs, not one per component.

`<html lang>` sets the language of the built-in words (style names, player, legend): `en`, or `zh-CN` for Chinese.

## Choosing the default style

Set it on the root: `<html lang="en" data-style="dark">`. The reader can switch; their choice is kept for this page
until you change the default. Pick by audience, as `reference/styles.md` says: `clean` for most docs and reviews, `dark`
for an engineering blog or a launch, `cloud` when the reader thinks in AWS/GCP/Azure services and boundaries, `c4` for
a formal architecture review, `sketch` for an early proposal, `mono` for print. `cloud` draws each card as its
icon tile with the name under it, so it suits diagrams whose cards have provider icons.

## Layouts on the grid

Each skeleton follows `reference/layouts.md`; only the cells and attributes are shown.

**layered**: one row per tier, row lanes; arrows go down.
```html
<div class="arch" id="arch" data-cols="5" data-rows="4">
  <div class="lane" data-row="1" data-label="Clients"></div> … rows 2–4: Edge, Services, Data
  <div class="group" data-area="1,3 5,4" data-label="Private network"></div>
  cards on cells 2,1 4,1 | 3,2 | 2,3 4,3 | 1,4 2,4 4,4
```

**pipeline**: `data-flow="right"`, one column lane per stage, up to three cards stacked; side services in row 2.
```html
<div class="arch" id="arch" data-cols="5" data-rows="2" data-flow="right">
  <div class="lane" data-col="1" data-label="Sources"></div> … columns 2–5
  stages on row 1; a second source or a scheduler on row 2 under the stage it feeds
```

**hub**: a 3 × 3 grid, the hub on `2,2`, spokes on the eight cells around it; callers above or left.

**nested**: outside services in column 1; the cloud fills the rest; AZs are columns, subnets are rows across them.
```html
<div class="arch" id="arch" data-cols="4" data-rows="4">
  <div class="group" data-area="1,2 4,4" data-kind="cloud" data-label="AWS Cloud"></div>
  <div class="group" data-area="2,2 4,4" data-kind="region" data-label="eu-west-1"></div>
  <div class="group" data-area="2,2 3,4" data-kind="vpc" data-label="VPC 10.0.0.0/16"></div>
  <div class="group" data-area="2,2 2,4" data-kind="az" data-label="AZ a"></div>   + 3,2 3,4 "AZ b"
  <div class="group" data-area="2,2 2,2" data-kind="subnet-public" data-label="Public"></div>   + 3,2 3,2
  <div class="group" data-area="2,3 2,4" data-kind="subnet-private" data-label="Private"></div> + 3,3 3,4
  users 1,1; DNS and CDN 1,2 1,3; load balancer 2,2; app 2,3 3,3; primary 2,4, standby 3,4; S3 4,3
```
At most four levels; a fifth (an outer `account`) costs much space.

**event**: producers on row 1, the bus spanning row 2, consumers on row 3, their stores on row 4.
```html
<div class="node" id="bus" data-at="1,2" data-span="4" data-cat="messaging" data-icon="event-bus">
  <b>Kafka</b> <span class="chip">order.created</span><span class="chip">payment.done</span></div>
links into and out of the bus: data-kind="async" data-label="order.created"
```

**network**: a tree down the middle column (internet, router, firewall, core), access switches and endpoints below,
a `dmz` group beside the firewall, `zone` groups for VLANs, `data-thick` on uplinks and trunks.
```html
<div class="arch" id="arch" data-cols="5" data-rows="6">
  <div class="group" data-area="4,3 5,3" data-kind="dmz" data-label="DMZ · 192.168.10.0/24"></div>
  <div class="group" data-area="1,5 2,6" data-kind="zone" data-label="Staff VLAN 20"></div>
  internet 3,1 · router 3,2 · firewall 3,3 · web 4,3 · core 3,4 · switches 2,5 4,5 · endpoints row 6
```

**sequence**: `data-layout="sequence"`; participants are nodes on row 1 in the order they first act (`data-at="n,1"`);
every link is a message, top to bottom in source order; a link from a node to itself is a self-call; replies are
`data-kind="async"`; `data-phase` starts a phase band. At most 6 participants and 14 messages.
```html
<div class="arch" id="arch" data-layout="sequence">
  nodes at 1,1 2,1 3,1 4,1
  <div class="link" data-from="app" data-to="auth" data-label="code + verifier" data-step="6" data-phase="Token exchange"></div>
```

**compare**: two to four `panel` groups side by side, the same component on the same cell of each panel, and
`data-change` on what was added, changed or removed (unmarked cards are kept). A removed part stays where it stood,
in the panel it leaves. When parts replace it in place (a monolith split into services, one database into three), give
it a group instead: `data-change="removed"` on a group draws its grey dashed frame round the parts that replace it,
with its name and "(removed)" at the frame's bottom left. Under the diagram, a card per panel: its steps, then what
changes and why in two to four lines, and under the proposal its cost.
```html
<div class="arch" id="arch" data-cols="5" data-rows="3">
  <div class="group" data-area="1,1 2,3" data-kind="panel" data-label="Today"></div>
  <div class="group" data-area="3,1 5,3" data-kind="panel" data-label="Proposed"></div>
  <div class="group" data-area="4,2 5,2" data-change="removed" data-label="Monolith"></div>
  <div class="node" id="c1-cron" data-at="2,2" data-cat="compute" data-icon="cron" data-change="removed"><b>Nightly cron</b></div>
  <div class="node" id="c2-api" data-at="4,2" data-cat="compute" data-icon="server" data-change="added"><b>Orders API</b></div>
  <div class="node" id="c2-db" data-at="4,3" data-cat="data" data-icon="database" data-change="changed"><b>Orders DB</b><small>now partitioned</small></div>
```

An offline or background path (an index build, a nightly job) goes in its own row inside a `zone` group, with
`data-kind="async"` links lettered `A`, `B`, `C`, and its own step list.

## Checking: one snapshot, then one pass of fixes

Check a new page with a single `snapshot` call that shows every style, a trace and the first steps, then fix what
the pictures and `problems` show in one pass, as the page type says: no loop of pictures after each change.

```
Artifact {"action":"call","url":"<url>","name":"snapshot","args":{"width":1440,"height":1100,
  "hovers":["#agent"],
  "clicks":["[data-arch-styles] button[data-style=clean]","[data-arch-styles] button[data-style=cloud]",
    "[data-arch-styles] button[data-style=c4]","[data-arch-styles] button[data-style=sketch]",
    "[data-arch-styles] button[data-style=mono]","[data-arch-styles] button[data-style=dark]",
    ".arch-player [data-act=next]",".arch-player [data-act=next]",".arch-player [data-act=next]"]}}
```

- Hovers run first, then the clicks in order, one picture after each: here the page as it opens, the trace of
  `#agent`, the six styles, then steps 1 to 3. Hovers and clicks together take at most 10.
- Put the id of the card with the most links in `hovers`. Click the five other styles first and your default style
  (`data-style` on `<html>`, here `dark`) last, so the steps are seen in the style readers get and no other style
  stays stored for the page.
- Fewer styles offered (`data-styles`) means fewer clicks: spend the rest on `next`.
- The narrow view needs no picture of its own: below the smallest scale the drawing scrolls sideways inside its box,
  with a fade on the edge and a "scroll sideways" line, and the page itself does not. Take one at `"width":400` only
  when the page is mostly read on phones.

`problems` lists the console errors from the whole call, every style included. `arch.js` reports, with `arch:` in
front: a link to an unknown id, two cards on one cell, an unknown category or icon, a step missing from the list, an
arrow it could not route, and a label it could not place (on another label, on a card, or past the drawing's edge),
naming the link and the style, e.g. `arch: the labels of gw → session ("用户消息") and session → gw ("SSE") overlap in
the cloud style`. It widens gaps on its own before it gives up, so such an error means the labels need fixing.

Look for, and fix:

| You see | Fix |
| --- | --- |
| A line through a card or a label | Move a card so the line runs straight, or set `data-exit` / `data-enter`. |
| A label on top of another line | Shorten it; or give one link `data-enter` / `data-exit` so the two stop running side by side into one edge. |
| An `arch:` error about a label | Shorten the label (1–2 words), move a card so its line runs longer, or set `data-exit` / `data-enter` on the link. |
| Lines crossing that need not | Put the cards that talk most next to each other; keep each tier in one row. |
| The drawing scaled down and text small | Fewer columns, shorter labels and `<small>` lines, or split the diagram (`reference/layouts.md` limits). On a phone it scrolls sideways inside its box below about two-thirds scale, with a hint; that is expected. |
| Cards of uneven heights in a row | Shorten `<b>` and `<small>`; move the detail into `<p>`. |
| An empty legend entry or a wrong colour | Check `data-cat` on the cards. |

Done means: `problems` has no `arch:` line; in every style no line crosses a card, no label sits on a card, line or
label, every label is readable; and the steps play in the order of the list.
