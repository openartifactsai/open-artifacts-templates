# 10 Built-in Layout Templates, 2-Row Grid, Safe Zones and Vertical Budgets

Every card is a **3:4 portrait artboard (`1080 × 1440 px`)** crafted to look razor-sharp both in Xiaohongshu / X
mobile feeds and zoomed in for close reading.

## 1. The 10 Built-in Layout Templates (all in `starter/project/`)

Inspect them live on the starter canvas across **`精读卡 Cards`** (`Main.dc.html`) and **`版式库 Layouts`** (the 9
`layout-*.dc.html` boards arranged in a 3×3 grid). Every template includes the **1-click `palette` enum Tweak** so you
can retheme any layout to any of the 10 palettes cleanly:

| # | Starter File | Page | Template Name | Best Role (Books · Podcasts · Essays · Reports) | Density |
| --- | --- | --- | --- | --- | --- |
| 1 | `Main.dc.html` | `cards` | **杂志刊头开篇页** (Editorial Masthead) | High-save Page 01 for deep nonfiction, tech podcasts & essays: 3-line title + drop cap + Section 01 + Diagram 01 + Principle 01 | High |
| 2 | `layout-twin-spread.dc.html` | `layouts` | **双栏精读导图页** (Twin-Column Spread) | Interior spreads unpacking 2 linked mechanisms with independent bespoke SVGs & baseline-aligned callouts | High |
| 3 | `layout-focal-spread.dc.html` | `layouts` | **通栏全景模型页** (Full-Width Focal Model) | Signature wide framework/topology/curve/cycle (placed on Page 02, 03, or 04 where the deck peaks!) | High |
| 4 | `layout-closing-rubric.dc.html` | `layouts` | **终页工作法与双层诊断卡** (Closing Rubric) | Final card: workflow synthesis left + 01–06 two-layer rubric (question + 1-line red-flag bar) right | High |
| 5 | `layout-book-cover.dc.html` | `layouts` | **复古报刊封面 + 内容档案** (Broadsheet Dossier) | High-CTR Page 01 alternative: giant pain-point hook + Book Spine or Podcast/Report Stamp dossier + 3-part roadmap | Medium |
| 6 | `layout-vs-contrast.dc.html` | `layouts` | **高反差冲突对比卡** (VS Contrast Card) | Scroll-stopping 4-row side-by-side comparison (`惯性误区 VS 高阶解法`) + bottom verdict band | Medium |
| 7 | `layout-quote-poster.dc.html` | `layouts` | **大金句与深读海报卡** (Quote & Commentary) | Screenshot/share magnet: sculptural quote mark + large focal thesis/quote + 2-para real-life dissection | Airy |
| 8 | `layout-bento-grid.dc.html` | `layouts` | **瑞士网格四格要点卡** (Swiss Bento 2×2) | 4-pillar frameworks, 4-layer architectures, or 2×2 principles with giant indices, real scenes & 1 inverted focal tile | Medium |
| 9 | `layout-mindmap-canvas.dc.html` | `layouts` | **单页全景思维导图卡** (Architecture Mind Map) | Bookmark magnet ("一图看懂整本书/整期播客"): vertical 3-pillar knowledge tree mapping the entire skeleton | High |
| 10 | `layout-journal-notes.dc.html` | `layouts` | **方格纸手账笔记卡** (Grid-Paper Journal) | Warm stationery grid background, pinned index cards (`核心启发 / 生活映照 / 微行动`), airy breathing room | Airy |

### Adapting `layout-book-cover.dc.html` for Podcasts, Essays & Reports
Do **not** draw a fake book spine when the source is a podcast episode, essay, or technical report! Keep the exact
`180 × 240` left SVG slot inside the dossier box, but swap its graphic into a crisp **Episode / Report Stamp Card**:
- Top band (`accent` fill): `PODCAST` / `ESSAY` / `REPORT` + episode number or date (`EP. 507` / `2026`).
- Center block (`invertBg` slab): 2–3 crisp headline metrics or metadata rows (e.g. `4h 12m 深度访谈`, `嘉宾：Boris Cherny`,
  `6 张核心拆解`), separated by hairline rules.
- Right metadata panel: `PODCAST DOSSIER · 访谈档案` or `REPORT DOSSIER · 研报档案`, naming host/guest/publication
  instead of book publisher.

## 2. Four Deck Pacing Recipes & Canvas 2-Row Grid Layout

Never force every topic into the same pacing! Pick one of these 4 recipes (or blend freely in `auto`), and always mix
dense spreads with at least 1–2 visual breathers (VS, Bento, Quote, or Screenshot Plate):

- **`magazine`（深度杂志折页 — economics, cognition, strategy, history, deep tech podcasts）**:
  - `P1` Editorial Masthead (`Main`) → `P2–P5` Twin-Column Spreads (`layout-twin-spread`) with 1 Full-Width Focal Spread
    (`layout-focal-spread`, placed at P2, P3, or P4 where the material peaks) + 1 breather (`layout-vs-contrast` or
    `layout-bento-grid`) → `P6` Closing Rubric (`layout-closing-rubric`).
- **`broadsheet`（复古报刊特刊 — literature, classics, philosophy, biography, narrative interviews）**:
  - `P1` Broadsheet Dossier Cover (`layout-book-cover`) → `P2` Architecture Mind Map (`layout-mindmap-canvas`) or
    Twin-Column Spread → `P3` Quote & Deep Commentary (`layout-quote-poster`) → `P4–P5` Twin-Column / Full-Width Focal
    Spreads → `P6` Closing Rubric or second Quote + Action card.
- **`swiss-grid`（瑞士网格干货 — playbooks, AI/engineering podcasts, product, business tools）**:
  - `P1` Dossier Cover (`layout-book-cover`, styled in `swiss`/`cobalt`) or Editorial Masthead → `P2` Architecture Mind
    Map or VS Comparison (`layout-vs-contrast`) → `P3` Full-Width Focal Model (`layout-focal-spread`) → `P4` Swiss Bento
    4-Block Framework (`layout-bento-grid`) → `P5` Twin-Column Spread → `P6` Closing Rubric (`layout-closing-rubric`).
- **`journal`（轻柔手账笔记 — psychology, personal growth, healing fiction, reflective essays）**:
  - `P1` Dossier Cover (`layout-book-cover`, `matcha`/`kraft`) → `P2–P3` Grid-Paper Journal Cards (`layout-journal-notes`)
    → `P4` Quote & Commentary Poster (`layout-quote-poster`) → `P5` Gentle VS Comparison or Bento Grid → `P6` Closing
    Checklist (`layout-closing-rubric` or Journal Action Card).

### 2-Row Canvas Grid Coordinates (for the `cards` page in `canvas.json`)

Place finished cards in a **2-row grid** rather than a 7,000px-wide single strip so the user sees the entire deck's
pacing in one viewport (and fewer boards sit lazy-loaded offscreen):

- Spacing: `w = 1080`, `h = 1440`, horizontal step `dx = 1160` (`80px` gap), vertical step `dy = 1560` (`120px` gap so
  Row 2 artboard titles have generous breathing room).
- Formula for card `n` (`1..count`):
  - `cols = Math.ceil(count / 2)` (`3` for 6 cards, `4` for 8 cards, `5` for 10 cards)
  - `x = ((n - 1) % cols) * 1160`, `y = Math.floor((n - 1) / cols) * 1560`
- **6-card `3 × 2` example**:
  - Row 1 (`y = 0`): Card 01 `x = 0`, Card 02 `x = 1160`, Card 03 `x = 2320`
  - Row 2 (`y = 1560`): Card 04 `x = 0`, Card 05 `x = 1160`, Card 06 `x = 2320`
- Keep `order` in `canvas.json` strictly sequential (`Main.dc.html`, `02-…`, `03-…`, …, `06-…`) so batch PNG export
  preserves exact reading order.

## 3. Xiaohongshu Feed Safe Zone & Page 01 Cover Strategy

- **Top-right badge zone (`x: 915–1080, y: 0–118`)**: Xiaohongshu overlays its `1/6` page counter pill in the upper-right
  corner of feed images. Keep Page 01 `<h1>` Line 1 shorter (so its glyphs stop well left of `x = 915`) and never place
  a critical stamp, metric, or title tail in that corner.
- **Bottom overlay strip (`y: 1350–1440`)**: Mobile feed captions and swipe dots sit along the very bottom edge. Keep
  the bottom folio (`padding-bottom: 44px`) strictly metadata so core callouts and conclusions always sit above
  `y = 1340`.
- **Feed thumbnail legibility**: At ~180px mobile grid width, display `<h1>` should stay `≥ 64px` (3 crisp lines, high
  contrast on the accented middle line) so the hook reads cleanly before tapping.
- **Choosing Page 01 in `layout: auto`**:
  - Pick **`Main.dc.html` (Editorial Masthead)** for dense analytical depth & magazine authority (immediately delivers
    Drop Cap + Section 01 + Diagram 01—high bookmark-to-view rate for books, engineering podcasts, and essays).
  - Pick **`layout-book-cover.dc.html` (Broadsheet / Source Dossier)** for maximum feed click-through rate (CTR) or
    broad-appeal introductions (`76px` hook + Source Dossier card + 3-part roadmap).

## 4. Core Editorial Grid & Type Scale (for Magazine Spreads)

| Dimension | Value | Notes |
| --- | --- | --- |
| Artboard | `1080 × 1440 px` | Fixed root with `overflow: hidden` and `box-sizing: border-box`. |
| Outer margins | `52px 60px 44px` | Inner content width = **`960 px`**, inner height = **`1344 px`**. |
| Twin-column layout | Two `452 px` columns + `56 px` center gutter | Center gutter = `28px` padding-right + `1px` vertical hairline + `27px` padding-left. |
| Full-width focal band | `960 px` wide | Used on `layout-focal-spread` for wide timelines, topologies, matrices, or curves. |
| Bottom callout box | `padding: 20px 22px`, `margin-top: auto` | Anchored to the bottom of each column so Left and Right boxes align horizontally. |

| Role | Size / Line-height | Weight & Family | Notes |
| --- | --- | --- | --- |
| Page 01 Masthead title | `66–70 px` (accent middle line `72–74 px`) / `1.22` | `700`, Serif (middle Kaiti `600–700`) | Give a Kaiti middle line `+4–6 px` for optical parity. Keep Line 1 short of `x = 915` (XHS `1/N` pill). Avoid leading `《` or `“` (or add `margin-left: -0.45em`). |
| Page 01 Standfirst | `20 px` / `1.55` | `400`, Sans, Muted | One concise sentence defining the guide's scope. |
| Page 01 Drop Cap | `70 px` / `0.90` | `700`, Serif, Ink | `float: left; margin: 4px 12px 0 0;` spanning 2–3 lines. |
| Section eyebrow (`第 01 节`) | `16 px` / `1.4` | `500`, Sans, Muted | Clean index above each section heading. |
| Section heading (`h2`) | `29 px` / `1.3` | `700`, Serif, Ink | **Hard ceiling: ≤ 15 full-width Chinese chars (including `：` or `？`)** in a `452 px` column (`452 ÷ 29 = 15.5`). Full-width `32 px` headings: **≤ 29 chars**. |
| Body copy (`p`) | `22 px` / `1.76` | `400`, Serif | ~19–20 Chinese chars per line in a `452 px` column—lush magazine legibility on mobile screens. |
| Diagram eyebrow | `13.5–14 px` / `1.3` | `500`, Sans, Muted | `letter-spacing: 0.06em`, HTML `<div>` right above `<svg>` so it is directly editable. |
| Diagram SVG text | `14–16 px` | `500–600`, Sans | Never below `13.5 px` inside a `440 px` SVG. |
| Callout label (`原则 01`) | `15.5 px` / `1.4` | `700`, Sans, Accent | Source-specific label (`原则`, `工程判断`, `校准`, `战略铁律`, `洞察`, `沉思`). |
| Callout body | `19.5 px` / `1.64` | `400`, Kaiti / Serif | Concise 3–4 lines (55–85 Chinese chars) of directly actionable wisdom. |
| Closing checklist items (`01`–`06`) | Question `20.5 px` / `1.56` + Cue bar `14.5–15 px` / `1.44` | Serif question + Sans square-cornered left-ruled bar | Keep cue text strictly **1 crisp line (≤ 17 Chinese chars after `红灯信号：` / `过关标志：`)** so it never wraps a 1–2 char widow. Square-cornered (`border-radius: 0`) `2.5px` left rule is an intentional print rule. |
| Running header & folio | `14.5–16 px` / `1.4` | `400–500`, Serif/Sans, Muted | Header: guide title left, page integer right. Footer: author/guest & title left, `PAGE 02 OF 06 / SERIES TAG` right. |

## 5. Calibrated Vertical Budgets & Column Micro-Rhythms

On magazine twin-column spreads, **target `gapAboveBottom` = `40–175 px`** (flag `< 24 px` cramped, flag `> 200 px`
stranded void; keep Left vs Right delta `≤ 90 px` and match `min-height` on both bottom callout boxes):

- **Page 01 (`Main.dc.html`)**: Left column fills `~860–910 px` (drop cap + 2 intro paragraphs + Section 01 + 2 prose
  paragraphs); Right column has Diagram 01 (`215–235 px`) + 2 case paragraphs (~140–170 chars total) + anchored
  Principle 01 (`168 px`).
- **Twin-column spread (`layout-twin-spread.dc.html`)**: Each column has 3 rich paragraphs (**~210–260 Chinese chars**
  total at `22px / 1.76`) + bespoke SVG (`225–255 px`) + anchored bottom box (`min-height: 168 px`), landing
  `gapAboveBottom` cleanly at `90–175 px`.
- **Full-width focal spread (`layout-focal-spread.dc.html`)**: Place on Page 02, 03, or 04 wherever the deck peaks!
  Use a generous wide SVG **`viewBox="0 0 912 300"` to `312`** (NOT `240`, which leaves a `>220px` void!) + lower twin
  columns with `h3` + **2 rich paragraphs (~135–165 Chinese chars total per column at `21.5px / 1.74`)** + anchored
  callout (`min-height: 164 px`), landing `gapAboveBottom` cleanly around **`110–175 px`** without colliding with the
  footer.
- **Closing spread (`layout-closing-rubric.dc.html`)**: Left synthesis (2 intro paras + `210–230 px` workflow SVG + 2
  grounding paras + `172 px` callout); Right 01–06 two-layer rubric (question + 1-line tinted left-ruled cue bar +
  `172 px` Ultimate Principle).

Mix at least 3 of these **4 column micro-rhythms** inside magazine spreads so twin columns never feel robotic:
1. **Mechanism → Diagram → Concrete Case → Callout**
2. **Visual-First Diagram → Dissection → Concrete Case → Callout**
3. **Hook → Diagram → Compact 3-Row Hairline Breakdown → Callout**
4. **Structured Editorial Comparison Table → Mechanism → Callout** (no forced SVG when a crisp 2-column table hits harder!)

## 6. Visual & Automated QC Checklist (mandatory before finishing)

Run `design check` AND the zero-dependency `1080 × 1440` render & audit tool in **`reference/qc-guide.md`** across all
cards on the `cards` page, then visually inspect every rendered PNG:

1. **Zero overflow, zero cramped bottoms, zero stranded voids**: `overflowX = 0`, `overflowY = 0`, `footerCollision =
   false`, `unresolvedHoles = []`, and `gapAboveBottom` between `40–175 px` (never `< 24 px` or `> 200 px`, `delta ≤
   90 px`). The other layouts get the same check: no empty band taller than ~200 px between a cover's blocks, inside a
   mind-map panel, or inside a stretched (`flex: 1`) bento tile or VS row. Fill it with real content (a stats strip, a
   second line per node, a "用错了" line, a large decorative glyph behind the text) or shrink the box; never stretch it
   empty.
2. **No heading wraps & zero 1–2 char Chinese widows**: Twin-column `29px` `<h2>` strictly 1 line (≤ 15 full-width
   chars); zero 1–2 char widows on `<p>`, callouts, or closing cue bars; Page 01 `<h1>` clear of Xiaohongshu's top-right
   `1/N` badge zone (`x > 915, y < 118`).
3. **SVG clarity & palette discipline**: Zero `<text>` overlaps or clipping, **zero lines/curves slicing through text**
   (use an opaque `{{bg}}` or `{{surface}}` halo `<rect>` behind labels that cross dashed strokes), arrows terminating
   cleanly on targets, and crisp contrast in both light palettes and dark `obsidian`.
4. **Visual variety**: Compare all rendered cards side by side—distinct diagram geometries, varied card layouts, and
   calibrated density breathers.
