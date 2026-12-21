# Bespoke Conceptual Diagrams & Real-Image Mixing Guide

Diagrams and framed visual plates are what turn a reading summary into a **bookmarkable visual field guide**. Never
paste generic icons or recycle a canned 4-box loop across decks. Choose the geometry that **is** the concept's mental
model—or integrate real user-supplied charts, photos, and video stills cleanly.

## 1. Choose the Geometry That Fits the Concept

Before drafting an SVG, ask: *What kind of mechanism is this section explaining?* Pick from this vocabulary (or invent
a clean hybrid) so **no two diagrams on the same spread share a shape**, and a 6-card guide uses distinct geometries
across all visual slots:

| Concept nature | Geometry to draw | Concrete examples (books, podcasts, reports) |
| --- | --- | --- |
| **State flip / before → after** | Baseline dashed arrow vs curved transformation arc resting on a foundation bar | Story event value flip (`+ → -`); habit cue-routine shift |
| **Hierarchy / nested scale** | Stacked pyramid or stepped strata with dotted leader labels to the right | Story 5-layer pyramid; Maslow/needs stack; defense-in-depth layers |
| **Expectation vs reality gap** | Single origin splitting into dashed straight expectation vs curved reality + vertical gap bracket | The Gap in *Story*; Prediction error; Strategy vs execution gap |
| **Surface vs hidden truth** | Concentric dashed outer ring squeezed by inward pressure arrows into solid inner core | True Character under pressure; Core moat vs commoditized wrapper |
| **Hidden ratio / unseen mass** | Iceberg split by a dashed waterline (`10%` above, `90%` below) | Subtext iceberg; Technical debt; System 1 vs System 2 load |
| **False binary vs real dilemma** | Side-by-side split: left single obvious arrow vs right V-shaped triangle between two equal poles | Pseudo-choice vs true dilemma; Trade-off vs false dichotomy |
| **Non-linear curve / threshold** | Smooth Bezier curve with annotated inflection points & dotted vertical markers | Narrative arc; Prospect Theory S-curve; AI capability vs harness decay |
| **Ceiling / scaling comparison** | Paired horizontal bars (`1×` muted vs full-width accent) | Law of antagonism; Leverage multiplier; Effort vs output |
| **Time / effort allocation** | 100% stacked horizontal proportion bars (amateur vs master) | Writing workflow (`15/85` vs `75/25`); Pre-spec vs rework ratio |
| **Leverage / asymmetry** | Seesaw / lever beam resting on a triangular fulcrum (small force → big load) | Strategic leverage; Compounding small habits; Pareto 20/80 |
| **Weakest-link / bottleneck** | Horizontal chain of linked nodes with one constricted/broken link limiting total throughput | Chain-link systems (*Good Strategy*); Review bottleneck after AI coding |
| **Dual-track / parallel engine** | Split top/bottom lanes with handoff switch arrows between fast and slow tracks | System 1 vs System 2; Single-agent vs Multi-agent fork/subagent topology |
| **2×2 diagnostic matrix** | Crisp 4-quadrant hairline grid with axis arrows and highlighted target quadrant | Urgent/Important; Slips vs Mistakes; Skill vs Challenge |
| **Feedback loop / flywheel** | 3–4 curved arcs around a center hub with clear directional arrowheads | Land finance flywheel; Deliberate practice feedback loop |
| **Rule + formula card** | Compact two-box process rule above a clean framed equation box | Coincidence rule + Controlling Idea; Expected value formula |

## 2. Editorial SVG Craft Rules (Magazine-Grade Hygiene)

1. **Dimensions & aspect ratio**:
   - Inside a `452 px` column: draw with `viewBox="0 0 440 H"` (`H` between `210` and `265`), `style="width: 100%; height: auto; display: block"`.
   - Inside a `960 px` full-width focal band (`layout-focal-spread`): draw with `viewBox="0 0 912 H"` (`H` between **`300` and `320`** so the lower twin columns stay balanced without a stranded void).
   - Always put the diagram's small uppercase eyebrow (`THE GAP / 故事能量的真正引擎`) as an HTML `<div style="text-align: center; font-size: 13.5px; letter-spacing: 0.06em; color: {{muted}}; margin-bottom: 8px">` right above the `<svg>` so it is directly editable as text.
2. **Strict palette binding (1-click theme safe)**:
   - Bind SVG colors to the semantic tokens from `reference/styles.md` (`stroke="{{ink}}"`, `fill="{{accent}}"`,
     `fill="{{tint}}"`, `stroke="{{muted}}"`, `stroke="{{hairline}}"`, `fill="{{onAccent}}"` on solid `{{accent}}` bars)
     so switching to `obsidian` or any other palette in Tweaks rethemes every diagram cleanly.
   - **Zero drop shadows, zero glossy gradients, zero cartoon clipart.**
3. **Coordinate, stroke-clearance & typography hygiene (zero collisions!)**:
   - Every `<svg>` carries `role="img" aria-label="<concise description in target language>"`.
   - Set `font-family="'Noto Sans SC', 'PingFang SC', sans-serif"` on the `<svg>` or `<g>`.
   - Minimum font size inside a `440`-wide `viewBox`: **`14px`–`15.5px`** (captions `13.5px` min). Never `10px` tiny text.
   - **Zero stroke-through-text (critical!)**: NEVER let a dashed ellipse, triangle edge, curve, axis, or arrow slice
     through a `<text>` label. Place labels cleanly in open space (`>= 12px` away from any stroke or dot), OR—whenever
     a label intentionally sits on a dashed ring or line—draw an opaque halo `<rect fill="{{bg}}" rx="3" ... />`
     (or `fill="{{surface}}"` inside a card) directly behind the `<text>` (≥ `8px` horizontal and ≥ `4px` vertical
     padding) so the stroke breaks cleanly behind the words.
   - **Spacious inner shapes**: Only put text inside a circle, triangle, or diamond when the inner inscribed clear area
     is at least `textWidth + 28px` wide and `textHeight + 20px` tall; otherwise move the label outside with a short
     dotted leader line.
   - **Arrow & curved-arc clearance**: Any vertical arrow connecting two boxes needs at least `52px` of vertical span
     (`>= 74px` if a pill label sits on it). Every directional arrow must terminate cleanly `6–10px` from the border of
     its actual destination node or box (never floating in mid-air).
   - Estimate Chinese text width accurately: at `14px`, each Chinese character is **`14px` wide** (Latin char ≈ `8px`),
     so a 10-char label is `140px` wide. Verify box width ≥ `labelWidth + 24px` before writing coordinates.
   - Give SVG `<marker>` IDs unique names per artboard (`m1-arrow`, `m2-arrow`, …) so markers never collide across
     multiple boards on the canvas.
4. **Always pair diagram with prose**:
   - Place the diagram between the mechanism paragraph and the concrete example paragraph (or at the top of a column right
     above the case), so the reader sees the abstract geometry and immediately grounds it in a vivid real scene.

## 3. Mixing Real Images, Video Stills & Screenshots (`/_blob/<id>`)

Not every card should be pure text + vector lines—especially for podcasts, product/tech essays, research papers, or
book photography. When the user supplies real images, paper figures, UI screenshots, or video frames (or wants a
drop-in slot for them):

1. **Upload first, never use remote URLs**: Upload local images via the base `design` upload step and reference only
   `/_blob/<id>` in `<img src="/_blob/<id>" alt="...">`.
2. **Museum-plate framing (especially dark screenshots on light paper)**:
   - Wrap real images in a clean framed plate with `border: 1px solid {{hairline}}; border-radius: 6px; overflow: hidden; background: {{surface}}`, paired with a crisp bottom caption strip (`padding: 10px 14px; font-size: 14px; color: {{muted}}`) explaining *what to look at* in the figure.
   - Use `object-fit: cover` for photographs and portrait/video stills; use `object-fit: contain` (with `padding: 12px` inside a matching dark or light mat) for **charts, UI screenshots, and paper figures** so axis labels or captions are never cropped!
   - When placing a **dark-mode screenshot** (e.g., terminal/IDE/YouTube frame) onto a light editorial paper card, frame it with `border: 1.5px solid {{ink}}` or a subtle `8px` matte border (`background: {{invertBg}}`) so it reads as an intentional editorial plate rather than an abrupt black cutout.
3. **Editable picture slots (`data-picture-slot`)**:
   - When the person wants to drag-and-drop their own photo, book shot, or screenshot directly inside the canvas editor later, create an official picture slot:
     ```html
     <div data-picture-slot="contain" style="width: 100%; aspect-ratio: 16 / 9; background: {{tint}}; border: 1px solid {{hairline}}; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-family: 'Noto Sans SC', sans-serif; font-size: 15px; color: {{muted}}">拖入原图、论文图表或视频截图</div>
     ```
4. **Visual density pacing**:
   - Across any 6–10 card deck, alternate dense analytical spreads (`Main`, `layout-twin-spread`, `layout-focal-spread`)
     with at least **1–2 visual breathers** (`layout-quote-poster`, `layout-vs-contrast`, `layout-bento-grid`, or a
     framed screenshot/photo plate) so readers never hit wall-of-text fatigue.
