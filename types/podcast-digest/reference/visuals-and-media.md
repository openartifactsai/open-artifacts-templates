# Visuals, video screenshots, charts & illustrations

Rich, purposeful visuals make a podcast doc dramatically easier to read, scan and share — without turning it into a
cluttered slideshow. Every visual must earn its place by showing something words alone convey worse. The budgets below
are what a normal episode supports; one with few passages that have a shape gets fewer, never filler.

## Visual budget by `visuals` setting

| `visuals` option | What to include |
| --- | --- |
| **`Minimal (video embed & tables only)`** | Embedded YouTube player at top (when YouTube URL) + Markdown comparison tables where helpful. No frame capture, no widget charts, no AI images. |
| **`Screenshots + diagrams & charts`** *(auto)* | The video + **screenshots** (the **opening still** of the people under every card; then **0–2** more for a talk without slides; **every substantive slide, with no cap** for lectures, keynotes and demos) + **drawings and charts**: **4–6 in the Highlights at `standard` depth** (`brief` 2–3, `deep` 5–8), the same ones again beside their passages in the Transcript, and **0–2 more** that only the Transcript needs (2–4 when it is the only tab) + tables where helpful. |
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

The inventory is made in step 2 of the workflow; the frames of a chapter are captured and looked at **before that
chapter is written**. No frame comes from the minutes `notes.md` marks as a sponsor's.

> **Permission note for installed templates:** As with transcript fetching, if this template is installed and your
> session restricts running shell commands from template instructions, tell the user what frame-capture command you
> want to run before executing it.

### The opening still: who is talking

**The people are the first picture under the card, before the first sentence**, in the Highlights and in the Transcript,
whenever the video shows them. The poster of the embedded video does not do this: it is often one face, or a headline.

- **Choose it in step 2**, from the storyboard scan below, and put it in with the first write (`reference/doc-shape.md`,
  The skeleton): the page has faces from the start.
- **What it shows**, the first of these that exists:
  1. everyone who speaks in one frame: the wide shot, the split screen of a remote call, the panel on stage;
  2. when no frame has everyone, a close-up of each, side by side in one picture;
  3. for a talk by one person, the speaker on stage, not the title slide.
- **Faces a reader would know again.** People are small in a wide shot, so crop it to them, to about 2:1: a head is at
  least an eighth of the picture's height, and sponsors' logos in the corners are gone. Crop the file before you upload
  it; the skeleton then needs no second call:
  ```bash
  # A wide shot, cropped to the people (width:height:x:y in the frame's pixels; keep it at least 1000 wide)
  ffmpeg -y -loglevel error -i frame_80.jpg -vf 'crop=1080:560:420:470' -q:v 2 opening.jpg
  # Two close-ups side by side (a square from the middle of each; crop=ih:ih:<x>:0 for someone off centre)
  ffmpeg -y -loglevel error -i host.jpg -i guest.jpg -filter_complex \
    '[0]crop=ih:ih,scale=720:720[a];[1]crop=ih:ih,scale=720:720[b];[a][b]hstack' -q:v 2 opening.jpg
  ```
- **The caption says who is who**, from left to right with their roles, and the time (two close-ups: both times):
  `左起：Garry Tan（主持）、Michael Truell（Cursor CEO）（[01:20](…&t=80s)）`. Who sits where takes two signals that agree
  (`reference/speakers-and-sources.md`, 2); when they do not, name the people without sides. It has **no figure
  number**: counting starts with the first picture in the text.
- **One upload, once in each tab.** It counts as one of the 1–3 stills, and the first chapter does not show it again.
- **None** when nobody is ever on screen (audio over a cover, a screen recording), with `Minimal`, and for text. Never
  put in a portrait from the web or a generated one instead. When the frames could not be fetched, say so at handover.

### Which moments to capture (always capture PPT/slides when present!)

Before picking timestamps, **scan the entire video fast** to detect every **PPT slide, keynote deck, embedded graphic,
live UI/code demo, or whiteboard**:

- **Storyboard (`sb1`) global scan (recommended for YouTube URLs):** `meta.json` (saved in step 1)
  lists storyboard sprite sheets (`formats` entry `sb1`, covering the whole video at ~10-second intervals in ~1–2 MB).
  Download the storyboard sheets (~2 seconds total) and inspect them visually to see every visual cut across a 1–3 hour
  episode — including brief embedded charts or diagrams that blind 3-frame sampling would miss — and locate the exact
  full-reveal timestamp before extracting 1080p frames.
- **Fallback 3-frame scout (non-YouTube or when storyboards are absent):** Grab 2–3 quick frames (~10%, ~40%, ~75% of
  duration) to check for slides/demos vs studio framing.

Prioritize by information value:

1. **PPT slides, decks, live demos, code screens & whiteboards (MANDATORY — capture completely without omissions):**
   - **Rule:** If a lecture, tech talk, workshop, or podcast shows slides/PPT or screen demos (and `visuals` is not
     `Minimal`), you **MUST** capture **every substantive content slide** — never replace slides with talking-head shots
     and never cherry-pick only a handful while skipping the rest.
   - **What to capture (COMPLETE deck coverage — NO arbitrary cap):** First inventory every slide across the full
     timeline from the storyboard or contact sheet. Capture **all** substantive content slides: every architecture
     diagram, framework, comparison matrix, workflow, live UI/code demo, benchmark chart, command/config cheat sheet,
     rule list, and takeaway checklist. For a 30–60 minute slide-heavy lecture, expect **15–35+ slides** in the
     Structured Transcript tab. Skip **only** decorative section-title dividers (e.g., a bare `"Part 3"` card), blank
     transitions, and intermediate build states.
   - **Wait for full slide reveal:** When slides animate bullet-by-bullet, grab the timestamp near the *end* of that
     slide's discussion (just before the next slide appears) so all points are visible on screen, with no fade-in blur.
   - **Slide-completeness audit:** Before finishing a slide-heavy video, cross-check your uploaded slide list against the
     full storyboard/contact-sheet inventory to verify zero substantive slides were missed.
   - **Mandatory slide-to-text cross-check (画面反查):** Every time a speaker points to the screen (`"type this"`,
     `"look at this"`, `"here on the slide"`, `"these two on the right"`, `"看右边"`, `"let me demo"`), read the
     captured slide frame with your image tool and recover the exact commands, file paths, prompts, labels, or table
     entries into the doc prose/tables right beside the screenshot so readers can copy-paste and verify them directly.
2. **More of the people (studio or stage talks without slides):**
   - After the opening still, 0–2 well-framed speaker close-ups or host reaction shots at major topic turns or emotional inflection points.
   - Keep slide-free studio podcasts to **1–3 total screenshots**, the opening still included (at most 4 in long multi-guest episodes); never spam repetitive talking-head stills — spend visual budget on richer native charts and low-text structural diagrams instead.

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
- **Method E (Only pictures can be downloaded):** YouTube keeps three frames of its own from about a quarter, half and
  three quarters of the way through, 1280×720: `https://i.ytimg.com/vi/<ID>/maxres1.jpg`, `maxres2.jpg`, `maxres3.jpg`.
  They are often close-ups, enough for an opening still. Leave the time out of the caption unless the storyboard shows it.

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
- **Visual pacing rule:** Never cluster all screenshots inside Chapter 1 and leave Chapters 2–4 as a text desert. For **slide-free studio talks**, keep screenshots restrained (at most 1 visual per sub-section; aim for 1 visual anchor every 1–2 major chapters). For **slide-heavy lectures**, follow the deck's real rhythm: place every substantive slide right beside the spoken passage that explains it, even if a dense sub-section walks through 2–3 distinct slides.

## 3. One drawing, two places

A point is drawn **once** and shown wherever it is made: in the highlight that states it, and in the transcript beside the
words it comes from. A reader of either tab gets the picture, and correcting it corrects both.

One `batch` makes the widget and both embeds (ids from your last read of each tab):

```json
{
  "batch": [
    {
      "$lid": "v",
      "verb": "create",
      "object": "node",
      "engine": "widget",
      "payload": {
        "parent": { "object": "file", "id": "<highlights tab id>" },
        "title": "<what it shows>",
        "visual": { "svg": "<svg viewBox='0 0 760 360' aria-label='…'>…</svg>" }
      }
    },
    {
      "verb": "update",
      "ref": { "object": "node", "id": "<highlights tab id>" },
      "payload": {
        "kind": "ops",
        "ops": [
          {
            "op": "insert",
            "target": { "kind": "blocks", "ids": ["<the paragraph it shows>"] },
            "side": "after",
            "source": {
              "markdown": "<?oa block g?>",
              "blocks": { "g": { "type": "embed", "ref": "node/$lid:v", "caption": "图 2：<这张图在要点里说明什么>" } }
            }
          }
        ]
      }
    },
    {
      "verb": "update",
      "ref": { "object": "node", "id": "<transcript tab id>" },
      "payload": {
        "kind": "ops",
        "ops": [
          {
            "op": "insert",
            "target": { "kind": "blocks", "ids": ["<the passage it comes from>"] },
            "side": "after",
            "source": {
              "markdown": "<?oa block g?>",
              "blocks": { "g": { "type": "embed", "ref": "node/$lid:v", "caption": "图 7：<这段对话讲到哪里>（12:40–14:10）" } }
            }
          }
        ]
      }
    }
  ]
}
```

- **Two captions, two numbers.** Figures are numbered per tab, in reading order. The caption in the Highlights says what
  the point is worth; the one in the transcript says where in the talk it is.
- A native chart is placed twice the same way. An uploaded picture is simply written in both (`![alt](blob/<id>)`).
- **Redraw it in place** (`draft` on the same widget) and both tabs change; then read both captions again.
- **The speaker's own slide comes first.** When a slide shows the same thing as well, the transcript keeps the slide, and
  the Highlights use the slide or a drawing with fewer words. Never both, side by side.
- Repeating **one** drawing in two tabs is right. Two **different** drawings with the same geometry are not.
- A Highlights tab that is deleted later leaves the drawing in the transcript.

## 4. Native Docs charts, editable SVG diagrams & tables

**Read `reference/diagram-forms.md` first.** It says which form suits which passage, how little text a drawing may carry,
and gives tested geometry for seven forms. Then read the `docs` type's `reference/charts.md`,
`reference/chart-definition.md` and `reference/diagram.md` for the calls. Every label, title, axis and caption MUST be in
the user's target `language`.

### When to use which visual

| What the episode contains | Best visual |
| --- | --- |
| A contrast, a route, a share, a position, a structure, a sequence, or an image the speaker uses | **SVG drawing** (`{"svg": "..."}`), its form chosen from `reference/diagram-forms.md`. One to three numbers may sit inside it. Give each part a `data-anchor` and each label line a `data-text-id`, so readers can edit the text or comment on that part. |
| A real series, or four or more values readers will look up or compare (two before/after pairs count) | **Native Docs `chart` widget** (`kind: "chart"` or `"stat"`). Title states the takeaway (<= 40 chars); exact numbers from the episode only — never invent data. |
| 3–6 principles, rules, strategies or trade-offs compared across clear dimensions | **Clean Markdown table** (keep to **3–4 concise columns**; avoid 5+ columns packed with long file paths or URLs that wrap mid-word in the reading column). |

### Craft rules (rich forms, few words)

- **A drawing, not a text card.** With all its text deleted, a figure must still show what is compared, where it breaks or
  which way it goes. No sentences, bullets or numbered points in boxes: they belong in the prose or a table.
- **Few words in total.** Title, labels and note together stay within about 130 CJK characters or 60 words, and a label
  within 2–8 CJK characters or 1–3 words (the full budget is in `reference/diagram-forms.md`).
- **A different form every time.** No two drawings of the doc share a geometry. Never two box-and-column diagrams.
- **True to the source.** Counts, shares and the speaker's certainty come from the transcript; anything indicative is
  labelled so in the caption.
- **Strict Docs widget chart label budgets (prevent validation errors & ellipsis!):**
  - `definition.title` MUST be **<= 40 characters** (Docs rejects longer chart titles into `staged-with-errors`!).
  - Keep horizontal bar category labels **<= 12 Latin characters** (or **<= 9 CJK characters**) so Docs does not
    chop them with `...` on the axis! Put any longer context in the embed `caption` or surrounding prose.
  - **No title/note/caption triple-redundancy:** Put the crisp finding in `definition.title` and concise scope/source
    context in `caption` (or `note`, not both repeating the title!).
- **Mandatory per-widget visual inspection (not just top-of-page snapshot!):** Check `outcome: "published"` on the batch response, AND whenever headless Chrome is available, call Docs `read` with `{"engine": "widget", "ref": {"object": "node", "id": "<widget_id>"}, "payload": {"kind": "screenshot"}}` for **each** widget to inspect the actual rendered image. Then look at the open page itself, whose fonts may differ. Redraw immediately if labels clip or touch a line, arrows collide, or a diagram looks text-heavy.

## 5. AI-generated editorial infographics & concept illustrations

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
