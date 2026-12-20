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

Before picking timestamps, **scout 2–3 quick frames across the video** (e.g. ~10%, ~40%, ~75% of duration) to see
whether the video shows **PPT slides, keynote decks, live UI/code demos, or whiteboards**. Prioritize by information
value:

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
   - 1–3 well-framed speaker close-ups or stage shots at major topic turns or emotional inflection points.
   - Keep slide-free studio podcasts to **2–4 total screenshots**; never spam repetitive talking-head stills.

### How to extract crisp 1080p frames in seconds

- **Method A (Fastest — direct stream URL via `yt-dlp -g` + `ffmpeg -ss`, no full download):**
  ```bash
  STREAM_URL=$(yt-dlp -f 'bestvideo[height<=1080][ext=mp4]/best[height<=1080][ext=mp4]/bestvideo[height<=1080]/best' -g '<youtube-url>' | head -n 1)
  # Grab 2–3 nearby candidates around target timestamp T (e.g. T-2, T, T+2) in ~1–2s each:
  ffmpeg -y -loglevel error -ss 580 -i "$STREAM_URL" -frames:v 1 -q:v 2 frame_580.jpg
  ```
  Putting `-ss` **before** `-i` uses HTTP range requests to jump straight to the keyframe without downloading the video.
  If a single stream URL expires during a long session, re-run `yt-dlp -g`.
- **Method B (Headless browser embed fallback):** If `yt-dlp -g` is throttled or fails on a video, open
  `https://www.youtube.com/embed/<ID>?start=<T>&autoplay=1&mute=1&controls=0&cc_load_policy=0&iv_load_policy=3` at
  `1920×1080` with an HTTPS referer, wait for playback, inject CSS hiding everything except `video`, pause, seek
  `video.currentTime = <T>`, wait for `seeked` + `readyState >= 2`, and screenshot the `<video>` element.
- **Method C (Local video or BaoCut):** Use `ffmpeg -y -loglevel error -ss <T> -i '<local-file>' -frames:v 1 -q:v 2 out.jpg`
  (or `baocut videos frames` when working from a BaoCut project).

### Mandatory visual QA on every screenshot

**Never upload a screenshot sight unseen.** Always inspect the extracted `.jpg`/`.png` with your image-reading tool:

- Reject closed eyes, mid-blink, harsh motion blur, black transition frames, mid-fade slides, mid-animation lower-third
  graphics, or awkward mid-syllable expressions — grab `T-2s` or `T+2s` and pick the clearest frame.
- **Trim mismatched burned-in subtitles non-destructively:** If a video burns hardcoded subtitles at the bottom edge in
  a *different* language than the user's preferred `language` (and cropping does not cut off slide content), apply Docs'
  non-destructive `crop` on the `<media>` char id (e.g., `dims: {w: 1920, h: 1080}, crop: {x: 0, y: 0, w: 1, h: 0.85},
  align: "center"`). Readers get a clean editorial frame and can still adjust the crop inside Docs.
- For slides/demos, confirm text on the slide is legible and unobstructed.
- **Upload & caption cleanly (use Docs `figure` blocks!):**
  - Docs `upload` prints `/_blob/<id>`; in Markdown, always strip the leading `/_` and write **`![Descriptive alt text](blob/<id>)`** (never `/_blob/<id>`!).
  - Place a plain, concise caption paragraph right below the image (with clickable timestamp link, e.g., `图 1：...（[09:55](https://www.youtube.com/watch?v=ID&t=595s)）`), then wrap the image paragraph and caption paragraph together using Docs' `wrap` op (`{"op": "wrap", "target": {"kind": "blocks", "ids": ["<imgBlockId>", "<captionBlockId>"]}, "in": {"type": "figure"}}`). Wrapping in `figure` gives uploaded screenshots and infographics the same refined, muted caption typography as native Docs charts and keeps image + caption locked together across exports!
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

### SVG diagram craft rules (avoid ugly or clipped diagrams!)

- Match the diagram's geometry to the actual idea (horizontal evolution timeline, side-by-side before/after comparison,
  2×2 matrix, layered stack, converging funnel) — never stamp every concept into the same generic 3-box chain.
- **Strict Docs widget chart label budgets (prevent validation errors & ellipsis!):**
  - `definition.title` MUST be **<= 40 characters** (Docs rejects longer chart titles into `staged-with-errors`!).
  - Keep horizontal bar category labels **<= 12 Latin characters** (or **<= 9 CJK characters**) so Docs does not
    chop them with `...` on the axis! Put any longer context in the embed `caption` or surrounding prose.
  - **No title/note/caption triple-redundancy:** Put the crisp finding in `definition.title` and concise scope/source
    context in `caption` (or `note`, not both repeating the title!).
- **SVG text width math (especially for CJK!):** Size the canvas generously for the `760`-unit text column width (`24px` outer padding, `14–16px` headings, `12px` body labels, `20px` line height, explicit `<tspan>` line breaks). Prefer **2–3 columns** (`width="224"`–`"340"`) or **2×2 grids** so labels breathe cleanly. If using a 4-column row (`width="160"`), keep each line to **<= 10–11 CJK characters** (or `<= 20` Latin characters) at `font-size="11.5"` so text never crowds or clips box borders!
- Use a restrained, editorial color palette (e.g., warm neutral `#faf9f6` / `#edf1f6` surface, deep slate `#182334` text, 1–2 muted accents like `#1d4ed8` blue + `#c2410c` terracotta or `#047857` forest green — never garish neon).
- Check `outcome: "published"` on the batch response and inspect the rendered diagram screenshot whenever Chrome is available.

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
