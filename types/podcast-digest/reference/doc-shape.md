# Document layout

There is no starter file. Steps 3 and 6 of the workflow: the skeleton first, and at the end what had to wait.

**When you read the transcript with `import`, the doc exists already and `create` is refused (`exists`):** make the same tabs with
one `batch` that also deletes the source tab. `SKILL.md`, "A file only `import` can read", has it ready to copy.

## The skeleton (`both` mode)

One `create`: every tab, the video, the cards, the opening still and a `pending` block for each section. The titles are
**working titles** (guest and show). A `pending` block's `intent` is shown on the page, so write it in the doc's language
and say **what the section waits for**; whoever carries on later reads the order of work from it. Simplified Chinese
here; every name and label goes into the doc's own language.

```json
{
  "name": "Cursor CEO 访谈",
  "doc": {
    "markdown": "# Cursor CEO 访谈\n\n![Cursor CEO: Going Beyond Code](https://www.youtube.com/watch?v=oOylEw3tPQ8)\n\n> **原视频**：[Cursor CEO: Going Beyond Code（YouTube · 37:29）](https://www.youtube.com/watch?v=oOylEw3tPQ8) · 发布于 <?oa block pubdate?>\n>\n> **嘉宾**：Michael Truell（Cursor 联合创始人兼 CEO）｜主持：Garry Tan（Y Combinator CEO）\n>\n> **阅读说明**：这里是精华摘要，完整对话见 <?oa block transcriptTab?>，人物与术语见 <?oa block glossaryTab?>。原节目为英文。\n\n<figure>\n![Garry Tan 与 Michael Truell 在演播室对谈](blob/<id>)\n<figcaption>左起：Garry Tan（主持）、Michael Truell（Cursor CEO）（[01:20](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=80s)）</figcaption>\n</figure>\n\n<?oa block opening?>\n\n<?oa block highlights?>\n\n<?oa block closing?>",
    "blocks": {
      "pubdate": { "type": "date", "value": "2025-05-14" },
      "transcriptTab": { "type": "mention", "ref": "file/$lid:transcript" },
      "glossaryTab": { "type": "mention", "ref": "file/$lid:glossary" },
      "opening": { "type": "pending", "intent": "开头：等各条要点写完后再写" },
      "highlights": { "type": "pending", "intent": "2–4 条要点和配图：等精编文稿写完并核对后再选" },
      "closing": { "type": "pending", "intent": "节目里还聊到、来源和脚注：最后补上" }
    }
  },
  "batch": [
    { "$lid": "transcript", "verb": "create", "object": "file", "payload": { "name": "精编文稿" } },
    {
      "verb": "create",
      "object": "node",
      "payload": {
        "parent": { "object": "file", "id": "$lid:transcript" },
        "markdown": "# Cursor CEO 访谈文稿\n\n![Cursor CEO: Going Beyond Code](https://www.youtube.com/watch?v=oOylEw3tPQ8)\n\n> **原视频**：[Cursor CEO: Going Beyond Code（YouTube · 37:29）](https://www.youtube.com/watch?v=oOylEw3tPQ8) · 发布于 <?oa block tdate?>\n>\n> **对话**：Garry Tan（主持，Y Combinator CEO）、Michael Truell（Cursor 联合创始人兼 CEO）\n>\n> **章节直达**：正文完成后补上\n>\n> **阅读说明**：按章节和发言人整理，译自英文。要点见 <?oa block digestTab?>。\n\n<figure>\n![Garry Tan 与 Michael Truell 在演播室对谈](blob/<id>)\n<figcaption>左起：Garry Tan（主持）、Michael Truell（Cursor CEO）（[01:20](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=80s)）</figcaption>\n</figure>\n\n<?oa block tintro?>\n\n```toc\n```\n\n<?oa block c1?>\n\n<?oa block c2?>\n\n<?oa block c3?>\n\n<?oa block c4?>\n\n<?oa block tclosing?>",
        "blocks": {
          "tdate": { "type": "date", "value": "2025-05-14" },
          "digestTab": { "type": "mention", "ref": "file/$lid:f" },
          "tintro": { "type": "pending", "intent": "开头导读，3–5 段：等精华摘要写完后，从里面提炼" },
          "c1": { "type": "pending", "intent": "第一章 00:00–09:40：代码之外，氛围编程的局限" },
          "c2": { "type": "pending", "intent": "第二章 09:40–13:30：智能体的瓶颈，品味为什么重要" },
          "c3": { "type": "pending", "intent": "第三章 13:30–24:30：从放弃 CAD 到做 Cursor" },
          "c4": { "type": "pending", "intent": "第四章 24:30–37:29：早期招聘和护城河" },
          "tclosing": { "type": "pending", "intent": "来源、未收录的时段：最后补上" }
        }
      }
    },
    { "$lid": "glossary", "verb": "create", "object": "file", "payload": { "name": "人物与术语" } },
    {
      "verb": "create",
      "object": "node",
      "payload": {
        "parent": { "object": "file", "id": "$lid:glossary" },
        "markdown": "# 人物与术语\n\n<?oa block g1?>",
        "blocks": { "g1": { "type": "pending", "intent": "核实过的人名、公司和术语：最先写" } }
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

- **The opening still** (`reference/visuals-and-media.md`, 2) is captured and cropped before this call. `upload` works
  before the doc exists; it answers `/_blob/<id>`, written here as `blob/<id>`, the same one in both tabs. No frame yet: a
  `pending` block there ("开场画面：主持人和嘉宾"), filled as soon as you have it. Nobody on screen: leave the figure out.
- **`transcript` mode** has no Highlights tab: the transcript is the first tab, renamed the same way. **`digest` mode**
  has only the first one, with 4–5 chapter jumps in its card. Leave out a tab's mention with the tab.
- **Lines of the card:** each field is a paragraph of its own with an empty `>` line between (`\n>\n> ` in JSON). Don't
  end lines with a backslash: one too many shows as a stray `\` in the doc.
- When the host opens the page only after the first write, this one call is that write: the person sees the card, the
  video, the people and the plan at once.

## The order of work

| Order | What | From |
| --- | --- | --- |
| 1 | `People & terms` | `notes.md` |
| 2 | Transcript, chapter by chapter, with its slides and stills | `source.txt` |
| 3 | Highlights, section by section, with the drawings (also placed in the transcript) | the finished Transcript tab |
| 4 | The opening of the Highlights | its finished sections |
| 5 | The opening of the Transcript | the finished Highlights |
| 6 | Titles, the doc's name, chapter jumps, source lines, what was left out | all of it |

## Filling in what waited

The placeholder words in the card and the working title are found by their text and replaced; nothing is written again. This is an `update` (`args: {call: <this object>}`):

```json
{
  "ref": { "object": "node", "id": "<transcript tab id>" },
  "payload": {
    "ops": [
      {
        "op": "replace",
        "target": { "kind": "find", "text": "正文完成后补上" },
        "source": {
          "markdown": "[00:00 代码之外](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=0s) · [09:40 品味为什么重要](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=580s) · [13:30 从放弃 CAD 到做 Cursor](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=810s) · [24:30 早期招聘和护城河](https://www.youtube.com/watch?v=oOylEw3tPQ8&t=1470s)"
        }
      },
      {
        "op": "replace",
        "target": { "kind": "find", "text": "Cursor CEO 访谈文稿" },
        "source": { "text": "Cursor CEO 访谈文稿：代码写得越快，品味越值钱" }
      }
    ]
  }
}
```

The doc's name goes in a `batch`, with the same words as the Highlights title:

```json
{
  "batch": [
    {
      "verb": "update",
      "ref": { "object": "project", "id": "$lid:p" },
      "payload": { "kind": "patch", "patch": [{ "op": "set", "path": ["name"], "value": "写代码越来越容易，知道该做什么越来越难" }] }
    }
  ]
}
```

No `pending` block and no placeholder is left when you finish (`check` counts the first; search for the second).

## What each tab holds

### The header (Highlights and Transcript)

1. **Title (`#`):** the episode's real point, as a headline. Never "Podcast summary" or the video's clickbait. It is
   written last, and the doc's name says the same.
2. **The YouTube video**, whenever there is one: `![<original title>](https://www.youtube.com/watch?v=<ID>)` on a line of
   its own. Docs plays it in place; never clip or upload it.
   - For another address, or a file, leave the video out and put the episode's link in the card. A file or pasted text
     has no link: name the show and the episode as plain text, and never make an address up.
   - **An episode page without a video keeps its cover:** the page's `og:image` or `twitter:image`, else the feed's
     `<itunes:image>` (the episode's before the show's). Download it, look at it, `upload` it and put it once, right under
     the card, with the show's name in its alt text: `![Cover of <show>](blob/<id>)`. Leave out a site's logo or default card.
3. **The card**, one quote block:
   - *Highlights* (3 lines, so that the people and the opening come soon): episode link, length and date chip; speakers;
     a reading note with mention chips to the other tabs.
   - *Transcript*: the same, and 4–7 chapter jumps with `&t=<seconds>s`.
4. **The opening still**, right under the card, whenever the video shows the people: who is talking, named from left to
   right in the caption (`reference/visuals-and-media.md`, 2).

### Highlights (`精华摘要`)

1. Header.
2. **Opening**, 2–3 short paragraphs without a heading.
3. **One `##` section per highlight**, 2–4, the most valuable first, each heading a conclusion, with its drawings.
4. **`## Also in the episode`** (`## 节目里还聊到`), 3–4 sentences, only when worth it.
5. **`---` and the source line** in italics: show, episode, date, speakers, what is quoted and what is paraphrased, and
   that it was translated.
6. **Footnotes** for timed quotations.

How to write them: `reference/highlights.md`.

### Transcript (`精编文稿`)

1. Header.
2. **Opening overview**, 3–5 paragraphs without a heading (unless turned off).
3. An empty ` ```toc ``` ` block: Docs lists the headings itself. Never write that list by hand.
4. **Chapters**: `##`, with `###` inside for an episode over ~25 minutes. The heading is clean text; the line under it
   gives its time with a link: `*本节对应原视频 [08:08](…&t=488s) – [25:46](…&t=1546s)*`. `coverage` reads the start of
   each chapter from that line, so every `##` has one.
5. **`---` and the note** in italics: source, how it was edited, minutes left out.

How to write them: `reference/transcript-editing.md`.

### People & terms (`人物与术语`)

Two tables, only of what the episode really talks about:

| Name | Who they are | Role in this episode |
| --- | --- | --- |
| Michael Truell | Co-founder & CEO of Anysphere (maker of Cursor) | Guest; tells how Cursor began |

| Term | In plain words |
| --- | --- |
| Vibe coding | Building software by prompting an AI without reading the code it writes |

## Typography by language

The person's own writing rules come before these.

- **Simplified Chinese (`zh-CN`)**:
  - Full-width Chinese punctuation (`，。：；“”（）`), a single space between Chinese characters and Latin letters or digits (`ARR 逼近 5000 万美元`, `Claude 3.7`).
  - Keep people, company and product names in the form Chinese readers use (`Cursor`, `Garry Tan`, `Y Combinator`, `Anthropic`); never invent awkward Chinese transliterations.
  - Localize tab names (`精华摘要`, `精编文稿`, `人物与术语`), figure labels (`图 1：...`), source credits (`*来源：...*`), and footnotes (`[^1]: 见原视频 05:46（译自英文原话）。`).
- **English (`en`)**:
  - Standard English punctuation, sentence-case headings, localized tab names (`Highlights`, `Transcript`, `People & terms`), figure labels (`Figure 1: ...`), and source notes (`*Source: ...*`).
- **Other target languages (`ja`, `ko`, `es`, `fr`, `de`, `pt`, `zh-TW`)**:
  - Follow each language's native punctuation, spacing and idiomatic register throughout every tab, diagram label and caption.
