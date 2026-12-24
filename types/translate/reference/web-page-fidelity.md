# Translating a web page while keeping its layout, animations and demos

Read this guide (and the `page` base type's capture guide:
`Artifact {action: "read", type_url: "open-artifacts://type/page", path: "reference/from-a-page.md"}`) before writing
anything when translating an interactive, animated or visually designed web page (**Mode 2: Faithful Web Page**).

## Rule 0: Replace the reader starter — never stuff a web page into it

Creating a `page` artifact from the `translate` template copies `starter/page/index.html` (the plain serif three-view
reader) and `starter/page/glossary.json` into `<root>`.

- For a faithful web-page translation, **discard the starter reader's `index.html` completely**: replace it with the
  captured original page built from `_agent/capture/source.html` and `assets/css/`.
- Keep `glossary.json` beside `index.html` (populate it with the translation's glossary).
- **Lift it, never redraw it:** never invent a new stylesheet, palette, typography scale or layout, and never redraw
  original photos, inline SVGs, charts, diagrams or interactive widgets from scratch.

## 1. Capture the rendered page cleanly

### Option A: Direct `capture` (try first)

Call the `page` type's `capture` action:

```json
Artifact {
  "action": "call",
  "url": "<url>",
  "name": "capture",
  "args": { "source": "https://example.com/article", "index": true }
}
```

`capture` opens the page in headless Chrome, scrolls to trigger lazy images and scroll-linked widgets, mirrors every
visible asset into `assets/` (`css/`, `js/`, `fonts/`, `img/`, `media/`, `files/`), rewrites URLs to relative paths in
`_agent/capture/source.html` (and `index.html` when `"index": true`), saves per-screen original PNGs in
`_agent/capture/screens/`, and writes `_agent/capture/capture.json` with `scripts` (`app` vs `third_party`) and
`motion` (`keyframes`, `hoverSelectors`, `activeAnimations`, `figures`).

### Option B: Lightweight browser handoff (Cloudflare / HTTP 403 / login wall / JS-heavy sites)

When direct `capture` hits HTTP 403, anti-bot verification, a login wall, or incomplete JS rendering, capture from your
browser tool (e.g. `ego-browser`, Chrome DevTools, the person's own browser through an extension when the page needs
their sign-in, or a user-saved complete page; `reference/fetching-urls.md` section 2 says which to reach for and how to
check you got all of it) while keeping browser CPU/memory usage low:

1. Open the URL at desktop width (`1440 × 900`), dismiss cookie banners, and wait for network idle.
2. Scroll through the page in **8–12 coarse steps** (~200 ms pauses) so lazy `<img>`, responsive `<picture>`, web fonts
   and scroll-triggered figures initialize, then return to top. **Skip per-screen PNG screenshots (`screens_dir`) by
   default** — capturing dozens of full-screen PNGs on long pages consumes heavy memory and time and is not required
   for `capture` (only capture a small 6–8 screen sample if the person explicitly asks for visual diffing against the
   original).
3. Run the collector script from `open-artifacts://type/page`'s `reference/from-a-page.md` inside the page and save its
   JSON as `collected.json` in your scratch folder.
4. Save `document.documentElement.outerHTML` as `source.html` in your scratch folder — **first removing any browser
   extension DOM or injected `<style>` nodes** (e.g. `#screenity-ui`, `.screenity-shadow-dom`, `<plasmo-csui>`,
   Grammarly, translator overlays or extension `<style>` blocks) so third-party extension chrome never leaks into the
   captured page.
5. **Close the browser tab/session immediately** to free resources, then pass `html_file` and `collected_file` (omitting
   `screens_dir` by default) to `capture` (`index: true` optional): Chrome parses the saved HTML offline, mirrors assets
   into `assets/`, and rewrites stylesheet and HTML URLs.
6. If any `left_out` or hidden widget assets live on public CDNs (e.g. `images.ctfassets.net`, `assets.ctfassets.net`),
   fetch them directly via lightweight HTTP instead of re-opening a browser; use browser `fetch` only when an asset
   returns HTTP 403 or requires cookies.

### Check `left_out` and restricted-mode offline completeness

An installed `translate` page artifact runs **restricted** (`network: []`): the browser CSP blocks every external
request (`https://...`) for images, fonts, stylesheets, scripts and media.

- Inspect `left_out` in `capture`'s result. Manually mirror any asset the page actually renders (such as a `css_only`
  hover/dark-mode image, a web font, or a local `<video>` clip over 16 MB) into `assets/` and update its relative path.
- Before finishing, verify that **nothing the page loads or fetches points at the original host** (only outbound
  article hyperlinks and the source attribution link keep the original `https://` URLs).

## 2. Preserve original styles and add a surgical locale override sheet

1. **Keep every captured stylesheet** (`<link rel="stylesheet" href="assets/css/...">`) in its original order, plus any
   in-body `<style>` blocks that define component or chart CSS variables (common in Next.js/RSC pages).
2. **Trim only site-wide chrome**: remove the original site's top navigation bar, mega-footer, cookie banner, login
   prompt, newsletter sign-up form, social share buttons and tracking scripts (`capture` mirrors these too: delete the
   analytics files from `assets/js/` with their tags). Keep the article's hero, interactive figures, TOC, body content
   and author section intact.
3. **Load one small override stylesheet last** (e.g. `<link rel="stylesheet" href="locale-overrides.css">`):
   - **Append target-language font fallbacks *after* the original font families** — never replace the original family:
     ```css
     :root, body {
       --font-sans: "Original Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif;
     }
     ```
     This keeps Latin headings, numbers, brand names and code in the original web font while giving CJK or other
     target-script glyphs crisp native typography.
   - **Style a slim, non-intrusive top attribution bar** (`.oa-translation-bar`):
     - State clearly that this is a translated edition, name the source publication & date, note preserved animations
       and demos, and link to the original URL (`target="_blank" rel="noopener noreferrer"`).
     - Example (Chinese): `中文编译版 · 原文发表于 OpenAI 工程博客（2026 年 12 月 18 日）· 完整保留交互演示与实时动效` + `查看英文原文 ↗`.
     - Match the page's light/dark theme tokens and offset sticky headers/TOCs cleanly if needed so nothing overlaps.
   - **Fix only real text-fit breaks & sticky collision**: if a translated button, badge, sticky TOC entry or SVG label
     clips or wraps awkwardly, add the smallest targeted rule — never restyle working sections. Whenever you unlock
     captured `inert` / `invisible` / `clip-path` states on a sticky sidebar or desktop TOC rail, **also check wide
     interactive blocks** (`.toc-collision-target`, full-width players, wide charts) and add `z-index` + scroll
     collision-collapse logic so the sidebar never covers Play buttons, scrubbers or tabs.

## 3. Preserve original animations and interactive demos

The motion and the demos are why this source became a page and not a doc. The copy is done when a reader who knows the
original finds nothing changed but the language, apart from what this guide adds: the source line, the glossary, the
motion hygiene below.

### The inventory: list every part before porting any

Go through the original from top to bottom in a browser, at desktop width and once at a narrow one, and write one line
in your notes for each part that moves or answers:

| Note | For example |
| --- | --- |
| Where, and what it is | Section 3, attention heat map |
| What starts it | Page load, scrolling into view, scroll position, hover, click, drag, key press, a timer |
| Every state, and what changes between them | 5 steps; step 3 dims the other rows and shows the formula |
| Timing | 600 ms, ease-out, 80 ms between rows, loops every 4 s |
| Its data and formula | The 12 × 12 matrix in the bundle, softmax with temperature 0.2–2 |
| What drives it | CSS keyframes, or the script and the function in it |

Start from `capture.json`'s `motion`, but do not stop there: it lists at most 25 figures and 20 hover rules, and it
cannot see what appears only after a click. Also scan the captured HTML & `scripts.app` for every interactive region
(`role="tablist"`, `role="radiogroup"`, `input[type="range"]`, Play/Pause controls, `<canvas>`, `<audio>`, custom
decoders/viewers) so you wire each widget's **full state machine**, never just outer chapter or tab highlights. Record
the states, values and timings in your notes (avoid taking unnecessary screenshots of every state when DOM inspection
or the original bundle already gives exact constants and behavior).

`snapshot` works on the copy only. For the original, use your browser tool, or one short headless Chrome script that
goes through the inventory (click, key, slider end, scroll, wait) and writes down what each step gave: numbers shown,
classes, slider ranges, whether the drawing changed. Give it the address as an argument and keep it: run on the finished
copy, the same script shows at once what differs.

**Bring each part over by the first of these that works:**

1. Its own code, running as it is (Patterns 1, 2 and 4).
2. Its own code ported to a small module, with the original's constants, data, easing and formulas (Pattern 3).
3. The same behaviour written from what you measured on the original (states, durations, ranges), only when its code
   cannot be read. Say so at handover.
4. A still, with a link to the part on the original, only when it cannot run without the site's server (a live model, an
   account). Say so at handover.

Never drop a part, merge its steps, shorten its range, swap its data for made-up numbers, or put a fade-in, a screenshot
or a recording in its place because porting it is long. When there are many, port them in the page's order and go on
until the list is done.

### Five patterns

Before writing any script, inspect `_agent/capture/capture.json` — specifically `scripts.app` (skip
`scripts.third_party`) and `motion` (`keyframes`, `hoverSelectors`, `activeAnimations`, `figures`). Handle every
animated or interactive part according to how the original actually drives it:

### Pattern 1: CSS `@keyframes`, transitions & `:hover` reveals

- These come over automatically with `assets/css/`.
- **Preserve the exact DOM structure, class names, `data-*` attributes and CSS custom properties** that trigger them.
- If original stylesheets compute layout or animation bounds from runtime root custom properties (such as
  `--document-width`), add a tiny `ResizeObserver` initializer at the top of `app.js` to keep them synced on resize.

### Pattern 2: Standalone self-contained scripts

- Plain scripts or self-contained bundles that make no calls to the site's backend can be kept beside `index.html` and
  re-enabled (changing `type="text/plain"` back to their `data-captured-type`), with user-facing strings translated.
- **Empty what they fill before they run again.** `source.html` is the page after its scripts ran, so the menus,
  thumbnails and sliders they built are in it already; run on top of those, they build everything twice or attach their
  handlers to nothing. Compare with the HTML the server sends (`curl`), and put each container back as it is there.
- **Paths a script builds itself** (`"assets/figure_" + id + ".png"`) are not rewritten by `capture`, which puts pictures
  in `assets/img/`. Search the scripts for file names and point them at the new place.
- **State in the address:** `#key=value`, query strings and `pushState` do not reach the artifact's address (page
  `SKILL.md`, Views a link can open). Where the original offers a link to a view, write it with letters, digits, `.`,
  `_`, `~` and `-` only (`#perplexity.10_demo.3`), and read the original's form too.

### Pattern 3: Framework-hydrated interactive demos & procedural animations (Next.js / React / RSC / Vue / Svelte)

Modern engineering blogs (e.g. Next.js App Router) cannot hydrate cleanly from a static folder. Do **not** try to boot
the framework runtime, and do **not** guess widget behavior from screenshots:

1. **Extract exact data before stripping framework payloads:**
   - Inspect `self.__next_f.push(...)` / `__NEXT_DATA__` in `_agent/capture/source.html` and read the relevant
     `scripts.app` bundles listed in `capture.json` (matching CSS module prefixes like `BwNvvG_`, `-bUVLq_`, `wMF8wq_`)
     to extract the **exact** constants, state transitions, stage timings, easing curves, data tables, formulas and
     `<canvas>`/`<svg>` drawing logic.
   - **Resolve RSC Flight `$<hex>` indirect references:** In Next.js App Router, long strings, poems, and gzipped JSON
     blobs (`editionGzip`) frequently appear as `"$163"` or `"$3c6"` pointers referencing `163:T<hex_byte_len>,...`
     lines elsewhere in `self.__next_f`. Always resolve every `$<hex>` pointer (slicing by exact UTF-8 byte length) and
     decompress base64+gzip payloads so raw `"$163"` tokens never render in the UI.
   - **Mirror unrendered interactive media:** Timeline players, carousels, and galleries often list image/audio assets
     in RSC `media: [...]` arrays that are not present in the initial rendered DOM (so `collector` and `capture` miss
     them). Scan extracted RSC payloads for `mediaItemId` / `assetUrl` / `file.url` and mirror all missing items locally
     into `assets/img/` or `assets/media/` before building `app.js`.
2. **Strip dead framework hydration blobs, analytics and trackers** from `index.html`.
3. **Wire each interactive figure cleanly in a readable ES module (`app.js`**, plus separate data modules such as
   `demo-data.js` when datasets exceed a few KB):
   - Structure `app.js` into clearly commented, independent `init*()` functions (e.g. `initDocumentWidth()`,
     `initHeroStage()`, `initToc()`, `initHoverMosaic()`, `initInteractiveDemo()`, `initTimeline()`, `initDiagram()`),
     each driving the **original captured markup and original CSS classes** directly.
   - **Hero / replayable stage animations:** keep every stage transition, auto-play timeline, structure/code inspector
     toggle, and replay button (`重播` / `Replay`).
   - **Interactive sticky TOC & scroll progress:** wire desktop rail highlighting, mobile accordion, smooth section
     jumps and reading-progress indicators.
   - **Interactive widgets & hover demos:** wire every hover-to-reveal card, tab switcher, diff view (`对比 / 原文 / 修订版`),
     unit toggle (`°F / °C`), slider, scaler, calculator, carousel, metronome/step player, or live simulator with the
     original's exact math and data.
   - **SVG / `<canvas>` / WebGL procedural animations:** port the exact drawing loop with `requestAnimationFrame`.
4. **Apply motion hygiene to every animation:**
   - **Reset scroll-triggered end states:** scrolling during capture played on-scroll animations, so `source.html` often
     holds their completed state. Reset those elements to their initial state and trigger them via
     `IntersectionObserver` as the reader scrolls them into view.
   - **Pause off-screen & hidden loops:** tie `requestAnimationFrame` loops to `IntersectionObserver` +
     `document.visibilitychange` so off-screen diagrams consume zero CPU.
   - **Respect `prefers-reduced-motion: reduce`:** render a clean, legible final or representative frame rather than a
     blank or half-faded state.
   - **Avoid reserved globals:** `openArtifacts` is taken globally by the runtime; keep everything inside `<script
     type="module" src="app.js">`.

### Pattern 4: Animated `<video>`, GIF/WebP & Lottie media

- Unlike the plain three-view reader (which may keep poster stills), a faithful web page should mirror short looping
  `<video>` clips (`.mp4` / `.webm`), animated GIF/WebP files, or local Lottie JSON + vendored player into
  `assets/media/` so motion plays natively.
- Keep each file under 16 MB when possible (Cloudflare publishing limit); if a video exceeds 16 MB, keep it locally for
  desktop/local viewing and mention the limit in your handover.

### Pattern 5: Translate EVERY text surface inside animations and widgets

Never leave half-translated demos. Audit and translate all of these:

- Body prose, headings, figure captions, TOC items and footnotes.
- Buttons, tabs, toggles, chips, pills, badges, tooltips, form labels and `placeholder` text.
- Accessibility and metadata attributes: `alt`, `title`, `aria-label`, `role="status"` announcements, `<title>`,
  `<meta name="description">`, and `<html lang="…">`.
- Inline `<svg><text>` / `<tspan>` labels and `<canvas>` `fillText(...)` calls.
- Every dynamic string, stage heading, status message, chart axis label, tooltip copy and sample prompt/dataset inside
  `app.js` and companion data modules.
- Leave real programming code, CLI commands, identifiers and brand/product names untranslated; translate mock
  human-readable prompts or UI text inside interactive demos so readers experience the demo naturally in their own
  language.
- **Reverse-localize source `Translate` toggles:** When the original page includes inline `Translate` buttons for
  quotes originally written in the target language (or mixed-language primary sources), extract the authentic
  `originalText` from RSC payloads, show the fluent target-language rendering by default, and flip the toggle label to
  inspect the unmodified original (e.g. `查看原文` / `查看译文`).
- **Lossless DOM pipeline for long web pages (~4,000+ words):** Never hand-edit megabytes of Tailwind-heavy HTML. Parse
  `<main>` into an exact node tree, extract every translatable text block using compact inline-tag placeholders
  (`<a0>...</a0>`, `<sup0>...</sup0>`, `<b0>...</b0>`, `<br0/>`) alongside `alt` / `aria-label` / `title` /
  `data-summary` attributes, translate batches in parallel against `glossary.json`, validate 100% ID coverage and exact
  placeholder balance, and reassemble into the untouched DOM wrapper.

## 4. Glossary and optional bilingual mode on a faithful web page

- **Glossary (`glossary.json`):** Always write `glossary.json` beside `index.html` using the standard schema
  (`{ "from", "to", "terms": [{ "source", "target", "note" }] }`). For `normal` and `refined` levels, you may add a
  subtle `术语表` / `Glossary` button in `.oa-translation-bar` that toggles a lightweight `<dialog>` or drawer reading
  `glossary.json`, leaving the original page body untouched.
- **Bilingual mode (`bilingual: true`):** Never split a custom-designed web page into two side-by-side columns — that
  destroys its layout and animations. Instead:
  1. Keep the original layout intact in the target language by default.
  2. Attach each prose paragraph/heading's original text cleanly (e.g. a hidden `<span class="oa-orig" lang="en">`
     sibling or `data-orig` attribute with a subtle reveal block) — never inside delicate SVG/canvas/button chrome.
  3. Add a single unobtrusive toggle button in `.oa-translation-bar` (e.g. `原文对照` / `Show original`) that toggles
     `body.dataset.showOriginal = "true"` (and lets a click on a paragraph toggle its own original) so readers can
     check the source wording one click away while animations and widgets stay untouched.

## 5. Verify cleanly without wasted screenshot sweeps (`snapshot`)

Keep verification lightweight and targeted — use zero-cost static checks first and focus `snapshot` only where visual
rendering, motion or layout collision actually needs eyes:

1. **Zero-cost static checks first:** Confirm 100% block & attribute translation coverage, exact inline placeholder
   balance, zero unresolved RSC `$<hex>` refs, valid JSON data files, and zero asset URLs or fetches pointing at the
   original host.
2. **Targeted `snapshot` checks (no full-page sweeps by default):**
   - For pages with `<canvas>`, animations, or interactive widgets: run focused `snapshot` calls on the top view and
     **each major inventoried interactive widget** (`scroll: "<selector>"`, exercising real state transitions with
     `clicks` / `hovers`, and verifying live motion with `after_ms: 1200` → `motion.changed === true`).
   - Only run `compare_capture: true` or `screens: true` when reference screenshots were explicitly captured or the
     person asks for a full visual diff (when pairs drift in length, compare section by section via `scroll`).
   - For plain text-and-image pages without canvas or custom JS demos, static checks alone (or a single top-screen
     `snapshot`) are sufficient.
3. **Close the inventory:** Verify every line of the inventory starts on the same trigger, passes through every state
   in the same order and timing, gives the same numbers for the same input, and goes back, repeats or replays as the
   original does. Check controls with the keyboard, and at a narrow width, where the original supports them. A line
   that differs is a defect to fix, not a note for the handover.
4. **Fix every `problems` finding:** Missing local assets, unreferenced captured stylesheets, JS console errors,
   horizontal scrolling, clipped translated buttons/SVG labels, interactive controls occluded (`covered by`) by sticky
   headers/TOCs, or any request still going to the original domain.
5. **Handover transparency:** Note in 1–2 lines which interactive demos & animations were preserved, name each one that
   is a still or was rebuilt from observation, and list any raster images with untranslated embedded text. Click one
   outbound link in the copy: while a template-created page runs restricted it answers "This link can’t be opened here"
   until the person lifts the restriction, so say that then, and only then.
