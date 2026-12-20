# 10 Built-in Layout Templates, 4 Deck Recipes and Vertical Budgets

Every card is a **3:4 portrait artboard (`1080 × 1440 px`)** crafted to look razor-sharp both in Xiaohongshu / X
mobile feeds and zoomed in for close reading.

## 1. The 10 Built-in Layout Templates (all in `starter/project/`)

Inspect them live on the starter canvas across the **`精读卡 Cards`** and **`版式库 Layouts`** tabs:

| # | Starter File | Template Name | Best Role in a Book Deck | Density |
| --- | --- | --- | --- | --- |
| 1 | `Main.dc.html` | **杂志刊头开篇页** (Editorial Masthead) | Page 01 for deep nonfiction: 3-line title + drop cap + Section 01 + first diagram + Principle 01 | High |
| 2 | `02-spread.dc.html` | **双栏精读导图页** (Twin-Column Spread) | Interior spreads unpacking 2 linked mechanisms with independent bespoke SVGs & aligned bottom boxes | High |
| 3 | `03-focal-spread.dc.html` | **通栏全景模型页** (Full-Width Focal Model) | Signature wide framework/curve/flywheel/cycle (placed on Page 02, 03, or 04 where the book peaks!) | High |
| 4 | `04-closing-spread.dc.html` | **终页工作法与双层诊断卡** (Closing Rubric) | Final card: workflow synthesis left + 01–06 two-layer rubric (question + 1-line red-flag bar) right | High |
| 5 | `layout-book-cover.dc.html` | **复古报刊封面 + 图书档案** (Broadsheet Cover) | High-CTR Page 01 alternative: sharp pain-point title + minimal vector book spine/dossier + 3-part roadmap | Medium |
| 6 | `layout-vs-contrast.dc.html` | **高反差冲突对比卡** (VS Contrast Card) | Scroll-stopping 4-row side-by-side comparison (`惯性误区 VS 高手解法`) + bottom takeaway band | Medium |
| 7 | `layout-quote-poster.dc.html` | **大金句与深读海报卡** (Quote & Commentary) | Screenshot/share magnet: sculptural quote mark + large focal thesis/quote + 2-para real-life dissection | Airy |
| 8 | `layout-bento-grid.dc.html` | **瑞士网格四格要点卡** (Swiss Bento 2×2) | 4-pillar frameworks, 4 steps, or 2×2 principles with giant indices, real scenes & 1 dark focal tile | Medium |
| 9 | `layout-mindmap-canvas.dc.html` | **单页全书思维导图卡** (Book Mind Map) | Bookmark magnet ("一图看懂整本书"): vertical 3-pillar knowledge tree mapping the book's entire skeleton | High |
| 10 | `layout-journal-notes.dc.html` | **方格纸手账读书笔记卡** (Grid-Paper Journal) | Warm stationery grid background, pinned white index cards (`核心启发 / 生活映照 / 微行动`), soft breathing room | Airy |

## 2. Four Deck Pacing Recipes (for `inputs.layout`)

Never force every book into the same pacing! Pick one of these 4 recipes (or blend freely in `auto`):

- **`magazine`（深度杂志折页 — best for economics, cognition, strategy, history, design）**:
  - `P1` Editorial Masthead (`Main`) → `P2–P5` Twin-Column Spreads (`02-spread`) with 1 Full-Width Focal Spread (`03-focal-spread`, placed at P2, P3, or P4 where the book's master framework peaks) and optional 1 VS Contrast or Mind Map card → `P6` Closing Rubric (`04-closing-spread`).
- **`broadsheet`（复古报刊书摘 — best for literature, classics, philosophy, biography; shines in `kraft`, `plum`, `terracotta`, or `obsidian`）**:
  - `P1` Broadsheet Cover & Book Dossier (`layout-book-cover`) → `P2` Full-Book Mind Map (`layout-mindmap-canvas`) or Twin-Column Spread → `P3` Literary Quote & Deep Commentary (`layout-quote-poster`) → `P4–P5` Twin-Column / Full-Width Focal Spreads → `P6` Closing Rubric or second Quote + Action card.
- **`swiss-grid`（瑞士网格干货 — best for playbooks, productivity, product, business tools; shines in `swiss`, `cobalt`, `slate`, or `obsidian`）**:
  - `P1` Broadsheet/Swiss Bold Cover (`layout-book-cover`, styled in Swiss/Cobalt sans) or Editorial Masthead → `P2` Full-Book Mind Map (`layout-mindmap-canvas`) → `P3` High-Impact VS Comparison (`layout-vs-contrast`) → `P4` Swiss Bento 4-Block Framework (`layout-bento-grid`) → `P5` Full-Width Focal Model (`03-focal-spread`) → `P6` Closing Rubric (`04-closing-spread`).
- **`journal`（轻柔手账笔记 — best for psychology, personal growth, healing fiction, essays; shines in `matcha`, `plum`, `kraft`, or `forest`）**:
  - `P1` Book Dossier Cover (`layout-book-cover`, warm oat/matcha) → `P2–P3` Grid-Paper Journal Cards (`layout-journal-notes`) → `P4` Literary Quote & Commentary Poster (`layout-quote-poster`) → `P5` VS Mindset Comparison (`layout-vs-contrast`, gentle tone) or Bento Grid → `P6` Closing Gentle Checklist (`04-closing-spread` or Journal Action Card).

## 3. Core Editorial Grid & Type Scale (for Magazine Spreads)

| Dimension | Value | Notes |
| --- | --- | --- |
| Artboard | `1080 × 1440 px` | Fixed root with `overflow: hidden` and `box-sizing: border-box`. |
| Outer margins | `52px 60px 44px` | Inner content width = **`960 px`**, inner height = **`1344 px`**. |
| Twin-column layout | Two `452 px` columns + `56 px` center gutter | Center gutter = `28px` padding-right + `1px` vertical hairline + `27px` padding-left. |
| Full-width focal band | `960 px` wide | Used on `03-focal-spread` for wide timelines, matrices, or multi-stage curves. |
| Bottom callout box | `padding: 20px 22px`, `margin-top: auto` | Anchored to the bottom of each column so Left and Right boxes align horizontally. |

| Role | Size / Line-height | Weight & Family | Notes |
| --- | --- | --- | --- |
| Page 01 Masthead title | `66–70 px` (accent middle line `72–74 px`) / `1.22` | `700`, Serif (middle Kaiti `600–700`) | Give a Kaiti middle line `+4–6 px` for optical parity. Avoid starting any line with `《` or `“` (or add `margin-left: -0.45em` hanging indent). |
| Page 01 Standfirst | `20 px` / `1.55` | `400`, Sans, Muted | One concise sentence defining the guide's scope. |
| Page 01 Drop Cap | `70 px` / `0.90` | `700`, Serif, Ink | `float: left; margin: 4px 12px 0 0;` spanning 2–3 lines. |
| Section eyebrow (`第 01 节`) | `16 px` / `1.4` | `500`, Sans, Muted | Clean index above each section heading. |
| Section heading (`h2`) | `29 px` / `1.3` | `700`, Serif, Ink | **Hard ceiling: ≤ 15 full-width Chinese chars (including `：` or `？`)** in a `452 px` column (`452 ÷ 29 = 15.5`). 16 chars wraps an orphan onto line 2! Full-width `32 px` headings: **≤ 29 chars**. |
| Body copy (`p`) | `22 px` / `1.76` | `400`, Serif | ~19–20 Chinese chars per line in a `452 px` column — lush magazine legibility on mobile screens. |
| Diagram eyebrow | `14 px` / `1.3` | `500`, Sans, Muted | `letter-spacing: 0.06em`, e.g. `THE GAP / 故事能量的真正引擎`. |
| Diagram SVG text | `14–16 px` | `500–600`, Sans | Never below `13.5 px` inside a `440 px` SVG. |
| Callout label (`原则 01`) | `15.5 px` / `1.4` | `700`, Sans, Accent | Book-specific label (`原则`, `校准`, `战略铁律`, `设计准则`, `洞察`, `沉思`). |
| Callout body | `19.5 px` / `1.64` | `400`, Kaiti / Serif italic | Concise 3–4 lines (55–85 Chinese chars) of directly actionable wisdom. |
| Closing checklist items (`01`–`06`) | Question `20.5 px` / `1.56` + Cue bar `14.5–15 px` / `1.44` | Serif question + Sans tinted left-ruled bar | Keep cue text strictly **1 crisp line (≤ 17 Chinese chars after the 4-char tag `红灯信号：`)** so it never wraps a 1-char widow; `gap: 15px`, `padding-bottom: 14px` lands `gapAboveBottom` cleanly at `90–165 px`! |
| Running header & folio | `15–16 px` / `1.4` | `400–500`, Serif/Sans, Muted | Header: guide title left, page integer right. Footer: author & book left, `PAGE 02 OF 06 / SERIES TAG` right. |

## 4. Vertical Budgets & Varying Column Micro-Rhythms

On magazine twin-column spreads, **target `gapAboveBottom` = `40–175 px`** (never `< 24 px` cramped, never `> 200 px`
stranded void; keep Left vs Right within `~90 px` and match `min-height` on both bottom callout boxes):

- **Page 01 (`Main.dc.html`)**: Left column fills `~875–905 px` (drop cap + intro + Section 01 + 2 paragraphs); Right
  column has Diagram 01 (`220–245 px`) + 2 case paragraphs (~180–210 chars) + anchored Principle 01 (`168 px`).
- **Twin-column spread (`02-spread.dc.html`)**: Each column has 3 rich paragraphs (**~280–340 Chinese chars** at
  `22px / 1.76`) + bespoke SVG (`225–265 px`) + anchored bottom box (`min-height: 168 px`), leaving `60–175 px` calm air.
- **Full-width focal spread (`03-focal-spread.dc.html`)**: Place on Page 02, 03, or 04 wherever the book peaks! Top
  wide SVG (`912 × 300–320 px`) + lower twin columns (each 2 rich paragraphs at `21.5px / 1.74` + `min-height: 160 px`
  callout box).
- **Closing spread (`04-closing-spread.dc.html`)**: Left synthesis (~290–330 chars + `220–245 px` diagram + `172 px`
  callout); Right 01–06 two-layer rubric (question + 1-line tinted left-ruled cue bar + `172 px` Ultimate Principle).

Mix at least 3 of these **4 column micro-rhythms** inside magazine spreads so twin columns never feel robotic:
1. **Mechanism → Diagram → Concrete Case → Callout**
2. **Visual-First Diagram → Dissection → Concrete Case → Callout**
3. **Hook → Diagram → Compact 3-Row Hairline Breakdown → Callout**
4. **Structured Editorial Comparison Table → Mechanism → Callout** (no forced SVG when a crisp 2-column table hits harder!)

## 5. Visual QC Checklist (mandatory before finishing)

1. **Zero clipping & zero voids**: `scrollHeight <= 1440` on every artboard; no text touches the footer; `gapAboveBottom`
   sits between **`40 px` and `175 px`** on magazine columns (flag `< 24 px` as cramped and `> 200 px` as too sparse).
   The other layouts get the same check: no empty band taller than ~200 px between a cover's blocks, inside a mind-map
   panel, or inside a stretched (`flex: 1`) bento tile or VS row. Fill it with real content (a stats strip, a second
   line per node, a "用错了" line, a large decorative glyph behind the text) or shrink the box; never stretch it empty.
2. **Column & grid alignment**: Twin-column top headings start on the exact same `y`; bottom boxes align horizontally;
   Bento tiles and VS rows stretch cleanly (`flex: 1`) with even gaps.
3. **SVG clarity**: Zero `<text>` overlaps, **zero lines/curves/polygon edges slicing through text** (use an opaque
   ground-colored `<rect>` halo whenever text crosses a dashed stroke), arrows terminating cleanly on targets, and every
   diagram has `role="img" aria-label="..."`.
4. **No heading wraps, no 1–2 char widows, optical left edge**: Twin-column `29px` `<h2>` strictly ≤ 15 full-width
   chars; zero 1–2 character widow lines on `<p>` paragraphs, callouts, or closing cue bars; no uncompensated leading
   `《` or `“` on display `<h1>` lines.
5. **Visual variety**: Compare all cards side by side — no two diagrams look like copies of each other, and card
   layouts & rhythms genuinely fit the book's temperament.