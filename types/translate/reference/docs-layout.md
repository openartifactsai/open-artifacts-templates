# Living Doc layout & sourcing (Mode 1)

Use this guide whenever translating into a **Docs** artifact (`base: "docs"`, the default for articles, X Articles,
Substack/blog posts, essays, papers, reports, pasted text and uploaded files).

There is no starter file for `docs`: create the doc with the `docs` type's `create` call (skeleton first with `pending`
blocks, then fill section by section so the person watches it take shape).

## 1. Multi-tab & single-tab birth skeleton

Always follow these three structural rules on Docs translations:

1. **Never leave `"Tab 1"`:** Always rename the first tab (`$lid:f`) to its localized name (`译文` in Simplified
   Chinese, `Translation` in English, etc.) — even in single-tab `quick` translations.
2. **Dedicated Glossary tab (`normal` and `refined`):** Put the glossary in a second tab (`术语表` / `Glossary`) and
   set `["display", "tabsLocation"]` to `"left"` so the tab sidebar is immediately visible.
3. **Automatic Table of Contents on long articles:** Whenever the source has **4 or more `##` sections**, place an
   empty fenced ` ```toc ``` ` block right below the cover image (or credit line when there is no cover image). Docs
   generates and maintains clickable section jumps automatically — never write a manual bullet list of headings.

Example multi-tab birth skeleton (Simplified Chinese — localize every label and tab name to the target language `to`):

```json
{
  "name": "2027 年 AI 十倍加速",
  "doc": {
    "markdown": "# 2027 年 AI 十倍加速\n\n原文：[AI 10X acceleration in 2027](https://example.com/post) · 作者：Elad Gil（[@eladgil](https://x.com/eladgil)） · 发布日期：<?oa block pubdate?> · 由英文翻译（精翻） · 术语对照见 <?oa block glossaryTab?>\n\n<?oa block cover?>\n\n```toc\n```\n\n<?oa block intro?>\n\n## 第一节标题\n\n<?oa block s1?>\n\n## 第二节标题\n\n<?oa block s2?>",
    "blocks": {
      "pubdate": { "type": "date", "value": "2026-12-17" },
      "glossaryTab": { "type": "mention", "ref": "file/$lid:g" },
      "cover": { "type": "pending", "intent": "Uploaded cover image from the original article (remove if none)" },
      "intro": { "type": "pending", "intent": "Opening paragraphs preserving inline links" },
      "s1": { "type": "pending", "intent": "Section 1 translation with uploaded inline figures" },
      "s2": { "type": "pending", "intent": "Section 2 translation with uploaded inline figures" }
    }
  },
  "batch": [
    { "$lid": "g", "verb": "create", "object": "file", "payload": { "name": "术语表" } },
    {
      "verb": "create",
      "object": "node",
      "payload": {
        "parent": { "object": "file", "id": "$lid:g" },
        "markdown": "## 术语表\n\n| 原文 | 译文 | 说明 |\n| --- | --- | --- |\n| recursive self-improvement (RSI) | 递归自我改进（RSI） | 每一代模型越来越多地参与下一代模型的构建 |"
      }
    },
    {
      "verb": "update",
      "ref": { "object": "project", "id": "$lid:p" },
      "payload": {
        "kind": "patch",
        "patch": [
          { "op": "set", "path": ["tabs", "$lid:f", "name"], "value": "译文" },
          { "op": "set", "path": ["display", "tabsLocation"], "value": "left" }
        ]
      }
    }
  ]
}
```

For a single-tab `quick` translation with no glossary tab, still include the `tabs/$lid:f/name` patch (`译文` /
`Translation`) in `batch` (leaving `tabsLocation` unset until a second tab exists).

## 2. Preserving cover images, inline figures and videos (do not drop visuals)

Web articles, X Articles and Substack posts frequently carry a cover image and inline charts, screenshots or diagrams
that are essential to the argument:

1. **Collect every substantive image URL** from the source in exact reading order (cover image + inline figures,
   skipping tiny UI icons, avatars and tracking pixels).
2. **Download locally into a scratch folder** and verify each file is a real image (`.png`, `.jpg`, `.webp`, `.gif` —
   never an HTML error page saved with an image extension).
3. **Upload each image into the doc** using the Docs `upload` action:
   `Artifact {action: "call", url: "<url>", name: "upload", args: {file: "<absolute path>"}}`.
4. **Embed in exact original reading order** using `![<descriptive alt in target language>](blob/<id>)`:
   - Put the **cover image** right under the title & credit line (and above the `toc` block when a TOC is present).
   - Keep every **inline chart, screenshot or diagram** at the exact paragraph boundary where it appeared in the
     original. Translate its caption (if the original has one) as the `<figcaption>` of a `<figure>` holding the picture
     (docs `SKILL.md`), and keep any source attribution link (e.g. `[图表来源](https://...)`).
   - **Never silently drop original images** or leave broken external hotlinks.
   - **Never forge or redraw an author's original chart** with invented numbers; keep the uploaded original image intact
     and list images whose embedded text remains in the source language at handover (only localize/recreate a diagram
     when the person asks).
5. **Videos stay playable**, each at the place it has in the original, with its caption translated under it:
   - **YouTube:** `![<Translated or original video title>](https://www.youtube.com/watch?v=<ID>)` directly on its own
     line — Docs renders a playable inline player automatically.
   - **A video file** (`<video>` with an MP4 or WebM, an X post's `media.videos[]`): download it, upload it with the Docs
     `upload` action like an image, and embed it as `![<description>](blob/<id>)`. Up to 25 MiB a file: take a smaller
     rendition when the page offers one.
   - **Anything else** (a larger file, another player such as Vimeo or Bilibili): the video's still as an image, and a
     link to the video right under it. Say so at handover.
   - **A page that is mostly a video:** the player first, then the translation of all the text the page carries with it:
     description, chapters, and the transcript when the page gives one.

## 3. Preserving links, hierarchy and formatting

- **Hyperlinks:** Keep every meaningful inline hyperlink from the original anchored to the matching translated phrase
  (e.g. `[一年感觉像是正常周期里的两三年](https://...)`). Resolve relative links (`/blog/...`) to full `https://` URLs.
- **Headings & hierarchy:** Keep the original heading levels (`##`, `###`) faithful so the automatic `toc` mirrors the
  author's outline.
- **Lists, bold lead-ins & emphasis:** Preserve numbered lists, bullet lists, bold lead-ins (`1. **认知鸿沟：** ...`),
  italic emphasis, blockquotes and footnotes (`[^1]`).
- **Tables & code:** Translate table headers and prose cells in place; keep code blocks, CLI commands and identifiers
  untranslated (comments inside code may be translated).

## 4. Monolingual vs. bilingual layout in Docs

- **Default (`bilingual: false`):** Clean, publication-grade single-language reading flow in the target language. Use
  brief first-appearance parenthetical originals only for unfamiliar, newly coined or ambiguous terms
  (`多智能体集群（agentic swarms）`, `零日漏洞（zero-day，指尚未公开且无补丁的漏洞）`).
- **Bilingual (`bilingual: true`):**
  - Default bilingual format: each original paragraph sits first as a blockquote (`> Original paragraph.`), followed
    immediately by its translation as a normal paragraph, pair after pair.
  - Headings are translated with the original heading in parentheses:
    `## 两类微生物，一个罐子（Two kinds of microbes, one jar）`.
  - Images, tables and code blocks are **not** duplicated: show the uploaded image once (with bilingual caption if
    helpful), translate table cells in place (append the original table only when asked), and keep code once.
  - **Optional tab-separated bilingual:** If the person explicitly asks to keep the full original in its own tab rather
    than alternating quotes, create three tabs (`译文` / `原文` / `术语表`) with `mention` chip cross-links and
    `tabsLocation: "left"`.

## 5. Sourcing JS-rendered articles (X Articles, Substack, blogs) and files

- **X posts, threads and Articles (`x.com/<user>/status/...`, `x.com/i/article/...`):** Plain HTTP fetches return a
  sign-in shell. Use the FxTwitter API (`api.fxtwitter.com/2/thread/<id>`): it gives the whole thread from its first
  post (walk past its ~30–40-post window), each post's full text, full-size pictures and quoted posts, and an Article's
  title, cover and blocks. `reference/fetching-urls.md` has the calls, the fallbacks and how a thread is laid out in a
  doc (one paragraph group per post, separated by `---`, pictures under their post).
- **Notion, Medium, Substack and other script-drawn or metered pages:** Plain HTTP fetches often return a stub or a
  truncated preview. Climb the ladder in `reference/fetching-urls.md` (a browser through CDP, the person's own browser
  through an extension, then hosted URL-to-Markdown services for public URLs), scroll to the bottom so lazy sections and
  images load completely, take the full article (text + links + image URLs in exact order), and verify the ending
  paragraph matches the live page before translating.
- **Long sources (4,000+ words):** Create the skeleton with one `pending` block per major section, open the doc
  immediately, then replace each `pending` block section by section with `update` so progress streams cleanly into the
  live editor.
- **Uploaded files (`.md`, `.txt`, `.docx`, `.pdf`):** Read the full file in chunks if needed so nothing near the end
  is missed. Keep section structure, tables and figure references intact.

## 6. Final Docs verification

Before handing over:

1. Run Docs `check` and resolve every error or warning.
2. Confirm no `pending` blocks remain, Tab 1 is renamed (not `Tab 1`), `tabsLocation` is `"left"` when 2+ tabs exist,
   and every uploaded `blob/<id>` image renders in the right section.
3. Confirm all original inline links survived and the Glossary tab matches every term used in the translation.
