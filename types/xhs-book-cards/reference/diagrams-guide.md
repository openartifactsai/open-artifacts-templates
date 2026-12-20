# Bespoke conceptual diagrams (editorial vector guide)

Diagrams are what turn a reading summary into a **bookmarkable visual field guide**. Never paste generic icons or
recycle a canned 4-box loop across books. Instead, choose the geometry that **is** the concept's mental model.

## 1. Choose the geometry that fits the concept

Before drafting an SVG, ask: *What kind of mechanism is this section explaining?* Pick from this vocabulary (or invent
a clean hybrid) so **no two diagrams on the same spread share a shape**, and a 6-spread guide uses at least 7–9
distinct geometries:

| Concept nature | Geometry to draw | Concrete book examples |
| --- | --- | --- |
| **State flip / before → after** | Baseline dashed arrow vs curved transformation arc resting on a foundation bar | Story event value flip (`+ → -`); habit cue-routine shift |
| **Hierarchy / nested scale** | Stacked pyramid or stepped strata with dotted leader labels to the right | Story 5-layer pyramid; Maslow/needs stack; fiscal hierarchy |
| **Expectation vs reality gap** | Single origin splitting into dashed straight expectation vs curved reality + vertical gap bracket | The Gap in *Story*; Prediction error; Strategy vs execution gap |
| **Surface vs hidden truth** | Concentric dashed outer ring squeezed by inward pressure arrows into solid inner core | True Character under pressure; Core competence vs surface features |
| **Hidden ratio / unseen mass** | Iceberg split by a dashed waterline (`10%` above, `90%` below) | Subtext iceberg; Technical debt; System 1 vs System 2 load |
| **False binary vs real dilemma** | Side-by-side split: left single obvious arrow vs right V-shaped triangle between two equal poles | Pseudo-choice vs true dilemma; Trade-off vs false dichotomy |
| **Non-linear curve / threshold** | Smooth Bezier curve with annotated inflection points & dotted vertical markers | Classical narrative arc; Prospect Theory asymmetric S-curve; Comfort/Stretch/Panic inverted-U |
| **Ceiling / scaling comparison** | Paired horizontal bars (`1×` muted vs full-width accent) | Law of antagonism; Leverage multiplier; Effort vs output |
| **Time / effort allocation** | 100% stacked horizontal proportion bars (amateur vs master) | Writing workflow (`15/85` vs `75/25`); Strategy diagnosis vs execution |
| **Leverage / asymmetry** | Seesaw / lever beam resting on a triangular fulcrum (small force → big load) | Strategic leverage; Compounding small habits; Pareto 20/80 |
| **Weakest-link / bottleneck** | Horizontal chain of linked nodes with one constricted/broken link limiting total throughput | Chain-link systems (*Good Strategy*); Theory of Constraints |
| **Dual-track / parallel engine** | Split top/bottom lanes with handoff switch arrows between fast and slow tracks | System 1 vs System 2 (*Thinking, Fast and Slow*); Explore vs Exploit |
| **2×2 diagnostic matrix** | Crisp 4-quadrant hairline grid with axis arrows and highlighted target quadrant | Urgent/Important; Slips vs Mistakes; Skill vs Challenge |
| **Feedback loop / flywheel** | 3–4 curved arcs around a center hub with clear directional arrowheads | Land finance flywheel; Mental representation feedback loop |
| **Rule + formula card** | Compact two-box process rule above a clean framed equation box | Coincidence rule + Controlling Idea equation; Expected value formula |

## 2. Editorial SVG craft rules (how to look magazine-grade)

1. **Dimensions & aspect ratio**:
   - Inside a `452 px` column: draw with `viewBox="0 0 440 H"` (`H` between `200` and `265`), `style="width: 100%; height: auto; display: block"`.
   - Inside a `960 px` full-width focal band: draw with `viewBox="0 0 940 H"` (`H` between `280` and `355`).
   - Always put the diagram's small uppercase eyebrow (`THE GAP / 故事能量的真正引擎`) as an HTML `<div style="text-align: center; font-size: 13.5px; letter-spacing: 0.06em; color: #6E6B64; margin-bottom: 8px">` right above the `<svg>` so it is directly editable as text!
2. **Strict palette restraint**:
   - Strokes: Ink (`#181816`, `1.8–2.2px`) for primary curves/boxes, Accent for focal paths/fills, Muted (`#6E6B64`, `1.2–1.5px`, `stroke-dasharray="5 5"`) for baselines, expectations, or hidden boundaries, Hairline (`#DDDAD2`, `1px`) for axes and guides.
   - Fills: White (`#FFFFFF`), Callout Tint (for highlighted zones/boxes), Accent (for 1 focal peak/bar/node, with White text), Accent Soft (for secondary comparison bars).
   - **Zero drop shadows, zero glossy gradients, zero cartoon clipart.**
3. **Coordinate, stroke-clearance & typography hygiene (zero collisions!)**:
   - Every `<svg>` carries `role="img" aria-label="<concise description in target language>"`.
   - Set `font-family="'Noto Sans SC', 'PingFang SC', sans-serif"` on the `<svg>` or `<g>`.
   - Minimum font size inside a `440`-wide `viewBox`: **`14px`–`15.5px`** (captions `13.5px` min). Never `10px` tiny text!
   - **Zero stroke-through-text (critical!)**: NEVER let a dashed ellipse, triangle edge, curve, axis, or arrow slice
     through a `<text>` label. Place labels cleanly in open space (`>= 12px` away from any stroke or dot), OR—whenever
     a label intentionally sits on a dashed ring or line—draw an opaque paper-ground halo `<rect fill="<paper-ground>"
     rx="3" ... />` directly behind the `<text>` (≥ `8px` horizontal and ≥ `4px` vertical padding around the text) so
     the stroke breaks cleanly behind the words.
   - **Spacious inner shapes**: Only put text inside a circle, triangle, or diamond when the inner inscribed clear area
     is at least `textWidth + 28px` wide and `textHeight + 20px` tall; otherwise move the label outside with a short
     dotted leader line.
   - **Arrow & curved-arc clearance (arrows must land on targets)**: Any vertical arrow connecting two boxes needs at
     least `52px` of vertical span (`>= 74px` if a pill label sits on it). Keep every curved return arc or peak
     annotation at least `16px` away from box borders, titles, and neighboring labels. Every directional arrow must
     terminate cleanly `6–10px` from the border of its actual destination node or box (never floating in mid-air above
     or beside it), and never place a label box directly on top of a primary curve when open space nearby is available.
   - Use `text-anchor="middle"` for centered labels, `"start"` for right-of-node labels, `"end"` for left-of-node labels,
     and keep `x` safely inside `12`..`428`, `y` safely inside `18`..`H - 12`.
   - Estimate Chinese text width accurately: at `14px`, each Chinese character is **`14px` wide** (Latin char ≈ `8px`),
     so a 10-char label is `140px` wide! Verify box width ≥ `labelWidth + 24px` before writing coordinates!
   - Give SVG `<marker>` IDs unique names per artboard (`m-arrow-1`, `m-arrow-2`, …) so markers never collide when
     multiple boards render in the canvas!
   - Close every SVG tag cleanly (`<path ... />`, `<circle ... />`, `<line ... />`, `<rect ... />`, `<text ...>...</text>`).
4. **Always pair diagram with prose**:
   - A diagram never replaces explanation; place it right between the mechanism paragraph and the concrete example paragraph (or at the top of a column right above the example), so the reader sees the abstract geometry and immediately grounds it in a vivid real-life scene.
