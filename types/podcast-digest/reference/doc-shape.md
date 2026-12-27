# Document layout & multi-tab architecture

There is no starter file: create the doc with the `docs` type's `create` call (skeleton first with `pending` blocks,
then fill section by section).

**When you read the transcript with `import`, the doc exists already and `create` is refused (`exists`):** make the same tabs with
one `batch` that also deletes the source tab. `SKILL.md`, "A file only `import` can read", has it ready to copy.

## Multi-tab birth skeleton (`both` mode)

When creating a multi-tab doc (`Highlights` + `Transcript`, optionally + `People & terms`), create the tabs in the
initial `batch`, rename Tab 1 (`$lid:f`) to its real name, and set `["display", "tabsLocation"]` to `"left"` so the
tab sidebar is immediately visible on the page.

Example (Simplified Chinese output — localize every tab name and label to the target `language`):

```json
{
  "name": "Cursor CEO 深度访谈：超越代码、超级智能体与产品品位",
  "doc": {
    "markdown": "# Cursor CEO 深度访谈：超越代码、超级智能体与产品品位\n\n![Cursor CEO: Going Beyond Code](https://www.youtube.com/watch?v=oOylEw3tPQ8)\n\n> **原视频**：[Cursor CEO: Going Beyond Code（YouTube · 37:29）](https://www.youtube.com/watch?v=oOylEw3tPQ8) · 发布于 <?oa block pubdate?>\n>\n> **嘉宾与主持**：Michael Truell（Cursor / Anysphere 联合创始人兼 CEO）｜主持：Garry Tan（Y Combinator CEO）\n>\n> **章节直达**：[00:00 开场](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=0s) · [03:40 Vibe Coding 隐忧](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=220s) · [09:40 为何品位依然重要](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=580s) · [13:30 创业起点与放弃 CAD](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=810s) · [31:00 早期招聘与护城河](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=1860s)\n>\n> **导读说明**：本标签页为精华摘要；完整分章节对话实录见 <?oa block transcriptTab?>，人物与术语对照见 <?oa block glossaryTab?>。原视频为英文，本文以简体中文撰写。\n\n<?oa block opening?>\n\n<?oa block h1?>\n\n<?oa block h2?>\n\n<?oa block h3?>\n\n<?oa block closing?>",
    "blocks": {
      "pubdate": { "type": "date", "value": "2025-05-14" },
      "transcriptTab": { "type": "mention", "ref": "file/$lid:transcript" },
      "glossaryTab": { "type": "mention", "ref": "file/$lid:glossary" },
      "opening": { "type": "pending", "intent": "Opening: the core thesis and why it matters to the reader" },
      "h1": { "type": "pending", "intent": "Highlight 1 with its drawing" },
      "h2": { "type": "pending", "intent": "Highlight 2 with evidence and a drawing or chart" },
      "h3": { "type": "pending", "intent": "Highlight 3" },
      "closing": { "type": "pending", "intent": "Also in the episode + source credit + timed footnotes" }
    }
  },
  "batch": [
    { "$lid": "transcript", "verb": "create", "object": "file", "payload": { "name": "精编文稿" } },
    {
      "verb": "create",
      "object": "node",
      "payload": {
        "parent": { "object": "file", "id": "$lid:transcript" },
        "markdown": "# Cursor CEO 深度访谈实录：从放弃 CAD 到重塑软件工程\n\n![Cursor CEO: Going Beyond Code](https://www.youtube.com/watch?v=oOylEw3tPQ8)\n\n> **原视频**：[Cursor CEO: Going Beyond Code（YouTube · 37:29）](https://www.youtube.com/watch?v=oOylEw3tPQ8) · 发布于 <?oa block tdate?>\n>\n> **对话嘉宾**：Garry Tan（Y Combinator 总裁兼 CEO，主持）× Michael Truell（Anysphere / Cursor 联合创始人兼 CEO）\n>\n> **阅读说明**：按主题章节与发言人精编的完整实录（译自英文原声），保留一手细节与表达张力，剔除口语冗余与转写错漏；要点提炼见 <?oa block digestTab?>。\n\n<?oa block tintro?>\n\n```toc\n```\n\n<?oa block c1?>\n\n<?oa block c2?>\n\n<?oa block c3?>\n\n<?oa block c4?>",
        "blocks": {
          "tdate": { "type": "date", "value": "2025-05-14" },
          "digestTab": { "type": "mention", "ref": "file/$lid:f" },
          "tintro": { "type": "pending", "intent": "Opening overview (3–5 paragraphs): background, condensed takeaways, and lead-in to the full transcript (omit when transcript_intro is off)" },
          "c1": { "type": "pending", "intent": "Chapter 1: Going beyond code & the limits of vibe coding" },
          "c2": { "type": "pending", "intent": "Chapter 2: Superhuman agent bottlenecks & why taste matters" },
          "c3": { "type": "pending", "intent": "Chapter 3: Origin story — abandoning CAD & pivoting to Cursor" },
          "c4": { "type": "pending", "intent": "Chapter 4: Early hiring, hacker culture & AI coding moats" }
        }
      }
    },
    { "$lid": "glossary", "verb": "create", "object": "file", "payload": { "name": "人物与术语" } },
    {
      "verb": "create",
      "object": "node",
      "payload": {
        "parent": { "object": "file", "id": "$lid:glossary" },
        "markdown": "# 人物、公司与术语对照\n\n<?oa block g1?>",
        "blocks": {
          "g1": { "type": "pending", "intent": "Verified speaker bios, mentioned companies/products and plain-language glossary" }
        }
      }
    },
    {
      "verb": "update",
      "ref": { "object": "project", "id": "$lid:p" },
      "payload": {
        "kind": "patch",
        "patch": [
          { "op": "set", "path": ["tabs", "$lid:f", "name"], "value": "精华摘要" },
          { "op": "set", "path": ["display", "tabsLocation"], "value": "left" }
        ]
      }
    }
  ]
}
```

> **Note on lines inside the card:** Give each field of the metadata card a paragraph of its own, with an empty `>` line between
> them (`\n>\n> ` in JSON): they stay one card. Don't end lines with a backslash: one too many shows as a stray `\` in the doc.
>
> **Tab naming:** Always rename the first tab (`$lid:f`) to its real localized name (`精华摘要` / `精编文稿` or
> `Highlights` / `Transcript`) — even in single-tab mode — rather than leaving bare `Tab 1`. Turn on
> `["display", "tabsLocation"] = "left"` whenever the doc has 2+ tabs.
>
> **Host-aware skeleton rhythm:** When the host opens the page live right away, create the `pending` skeleton first and
> fill section by section so the reader watches it grow. When the host only opens after the first write (or in quiet
> batch runs), you can include Tab 1's opening directly in `create` while keeping later sections as `pending` blocks so
> the first visible view is already readable without an extra empty round-trip.

## Anatomy of each tab

### Opening header (shared across Highlights and Transcript tabs)

1. **Title (`#` H1):** An editorial headline stating the episode's real thesis — never bare `"Podcast summary"` or raw
   YouTube clickbait. Matches the doc's `name` on Tab 1.
2. **YouTube video embed** (whenever the source is a YouTube URL):
   - Place `![<Original Video Title>](https://www.youtube.com/watch?v=<ID>)` directly under the H1 on its own line.
   - Docs renders an inline playable YouTube player automatically — **never clip or re-encode the video**.
   - If the source is a non-YouTube URL or an uploaded `.srt`/transcript file with no YouTube URL, omit the video
     embed and put the episode link (if any) in the metadata card. A file or pasted text has no link: name the show and
     the episode as plain text, and never make an address up.
   - **An episode page without a video keeps its cover:** the page's `og:image` or `twitter:image`, else the feed's
     `<itunes:image>` (the episode's before the show's). Download it, look at it, `upload` it and put it once, right under the
     metadata card, with the show's name in its alt text: `![Cover of <show>](blob/<id>)`. Leave out a site's logo or default card.
3. **Opening metadata card** (one compact blockquote right below the video, or below the title when there is none):
   - **Highlights tab metadata card (keep compact: 3–4 lines):** Show/episode link + duration + `date` chip, verified speakers, and a 1-line reading note with `mention` chip links to companion tabs. Keeping Tab 1's metadata card tight brings the opening paragraph right above the fold. Put the full clickable chapter-jump bar (`&t=Xs`) on the **Transcript** tab (or include only 4–5 core jumps when `digest` is the sole tab).
- **Transcript tab metadata card:** Source link + duration + `date` chip, speakers, 4–7 clickable `&t=<seconds>s` chapter jump links, and a 1-line reading note with cross-tab `mention` chip back to `Highlights`.
4. **Automatic Table of Contents** (on the Structured Transcript tab, and on any long tab with 4+ sections):
   - Place an empty fenced ` ```toc ``` ` block right under the metadata card. Docs automatically builds and updates a
     clickable hierarchical outline from H2/H3 headings — never hand-write a manual bullet list of headings.

### Tab 1: Highlights Digest (`Highlights` / `精华摘要`)

1. Header (Title + YouTube embed + Metadata card).
2. **Opening** (2–3 crisp, idiomatic paragraphs, no heading): lead with what is most worth keeping and how it touches the reader, with restrained `**bold**` emphasis on the core thesis.
3. **One `##` section per highlight** (2–4 highlights, ordered by reader value, headings stating conclusions).
   Use restrained `**bold**` emphasis on 1–2 key takeaway clauses per section (prefer `**bold**` over yellow `==highlight==`), switch to a compact bold-lead bullet list for 3+ parallel measures/items, surface 1–2 standout speaker quotes as blockquotes (`>`), and place one or two drawings per section where a point has a shape (4–6 across a `standard` tab, every one in a different form with few words: `reference/diagram-forms.md`), native Docs charts for real series, plus at most 1 establishing still.
4. **`## Also in the episode`** (`## 节目里还聊到`, 3–4 sentences, only when worthwhile).
5. **Rule (`---`) + Source credit** in italics: show, episode, date, host/guests, what is directly quoted vs
   paraphrased, and translation note if cross-language.
6. **Footnotes (`[^1]`)** for timed quotations: keep each `[^n]` mark and its `[^n]: ...` definition inside the same
   `update` call (or the same op) so they pair cleanly by label, and verify zero footnote warnings via Docs `check`.

### Tab 2 (or sole tab in `transcript` mode): Structured Transcript (`Transcript` / `精编文稿`)

1. Header (Title + YouTube embed + Metadata card with clickable `&t=Xs` chapter jumps).
2. **Opening overview (`transcript_intro`, on by default — omit when explicitly turned off):** 3–5 tight, idiomatic paragraphs directly beneath the metadata card and above ` ```toc ``` ` (no heading). Briefly introduce the episode's context and speakers, distill the core takeaways from the Highlights Digest (or from the full episode in `transcript`-only mode), and end with one clean transition paragraph introducing the chaptered transcript below so this tab also reads cleanly on its own when shared or exported.
3. Automatic ` ```toc ``` ` block.
4. **Hierarchical chapters (`##` major chapters, `###` sub-sections for long episodes > 25 min)**:
   - Major chapters (`## 第一章 · ...` / `## Chapter 1: ...` or crisp themed `##` headings with start timestamp link,
     e.g. `## 1. Beyond the chat box ([01:00](https://www.youtube.com/watch?v=ID&t=60s))` or timestamp right under
     the heading). Note: keep heading text clean so `toc` stays crisp — put clickable jump links in the metadata card
     and/or a short italic timestamp line under each `##` chapter heading (`*本节对应原视频 [08:08](...&t=488s) – [25:46](...&t=1546s)*`).
   - Speaker-attributed paragraphs (`**Speaker (Role):** ...` on first appearance, `**Speaker:** ...` thereafter; or
     fluent first-person monologue chapters for solo lectures switching to explicit speaker labels for roundtable/Q&A).
   - Inline **video screenshots** (written in one step with `<figure>` + `![alt](blob/<id>)` + `<figcaption>` carrying
     the clickable timestamp link), **editable SVG diagrams**, **native Docs charts**, and **comparison tables** placed
     right where the speaker introduces a framework, milestone or data point.
5. **Rule (`---`) + Source & editorial note** in italics at the end.

### Tab 3 (optional / `deep`): People & terms (`People & terms` / `人物与术语`)

Two clean tables covering only people, organizations, products and terms actually discussed in the episode:

| Name | Who they are | Role in this episode |
| --- | --- | --- |
| Michael Truell | Co-founder & CEO of Anysphere (maker of Cursor) | Guest; shares Cursor's origin story and view of post-code software |

| Term / Reference | Plain-language explanation |
| --- | --- |
| Vibe coding | Building software by prompting an AI without reading or verifying the underlying code |

## Localized typography & conventions

- **Simplified Chinese (`zh-CN`)**:
  - Full-width Chinese punctuation (`，。：；“”（）`), a single space between Chinese characters and Latin letters or digits (`ARR 逼近 5000 万美元`, `Claude 3.7`).
  - Keep people, company and product names in the form Chinese readers use (`Cursor`, `Garry Tan`, `Y Combinator`, `Anthropic`); never invent awkward Chinese transliterations.
  - Localize tab names (`精华摘要`, `精编文稿`, `人物与术语`), figure labels (`图 1：...`), source credits (`*来源：...*`), and footnotes (`[^1]: 见原视频 05:46（译自英文原话）。`).
- **English (`en`)**:
  - Standard English punctuation, sentence-case headings, localized tab names (`Highlights`, `Transcript`, `People & terms`), figure labels (`Figure 1: ...`), and source notes (`*Source: ...*`).
- **Other target languages (`ja`, `ko`, `es`, `fr`, `de`, `pt`, `zh-TW`)**:
  - Follow each language's native punctuation, spacing and idiomatic register throughout every tab, diagram label and caption.
