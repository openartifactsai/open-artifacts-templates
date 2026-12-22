# Visuals, video screenshots, charts & illustrations

Rich, purposeful visuals make a podcast doc dramatically easier to read, scan and share — without turning it into a
cluttered slideshow. Every visual must earn its place by showing something words alone convey worse.

## Visual budget by `visuals` setting

| `visuals` option | What to include |
| --- | --- |
| **`Minimal (video embed & tables only)`** | Embedded YouTube player at top (when YouTube URL) + Markdown comparison tables where helpful. No frame capture, no widget charts, no AI images. |
| **`Screenshots + diagrams & charts`** *(default)* | Embedded YouTube player + **2–6 curated video screenshots** (when video URL/file is available) + **1–4 native Docs widget charts / editable SVG diagrams** + Markdown tables where helpful. |
| **`Screenshots + charts + AI illustrations`** | Everything in default + **1–2 AI-generated editorial infographics or conceptual illustrations** (when an image-generation tool is available in the session). |

> **Graceful degradation (SRT / text-only input):** When the user supplies only a transcript or `.srt` file with no
> video URL or local video file, skip the YouTube embed and video screenshots, and lean cleanly on native Docs charts,
> editable SVG diagrams, Markdown tables, and (if enabled) AI-generated conceptual infographics.

## 1. Top video embed (never clip or re-encode)

When the source is a YouTube URL, put the native Docs video embed directly beneath the `#` H1 title:

```markdown
![Original Episode Title](https://www.youtube.com/watch?v=VIDEO_ID)
```

Docs plays it inline with its poster thumbnail and exports it cleanly to PDF/HTML/Word/Markdown. **Do not download,
trim or clip the video.** For clickable chapter jumps in the metadata card and chapter headers, use standard Markdown
links with `&t=<seconds>s` (`[09:40 Why taste still matters](https://www.youtube.com/watch?v=VIDEO_ID&t=580s)`).

## 2. Capturing curated video screenshots (zero full-video download)

> **Permission note for installed templates:** As with transcript fetching, if this template is installed and your
> session restricts running shell commands from template instructions, tell the user what frame-capture command you
> want to run before executing it.

### Which moments to capture (always capture PPT/slides when present!)

Before picking timestamps, **scan the entire video fast** to detect every **PPT slide, keynote deck, embedded graphic,
live UI/code demo, or whiteboard**:

- **Storyboard (`sb1`) global scan (recommended for YouTube URLs):** `meta.json` from `yt-dlp --skip-download --dump-json`
  lists storyboard sprite sheets (`formats` entry `sb1`, covering the whole video at ~10-second intervals in ~1–2 MB).
  Download the storyboard sheets (~2 seconds total) and inspect them visually to see every visual cut across a 1–3 hour
  episode — including brief embedded charts or diagrams that blind 3-frame sampling would miss — and locate the exact
  full-reveal timestamp before extracting 1080p frames.
- **Fallback 3-frame scout (non-YouTube or when storyboards are absent):** Grab 2–3 quick frames (~10%, ~40%, ~75% of
  duration) to check for slides/demos vs studio framing.

Prioritize by information value:

1. **PPT slides, decks, live demos, code screens & whiteboards (MANDATORY whenever present):**
   - **Rule:** If a lecture, tech talk, workshop, or podcast shows slides/PPT or screen demos (and `visuals` is not
     `Minimal`), you **MUST** capture the key slides — never replace slides with talking-head shots or skip them.
   - **What to capture (4–10 slides for slide-heavy talks):** Every information-dense slide that anchors a chapter or
     framework — architecture diagrams, 2×2 / 4×4 matrices, workflow steps, benchmark charts, command/config cheat
     sheets, and summary checklists (skip blank section dividers or purely decorative title transitions).
   - **Wait for full slide reveal:** When slides animate bullet-by-bullet, grab the timestamp near the *end* of that
     slide's discussion (just before the next slide appears) so all points are visible on screen, with no fade-in blur.
   - **Mandatory slide-to-text cross-check (画面反查):** Every time a speaker points to the screen (`"type this"`,
     `"look at this"`, `"here on the slide"`, `"these two on the right"`, `"看右边"`, `"let me demo"`), read the
     captured slide frame with your image tool and recover the exact commands, file paths, prompts, labels, or table
     entries into the doc prose/tables right beside the screenshot so readers can copy-paste and verify them directly.
2. **Establishing & speaker-grounding stills (for studio/stage podcasts without slides):**
   - 1 crisp wide/two-shot showing the host and guest(s) in the studio or on stage (great near the opening or first major chapter).
   - 1–2 well-framed speaker close-ups or host reaction shots at major topic turns or emotional inflection points.
   - Keep slide-free studio podcasts to **1–3 total screenshots** (at most 4 in long multi-guest episodes); never spam repetitive talking-head stills — spend visual budget on richer native charts and low-text structural diagrams instead.

### How to extract crisp 1080p frames in seconds

- **Method A (Most reliable — micro-clip download via `yt-dlp --download-sections`, avoids YouTube 403):**
  Direct `ffmpeg -i "$STREAM_URL"` frequently fails with HTTP `403 Forbidden` because YouTube checks signed stream
  headers. Using `yt-dlp --download-sections` downloads only a ~2–4 second 1080p micro-clip (~300–500 KB) through
  `yt-dlp`'s client, then extracts a crisp frame locally in milliseconds:
  ```bash
  # Download a short 1080p micro-clip around target HH:MM:SS (single-quote URL and section in zsh):
  yt-dlp -f 'bestvideo[height<=1080][ext=mp4]/best[height<=1080][ext=mp4]/bestvideo[height<=1080]/best' \
    --force-keyframes-at-cuts --download-sections '*00:09:38-00:09:42' \
    -o 'clip_580.%(ext)s' '<youtube-url>'
  ffmpeg -y -loglevel error -ss 00:00:02 -i clip_580.mp4 -frames:v 1 -q:v 2 frame_580.jpg
  ```
  Run 2–4 timestamps in parallel to extract a full episode's stills in seconds, and delete the tiny temp clips once
  the chosen `.jpg` frames are uploaded.
- **Method B (Direct stream URL fallback when not 403-blocked):**
  ```bash
  STREAM_URL=$(yt-dlp -f 'bestvideo[height<=1080][ext=mp4]/best[height<=1080][ext=mp4]/bestvideo[height<=1080]/best' -g '<youtube-url>' | head -n 1)
  ffmpeg -y -loglevel error -ss 580 -i "$STREAM_URL" -frames:v 1 -q:v 2 frame_580.jpg
  ```
  Putting `-ss` **before** `-i` uses HTTP range requests to jump straight to the keyframe without downloading the video.
  If a stream URL fails with `403` or expires, switch to Method A.
- **Method C (Headless browser embed fallback):** If `yt-dlp` is throttled or unavailable on a video, open
  `https://www.youtube.com/embed/<ID>?start=<T>&autoplay=1&mute=1&controls=0&cc_load_policy=0&iv_load_policy=3` at
  `1920×1080` with an HTTPS referer, wait for playback, inject CSS hiding everything except `video`, pause, seek
  `video.currentTime = <T>`, wait for `seeked` + `readyState >= 2`, and screenshot the `<video>` element.
- **Method D (Local video or BaoCut):** Use `ffmpeg -y -loglevel error -ss <T> -i '<local-file>' -frames:v 1 -q:v 2 out.jpg`
  (or `baocut videos frames` when working from a BaoCut project).

### Mandatory visual QA on every screenshot

**Never upload a screenshot sight unseen.** Always inspect the extracted `.jpg`/`.png` with your image-reading tool:

- Reject closed eyes, mid-blink, harsh motion blur, black transition frames, mid-fade slides, mid-animation lower-third
  graphics, or awkward mid-syllable expressions — grab `T-2s` or `T+2s` and pick the clearest frame.
- **Trim mismatched burned-in subtitles or thick channel borders non-destructively:** If a video burns hardcoded subtitles at the bottom edge in a *different* language than the user's preferred `language`, or wraps the studio frame in a thick branded border/letterbox (e.g. a bright colored frame with channel URL), apply Docs' non-destructive `crop` on the `<media>` char id (e.g., `dims: {w: 1920, h: 1080}, crop: {x: 0.035, y: 0.06, w: 0.93, h: 0.875}, align: "center"`) as long as cropping does not cut off slide content or speakers. Readers get a clean editorial frame and can still adjust the crop inside Docs.
- For slides/demos, confirm text on the slide is legible and unobstructed.
- **Upload & caption cleanly (use Docs `<figure>` blocks in one step!):**
  - Docs `upload` prints `/_blob/<id>`; in Markdown, always strip the leading `/_` and write **`![Descriptive alt text](blob/<id>)`** (never `/_blob/<id>`!).
  - Write the image and its concise caption paragraph (with clickable timestamp link) in a single op using `<figure>`:
    ```markdown
    <figure>
    ![Descriptive alt text](blob/<id>)
    <figcaption>图 1：...（[09:55](https://www.youtube.com/watch?v=ID&t=595s)）</figcaption>
    </figure>
    ```
    This creates a native Docs `figure` block directly (giving uploaded screenshots and infographics the same refined, muted caption typography as native Docs charts and keeping image + caption locked together across exports). To pair an image and caption already in the tab (or on older Docs runtimes), use the `wrap` op with `{"type": "figure"}`.
- **Tab 1 vs Tab 2 visual division (`both` mode):** Never copy-paste the exact same visuals into both tabs.
  - **Tab 1 (`Highlights`):** Favor target-language **native Docs charts** and **editable SVG diagrams**, plus at most 1 establishing still or an irreproducible empirical chart/demo from the video.
  - **Tab 2 (`Transcript`):** Weave the curated full-reveal **video screenshots / slides** evenly across chapters (paired with clean Markdown tables where helpful) so both tabs complement each other.
- **Spread visuals evenly across the episode (visual pacing rule):** Never cluster all screenshots inside Chapter 1 and leave Chapters 2–4 as a long text desert. Distribute screenshots, tables, charts and diagrams across the full timeline (at most 1 visual per sub-section; aim for 1 visual anchor every 1–2 major chapters).

## 3. Content-driven native Docs charts, editable SVG diagrams & tables

Read the `docs` type's `reference/charts.md`, `reference/chart-definition.md`, and `reference/diagram.md` before placing
any widget visual. Every label, title, axis and caption MUST be in the user's target `language`.

### When to use which visual

| What the episode contains | Best visual |
| --- | --- |
| Concrete numbers, growth milestones, cost/latency comparisons, percentages cited by speakers | **Native Docs `chart` widget** (`kind: "chart"` or `"stat"`). Title states the takeaway (<= 40 chars); exact numbers from the episode only — never invent data. |
| Timeline / product evolution, architecture, 2×2 matrix, old-vs-new paradigm shift, causal loop | **Editable SVG `diagram` widget** (`{"svg": "..."}`, `viewBox="0 0 760 H"`). Give every box `data-anchor` and every label line `data-text-id` so readers can click to edit text or comment on specific nodes! |
| 3–6 principles, rules, strategies or trade-offs compared across clear dimensions | **Clean Markdown table** (keep to **3–4 concise columns**; avoid 5+ columns packed with long file paths or URLs that wrap mid-word in the reading column). |

### SVG diagram & chart craft rules (diverse visuals, low text density — never "boxed tables"!)

- **Hard low-text budget ("Draw diagrams, not PPT text cards"):**
  - Every SVG node holds **at most 1 short title (<= 8 CJK chars or <= 20 Latin chars) + 1 ultra-short tag/subtitle (<= 10 CJK chars or <= 24 Latin chars)**.
  - **NEVER** pack 2–3 full sentences, prose explanations, or numbered 1/2/3 paragraphs inside large rectangular boxes! If an idea needs full sentences, put the prose in the doc body or a Markdown table — the SVG's job is to convey **structure, flow, hierarchy, position, or contrast at a glance**.
- **Visual diversity rule (no duplicate layout archetypes in one doc):**
  - When placing 2+ visuals in a doc, **every visual MUST use a different geometry/form** — never put two box-and-column diagrams in the same article! Choose from these 6 distinct archetypes:
    1. **Native Docs `chart` (bar / line / area / tile) or `stat` KPI card:** Always use first whenever speakers cite concrete percentages, shares, headcounts, costs, or milestones (exact episode numbers only — never invent data).
    2. **Lifecycle / Flow vs. Broken Chain:** Nodes linked by directional arrows, loops, or dashed break-points (ideal for supply chains, feedback loops, old linear vs. new closed-loop models).
    3. **Topology Contrast (e.g., Pyramid Tree vs. Flat Mesh / Hub-and-Spoke):** Circles/nodes and connection lines showing org hierarchy vs. peer-to-peer networks visually — let the lines and shapes carry the meaning instead of prose.
    4. **2×2 Quadrant or Spectrum Plot:** X/Y axes with positioned dots/pills (ideal for competitive landscape, open vs. closed, general vs. specialized positioning).
    5. **Layered Stack / Concentric Rings / Pyramid:** Horizontal stacked tiers or nested layers (ideal for tech stacks like a 5-layer cake, defense-in-depth).
    6. **Timeline / Evolution Stepper:** Horizontal milestones along an axis with crisp year/phase badges.
- **Strict Docs widget chart label budgets (prevent validation errors & ellipsis!):**
  - `definition.title` MUST be **<= 40 characters** (Docs rejects longer chart titles into `staged-with-errors`!).
  - Keep horizontal bar category labels **<= 12 Latin characters** (or **<= 9 CJK characters**) so Docs does not
    chop them with `...` on the axis! Put any longer context in the embed `caption` or surrounding prose.
  - **No title/note/caption triple-redundancy:** Put the crisp finding in `definition.title` and concise scope/source
    context in `caption` (or `note`, not both repeating the title!).
- **SVG canvas & spacing math:** Size generously for the `760`-unit column (`viewBox="0 0 760 H"`, `24px` outer padding, `14–15px` headings, `11.5–12.5px` short tags, explicit `<tspan>` line breaks, clean whitespace around connectors and arrows). Use a restrained editorial palette (`#faf9f6` / `#f4f6f9` canvas, `#182334` ink, 1–2 muted accents like `#1d4ed8` blue, `#047857` forest green, `#c2410c` terracotta, `#64748b` slate).
- **Mandatory per-widget visual inspection (not just top-of-page snapshot!):** Check `outcome: "published"` on the batch response, AND whenever headless Chrome is available, call Docs `read` with `{"engine": "widget", "ref": {"object": "node", "id": "<widget_id>"}, "payload": {"kind": "screenshot"}}` for **each** widget to inspect the actual rendered image. Redraw immediately if labels clip, arrows collide, or a diagram looks text-heavy.

## 4. AI-generated editorial infographics & concept illustrations

Only use this when the user selects **`Screenshots + charts + AI illustrations`** (or explicitly asks for generated
illustrations/infographics) AND your session has an image-generation tool:

- **Best uses:**
  1. **One 16:9 Editorial Summary Infographic** near the top or end of the Highlights tab synthesizing the episode's
     signature framework/map in clean modern magazine infographic style, written in the target `language`.
  2. **Optional Conceptual Editorial Illustration** (minimal text or text-free metaphor) illuminating a memorable
     analogy from the episode that has no on-screen slide.
- **Hard rules:**
  - **Never** generate fake photos of the real speakers, fake product UI screenshots, or fake quantitative charts.
  - Inspect every generated image visually before uploading. If Chinese/non-Latin text in an infographic has garbled
    strokes or spelling errors, either regenerate with simpler, shorter labels or switch to a text-free editorial
    illustration paired with a native editable SVG diagram (where typography is 100% crisp!).
  - Upload via `upload`, insert `![caption](blob/<id>)`, and state transparently in the caption that it is an
    AI-generated illustration/infographic (`*图 X：核心框架概念图（基于访谈内容生成的编辑插图）*`).
