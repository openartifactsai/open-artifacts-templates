# Structured transcript craft

Step 4 of the workflow, for the **Transcript** tab in `both` and `transcript` mode. It is written before the highlights,
because they are written from it.

## The goal

The reader wants the **complete intellectual record** of the conversation in a form that reads like an edited feature
interview or a published lecture: **not** a subtitle dump full of "um, yeah, you know", and **not** a summary that
throws away stories, humor, numbers and the back-and-forth. It should feel like the front row, in a fraction of the
time, with every chapter one click from the original moment.

## Write in parts, and measure

A long transcript written in one go gets thinner without anyone noticing: over real docs, a 90-minute episode often came
out no longer than a 40-minute one. So:

1. **10–15 minutes of the source per `update`**: two or three short chapters, or one long one. Never the whole tab.
2. **Read those lines of `source.txt` again right before writing them**, and go through them turn by turn. Notes and
   memory keep the claims and lose the rest.
3. **Keep what goes missing first:** the follow-up question, the objection and how it was answered, the second example,
   the number inside a story, the "it depends", the aside that shows who they are.
4. **Bold the points of each part before you send it** (`SKILL.md`, Bold carries the points), as many as it
   has. This fades along a long transcript, so give the last chapter the same care as the first.
5. **Measure when the last chapter is in** (`coverage`, `reference/review.md`, Pass 1): it gives the words kept per
   words said for each chapter. English into Chinese, a fair edit keeps about 1.1 to 1.6 characters a word and never
   under 0.9; in one language, never under 60% of the words, since only fillers and repeats go.
6. A chapter it flags is read again beside its source, and what is missing goes back in its place. Never pad.

**Condensed on purpose** (the person asked for a short version): say so in the card (`精简实录` / `condensed transcript`)
and give `coverage` the lower `floor`. Without that word, the tab is taken for the whole conversation.

## Opening overview (written last, on by default)

Unless `transcript_intro` is turned off, **3–5 short paragraphs** (no heading) stand between the opening still (the card,
when there is none) and the ` ```toc ``` ` block. Leave them `pending` until the Highlights tab is finished (step 6),
then write them **from it**:

1. **Background (1 paragraph):** who speaks, on what occasion, and the question that drives the conversation.
2. **What it comes to (1–3 paragraphs):** the finished highlights in short, in the same order, names and numbers, with
   **bold** on the sharpest claims. Nothing here that the Highlights do not say. Prose only: no table, list or figure.
   In `transcript` mode there are no highlights: read the finished chapters through and take the 2–4 things most worth
   keeping.
3. **Into the transcript (1 paragraph):** how the chapters below are organized and what they keep (demos, slides,
   questions from the room), in the words the measurement allows.

The tab then stands on its own when shared or exported.

## Fidelity vs. readability

- **Preserve everything of substance:** Every argument, concrete story, anecdote, number, caveat, disagreement, humor
  beat and Q&A exchange stays in the transcript, to the last minute. Only what is not the conversation goes (a sponsor's
  message, a trailer: `reference/speakers-and-sources.md`, 1.7), and the note at the end says so.
- **Clean oral friction:** Remove filler words (`um`, `uh`, `like`, `you know`, `就是说`, `然后那个`), false starts,
  word repetitions, stammering and ASR transcription errors (especially mangled names, product names and technical
  acronyms: `notes.md` has their right form).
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
- **Preserve bilingual key terms naturally** on first appearance when helpful (`长程规划（Long-horizon Planning）`,
  `氛围编程（Vibe Coding）`).

## Weaving visuals into a long transcript

A long tab of text alone tires readers, and all the pictures in Chapter 1 leave the rest dry. Spread them over the whole
episode, each beside the passage it belongs to (how many, and how to capture them: `reference/visuals-and-media.md`).

- **Slides and demos**: every substantive one, fully shown, beside the paragraphs that discuss it. Capture a chapter's
  frames **before** writing the chapter: the slide often holds the exact command, path, number or name behind "this one
  here", which then goes into the text.
- **Stills** of a talk without slides: the opening still is under the card already; 0–2 more, at a turn of the talk.
- **Drawings and charts** come from step 5: those of the Highlights are embedded here too, beside the passage that makes
  the point. Add 0–2 of the transcript's own, for a passage with a shape that no highlight covers. Where the speaker
  shows a good slide of the same thing, the slide is enough.
- **Comparison tables** for 3+ rules, principles or modes the speaker lists, at the start or end of that chapter,
  without changing a spoken detail.
- Each picture and its caption go in one `<figure>`, with a clickable `[MM:SS]`, numbered in reading order.
