# Structured transcript craft

Use this guide when writing the **Structured Transcript** tab (both in `transcript` mode and as Tab 2 of `both` mode).

## The goal

The reader wants the **complete intellectual record** of the conversation in a form that reads effortlessly like an
edited feature interview or published lecture transcript — **not** a raw subtitle dump full of `"um, yeah, you know,
like"` and broken auto-caption sentences, and **not** a thin summary that throws away stories, humor, nuances,
numbers and back-and-forth exchanges.

A great structured transcript makes someone feel like they sat in the front row, while reading in a fraction of the
time and being able to click any chapter timestamp to watch the original moment.

## Opening overview (lead-in, on by default)

Unless `transcript_intro` is explicitly turned off (`false` / `no`), open the Structured Transcript tab directly beneath
the metadata card and **above** the ` ```toc ``` ` block with **3–5 crisp, idiomatic paragraphs** (no heading):

1. **Background & context (1 paragraph):** Briefly set up who is speaking, the occasion or show, and the core tension or
   question driving the conversation.
2. **Condensed key takeaways (1–3 paragraphs):** Distill the main conclusions from the Highlights Digest (or synthesize
   the episode's 2–4 core takeaways in `transcript`-only mode) with restrained `**bold**` emphasis on the sharpest
   claims. Keep it tight prose — no tables, bullet dumps, or duplicated figures.
3. **Transition into the full transcript (1 paragraph):** Briefly explain how the chaptered transcript below is organized
   (chapter count, runtime, preserved demos/slides/Q&A) and invite the reader into the full record.

This makes the Structured Transcript tab immediately self-contained when shared, published, or exported on its own. When
the user turns `transcript_intro` off, omit these paragraphs and go straight from the metadata card to ` ```toc ``` `
and Chapter 1.

## Fidelity vs. readability

- **Preserve everything of substance:** Every argument, concrete story, anecdote, number, caveat, disagreement, humor
  beat and Q&A exchange stays in the transcript. **Never silently drop the second half of a long episode.**
- **Clean oral friction:** Remove filler words (`um`, `uh`, `like`, `you know`, `就是说`, `然后那个`), false starts,
  word repetitions, stammering and ASR transcription errors (especially mangled names, product names and technical
  acronyms verified in Step 2).
- **Tighten spoken grammar without changing meaning:** Merge broken caption fragments into natural 2–4 sentence
  paragraphs. Preserve the speaker's actual degree of certainty (`I think`, `probably`, `in our experience` stay
  hedged; never inflate tentative remarks into absolutes).
- **Resolve deictics when a frame clarifies them:** If a speaker points at a slide or screen and says `"this number
  here"`, inspect the captured video frame and clarify briefly in brackets or natural phrasing so a reader understands
  what `"this"` refers to.
- **No editorializing:** Never insert your own opinions, praise (`brilliant point`), or commentary into the speaker's
  voice. If you add a brief 1-clause editorial bridge (e.g., summarizing a long audience question or explaining a
  passing acronym), keep it visibly distinct in parentheses or an editorial note (`*本节说明：...*`).

## Chapter structure

- **Start from official chapters** when the video description provides them, then group overly granular 1-minute
  markers into **4–7 major chapters (`##`)** with **sub-sections (`###`)** when the episode is longer than ~25 minutes
  (just like a published lecture book: `## Chapter 1 · ...` → `### 1.1 ...`, `### 1.2 ...`).
- **When no chapters exist**, segment cleanly at major topic shifts (every ~5–10 minutes of conversation).
- **Write informative, concrete chapter titles** that tell the reader what is actually discussed (`1.2 Why they
  abandoned a finished AI browser` or `第二章 · 超级智能体的瓶颈与“品位”护城河`), never vague labels (`Part 2`,
  `Q&A`, `Discussion`).
- **Anchor every chapter to time:** Right below each `##` chapter heading (or `###` section when helpful), include a
  clean italicized timestamp range linked to the YouTube video when available:
  `*原视频时间轴：[13:30](https://www.youtube.com/watch?v=ID&t=810s) – [24:30](https://www.youtube.com/watch?v=ID&t=1470s)*`
  Keep the heading text itself clean (no raw URLs inside headings) so the ` ```toc ``` ` table of contents stays crisp.

## Handling different episode formats

| Episode format | How to format speaker turns |
| --- | --- |
| **1-on-1 interview** (host + guest) | Start every speaker switch with `**Speaker Name:** ` (include role in parentheses on first appearance in the tab, e.g., `**Garry Tan（主持）：**` / `**Michael Truell（Cursor CEO）：**`). Break long answers into 2–4 sentence paragraphs; do NOT repeat the speaker's name on consecutive paragraphs of the same turn. |
| **Solo keynote + roundtable + Q&A** | For the continuous solo keynote, use clean first-person prose organized by chapters and sub-sections (speaker already named in metadata — no need to prefix every paragraph with their name). Switch to explicit `**Speaker (Affiliation):** ` labels as soon as a panel, moderator or audience Q&A begins (using `**Audience Q:**` / `**现场提问：**` for unnamed questioners). |
| **Multi-guest panel (3+ speakers)** | Always label every turn with `**Speaker Name:** ` and include concise affiliation/vantage on first appearance per chapter (e.g., `**姜志熹（蓝驰创投）：**`) so readers effortlessly track contrasting perspectives. |

## Translating into the user's preferred language

When the target `language` differs from the episode's spoken language:

- **Rewrite natively by meaning — never translate word-for-word:** Cross-language transcript editing is native
  rewriting based on the speaker's intended meaning, not literal sentence-by-sentence calquing. First grasp what the
  speaker is truly saying, then reorganize the phrasing naturally in the target language's own word order and idioms so
  it reads like a top magazine interview originally edited in that language (while keeping every argument, detail,
  number and level of certainty faithful). Avoid literal occupational or business-idiom translations (e.g., translating
  non-military `veteran` as `老兵` instead of `资深专家`, or `business logic was straightforward` as `生意逻辑很直接`
  instead of `做法很简单`).
- **Keep the speaker's cadence and voice** (casual vs analytical, witty vs candid) while adapting sentence structure
  and idioms naturally to the target language.
- **Bold sparingly for scannability** — bold at most 1 key punchline or core sentence per major section when it helps
  readers scan a long transcript; never bold every paragraph.
- **Preserve bilingual key terms naturally** on first appearance when helpful (`长程规划（Long-horizon Planning）`,
  `氛围编程（Vibe Coding）`).

## Weaving visuals into a long transcript

A long text-only transcript fatigues readers — and clustering every image in Chapter 1 leaves the rest of the doc dry.
Distribute visuals **evenly across the full episode arc** (`reference/visuals-and-media.md`). For slide-free studio
interviews, aim for roughly one visual anchor every 1–2 major chapters (at most one per sub-section). For slide-heavy
lectures, keynotes and demos, follow the deck's actual cadence without dropping slides:

- **Video screenshots**: insert right where a speaker shows a slide/demo or enters a major new chapter/panel.
  - **Slide-heavy talks & screen demos:** capture and place **every substantive content slide** at full reveal right
    beside the paragraph that discusses it (no arbitrary 4–8 cap and no "1 per sub-section" limit when a sub-section
    covers multiple slides; skip only decorative section-title dividers and mid-animation transitions).
  - **Slide-free studio interviews:** 1–3 (at most 4) crisp establishing or inflection stills across the full arc.
  - Write each `![alt](blob/<id>)` and its concise caption (with clickable `[MM:SS]` link) in one `<figure>` + `<figcaption>` block, numbered sequentially across the tab.
- **Comparison tables**: when a speaker enumerates 3+ rules, principles, or contrasting modes (e.g., "Four laws of AI
  product innovation"), a compact Markdown table at the start or end of that chapter gives instant visual structure
  without altering a single spoken detail.
- **Editable SVG diagrams & native Docs charts**: place 1–3 (2–4 when this is the only tab) where a picture makes what the
  speaker just explained easier to grasp. Choose the form from `reference/diagram-forms.md`, keep the words few, and
  don't repeat a figure or a form from the Highlights tab.

## Transcript quality self-check

Before finishing the Structured Transcript tab, verify:

- Does it cover the **entire episode from opening to closing** (no silent truncation of later chapters or Q&A)?
- Are **all speakers accurately identified and consistently labeled**, with ASR-garbled names fixed?
- Does the top have the **embedded YouTube player** (if YouTube URL), **metadata card with clickable `&t=Xs` chapter
  jumps**, the **3–5 paragraph opening overview** (unless `transcript_intro` was turned off), and **`toc` block**?
- Is **every single word** (headings, prose, speaker roles, tables, diagrams, captions) in the user's preferred
  `language`?
- For a cross-language episode: read on its own, does every turn sound like something the speaker would say in the
  target language (no sentence still following the source's word order), with every argument, number and hedge kept?
- Do long monologues break cleanly into readable 2–4 sentence paragraphs with natural pacing and visual anchors?
- For slide/demo videos: were **all** substantive content slides across the entire talk captured at full reveal, visually
  inspected, sequentially numbered, and placed right beside their corresponding spoken passages (skipping only decorative
  dividers and blank transitions)?
