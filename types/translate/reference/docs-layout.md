# Living Doc layout & sourcing (Mode 1)

Use this guide whenever translating into a **Docs** artifact (`base: "docs"`, the default for articles, X Articles,
Substack/blog posts, essays, papers, reports, pasted text and uploaded files).

There is no starter file for `docs`: create the doc with the `docs` type's `create` call (skeleton first with `pending`
blocks, then fill section by section so the person watches it take shape). A doc the start form made is blank, and
`create` fills it.

## 1. Tabs and the birth skeleton

| Tab | Holds | When |
| --- | --- | --- |
| `译文` / `Translation` | The translation, first in the doc | Always |
| `原文` / `Original` | The whole original, untouched (section 5) | `keep_original` is on (the default) and `bilingual` is off |
| `术语表` / `Glossary` | The glossary | `normal` and `refined` |

Always follow these structural rules, with every tab name in the target language:

1. **Never leave `"Tab 1"`:** rename the first tab (`$lid:f`), also when it is the only one.
2. **Two tabs or more:** set `["display", "tabsLocation"]` to `"left"` so the tab sidebar is immediately visible.
3. **Automatic Table of Contents on long articles:** Whenever the source has **4 or more `##` sections**, place an
   empty fenced ` ```toc ``` ` block right below the cover image (or the details card when there is no cover image).
   Docs generates and maintains clickable section jumps automatically — never write a manual bullet list of headings.

Example birth skeleton (Simplified Chinese — localize every label and tab name to the target language `to`). The
original's tab is not in it: `import` makes that one from a file, right after the birth (section 5).

```json
{
  "name": "追逐北极光：一份野外观测指南",
  "doc": {
    "markdown": "# 追逐北极光：一份野外观测指南\n\n> **原文**：[Chasing the Northern Lights: A Field Guide](https://example.com/aurora) · Example Workshop\n>\n> **作者**：[Ada Example](https://example.com/ada) · **发布**：2026 年 12 月 20 日\n>\n> **译文**：由英文翻译（精翻） · 原文全文见 「原文」标签页 · 术语对照见 <?oa block glossaryTab?>\n\n<?oa block cover?>\n\n```toc\n```\n\n<?oa block intro?>\n\n## 第一节标题\n\n<?oa block s1?>\n\n## 第二节标题\n\n<?oa block s2?>",
    "blocks": {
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
        "markdown": "## 术语表\n\n| 原文 | 译文 | 说明 |\n| --- | --- | --- |\n| solar wind | 太阳风 | 太阳持续吹出的带电粒子流 |"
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

For a `quick` translation with no glossary tab, leave out the glossary's members and its mention, and keep the
`tabs/$lid:f/name` patch (`译文` / `Translation`); set `tabsLocation` only when the original's tab comes too.

## 2. The source's details and cover at the top

Every translation opens with what `reference/fetching-urls.md` section 5 collected, in this order, whether or not the
original has a tab:

1. The translated title (`#`).
2. **The details card:** a blockquote with a short paragraph for each of these, an empty `>` line between them (a `\`
   at a line's end is easily escaped once too often and then shows), labels in the target language:
   - **Original:** its title as written, not translated, linked to its address; then the site or publication. A file or
     pasted text that names no address has no link: write the title as plain text, and never put in an address you were
     not given.
   - **Author:** the name, linked to the profile or followed by the handle. **Published:** the date in words with its
     year, as the target language writes it (a `date` chip leaves this year's out and follows each reader's settings);
     add the updated date when it differs.
   - **Translation:** source language and level (into Chinese: `快翻`, `普通`, `精翻`); where the whole original is (a
     `mention` chip of its tab); where the glossary is.
   - **Summary:** the page's own summary, translated, only when it says something neither the subtitle nor the opening
     paragraph does.
   - The template's credit, when your instructions ask for one, is the card's last line.

   Leave out a part the source does not give, label and all; never write "unknown".
3. The article's own subtitle, translated, as a paragraph in italics.
4. **The cover** (section 3), its caption or credit under it when the original has one. A cover that comes only from
   `og:image` or `twitter:image` goes here too: it is the picture the author chose for the article.

## 3. Preserving cover images, inline figures and videos (do not drop visuals)

Web articles, X Articles and Substack posts frequently carry a cover image and inline charts, screenshots or diagrams
that are essential to the argument:

1. **Collect every substantive image URL** from the source in exact reading order (the cover, which may be named only in
   the page's `<head>`, + inline figures, skipping tiny UI icons, avatars and tracking pixels).
2. **Download locally into a scratch folder** and verify each file is a real image (`.png`, `.jpg`, `.webp`, `.gif` —
   never an HTML error page saved with an image extension).
3. **Upload each image into the doc** using the Docs `upload` action:
   `Artifact {action: "call", url: "<url>", name: "upload", args: {file: "<absolute path>"}}`.
4. **Embed in exact original reading order** using `![<descriptive alt in target language>](blob/<id>)`:
   - Put the **cover image** right under the details card (and above the `toc` block when a TOC is present), once: not
     again where the article itself starts with the same picture.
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

## 4. Preserving links, hierarchy and formatting

- **Hyperlinks:** Keep every meaningful inline hyperlink from the original anchored to the matching translated phrase
  (e.g. `[一年感觉像是正常周期里的两三年](https://...)`). Resolve relative links (`/blog/...`) to full addresses.
- **Headings & hierarchy:** Keep the original heading levels (`##`, `###`) faithful so the automatic `toc` mirrors the
  author's outline.
- **Lists, bold lead-ins & emphasis:** Preserve numbered lists, bullet lists, bold lead-ins (`1. **认知鸿沟：** ...`),
  italic emphasis, blockquotes and footnotes (`[^1]`).
- **Tables & code:** Translate table headers and prose cells in place; keep code blocks, CLI commands and identifiers
  untranslated (comments inside code may be translated).

## 5. The original: a tab of its own, or paragraph by paragraph

| `bilingual` | `keep_original` | The translation's tab | The original |
| --- | --- | --- | --- |
| off | on (the default) | The target language only | Whole, in a tab of its own |
| off | off | The target language only | Left out: the details card links to it |
| on | either | Each original paragraph above its translation | Already there, so no tab for it (make one as well only when the person asks for both) |

In a translation without the pairs, use brief first-appearance parenthetical originals only for unfamiliar, newly coined
or ambiguous terms (`多智能体集群（agentic swarms）`, `零日漏洞（zero-day，指尚未公开且无补丁的漏洞）`).

### The `原文` / `Original` tab

It is the source as you fetched it, for looking up a passage: complete, in its own language, with its own pictures.
**Put it in from a file, never by typing it out:** retyping a long text costs as much as translating it, and slips in
mistakes and gaps nobody notices.

1. **Write `original.md`** in your scratch folder with a tool: the Markdown the fetch gave you, `npx -y defuddle parse
   page.html --md` on the saved HTML, or a few lines of script over an API's JSON. It starts with `# <the original
   title>`, the byline as printed and the cover, and ends with the author's last paragraph. Keep headings, links,
   captions, tables, code and footnotes. Leave out what the translation leaves out (menus, related stories, comments,
   sign-up boxes). With 4 or more `##` sections, put a ` ```toc ``` ` block under the cover here too.
2. **Pictures and videos:** upload each file once (section 3) and write `![<its alt text>](blob/<id>)` in both tabs. A
   picture can also be a path relative to `original.md`; a video cannot. An address on the web stays only a link.
3. **Import it** right after the birth, so the person can read the original while the translation fills in:
   `Artifact {action: "call", url: "<url>", name: "import", args: {file: "<absolute path>/original.md", name: "原文"}}`.
   It answers with the new tab's id, and `notes` says what did not come across: mend that (`images` counts only pictures
   read from files, so `blob/<id>` ones give 0). Pasted text goes into a file first.
   When the source is itself a `.docx`, `.pdf`, `.md` or `.txt` file, import that very file, also from `sources/`.
   When your own tools cannot open it, the import comes first and the translation after it: `SKILL.md`, A file only
   `import` can read.
4. **Move it next to the translation and link to it**, in one `batch` (`args: {call: <this object>}`; a bare list is
   refused there). `order` is any key that sorts between those of the first tab and the glossary (`read` lists them; `V`
   and `k` in a new doc). Without a glossary, leave the first member out:

   ```json
   { "batch": [
     { "verb": "update", "ref": { "object": "project", "id": "<doc id>" }, "payload": { "kind": "patch", "patch": [
       { "op": "set", "path": ["tabs", "<original tab id>", "order"], "value": "c" }] } },
     { "verb": "update", "ref": { "object": "node", "id": "<translation tab id>" }, "payload": { "ops": [
       { "op": "replace", "target": { "kind": "find", "text": "「原文」标签页" },
         "source": { "markdown": "<?oa block o?>", "blocks": { "o": { "type": "mention", "ref": "file/<original tab id>" } } } }] } }
   ] }
   ```

- **Nothing in it is yours** but the `toc` block and, when the page names its cover only in `<head>`, that cover: no
  translation, no correction, no note, no highlight, no template credit, and no later edit, except to put back something
  the fetch missed. When only part of the source could be had, say so in the details card.
- **Too long for one tab** (over 2 MB of text or 20,000 blocks): split it at the source's own parts, as subtabs of an
  `原文` tab.

### Paragraph by paragraph (`bilingual`)

- Each original paragraph sits first as a blockquote (`> Original paragraph.`), followed immediately by its translation
  as a normal paragraph, pair after pair.
- Headings are translated with the original heading in parentheses:
  `## 两类微生物，一个罐子（Two kinds of microbes, one jar）`.
- Images, tables and code blocks are **not** duplicated: show the uploaded image once (with bilingual caption if
  helpful), translate table cells in place (append the original table only when asked), and keep code once.
- The details card says so in place of the link to the original's tab (`原文与译文逐段对照`).

## 6. Sourcing JS-rendered articles (X Articles, Substack, blogs) and files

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
  is missed; one your tools cannot open is read from its imported tab (section 5). Keep section structure, tables and
  figure references intact.

## 7. The doc's properties: what it records about its source

Beside its text a doc can hold properties: names with a value, which are not shown on the page. When the person later
sends the doc to a blog or a WeChat account, the form fills in the original's title and link, the summary, the tags and
the cover from them. **Record them in every translation**, also at `quick`, once the text is in and the pictures are
uploaded.

| Name | Value |
| --- | --- |
| `source-url`, `source-title` | The original's address and its title as written. Set every one of the two that the source has: once a doc has either, a send no longer reads the details card |
| `source-type` | `article`, `post`, `thread`, `paper`, `document`, `video` or `podcast` |
| `source-author`, `source-author-url`, `source-site`, `source-published`, `source-updated`, `source-language`, `source-summary`, `source-tags`, `source-cover-url`, `source-channel`, `source-duration` | What `reference/fetching-urls.md` section 5 collected, in the source's own words. Several authors are a list. Dates as `2026-12-20`, the language as a code (`en`), a length as `37:29` |
| `cover` | The cover's `blob/<id>`, exactly as the translation's tab embeds it. Never a web address, and never a picture that is not in the text. No cover: leave it out |
| `summary` | In the target language, 120 characters at most (a longer one does not fit WeChat's form): the source's own summary, translated and shortened; when it has none, what the text says, in one sentence without a view of yours |
| `tags` | A list of 3–6 topics in the target language, from the source's own tags, else from what the text is about |

An `update` of its own (`Artifact {action: "call", url, name: "update", args: {call: <this object>}}`), never part of
`create` or of a `batch` with other changes:

```json
{ "ref": { "object": "project", "id": "<doc id>" }, "payload": { "kind": "patch", "patch": [
  { "op": "set", "path": ["properties", "source-url"], "value": "https://example.com/aurora" },
  { "op": "set", "path": ["properties", "source-title"], "value": "Chasing the Northern Lights: A Field Guide" },
  { "op": "set", "path": ["properties", "source-type"], "value": "article" },
  { "op": "set", "path": ["properties", "source-author"], "value": "Ada Example" },
  { "op": "set", "path": ["properties", "source-site"], "value": "Example Workshop" },
  { "op": "set", "path": ["properties", "source-published"], "value": "2026-12-20" },
  { "op": "set", "path": ["properties", "source-language"], "value": "en" },
  { "op": "set", "path": ["properties", "source-cover-url"], "value": "https://example.com/aurora/cover.jpg" },
  { "op": "set", "path": ["properties", "cover"], "value": "blob/<id>" },
  { "op": "set", "path": ["properties", "summary"], "value": "极光从哪里来，为什么大多是绿色，什么时候去哪里看，怎样拍下来。" },
  { "op": "set", "path": ["properties", "tags"], "value": ["极光", "天文", "摄影"] }
] } }
```

- **Only what the source says.** Leave out a name you have nothing for: an empty value refuses the whole call. Every
  value is a text (up to 2,000 characters) or a list of up to 50 texts, numbers written as text too.
- **Only the names above.** Never take a name from the page, and never set `["properties"]` as a whole: that throws out
  what the person set. No plain `author` either: a send form would take the original's author for the sender.
- **No private address:** one with a token, key or signature in it, or a path on this computer, stays out.
- **Refused as `bad_patch`?** When the message lists what a doc patch sets and `properties` is not in it, this Open
  Artifacts is older than properties: go on, the doc is finished without them, and don't mention it. Otherwise nothing of
  the call was kept: mend the value it names and send it again.
- **After a later change** to the title, link, cover, summary or topics, set the names it touches again, and `delete` one
  that no longer holds. `read` without a `call` shows them all; a value you did not write is the person's: leave it.

## 8. Final Docs verification

Before handing over:

1. Run Docs `check` and resolve every error or warning.
2. Confirm no `pending` blocks remain, Tab 1 is renamed (not `Tab 1`), `tabsLocation` is `"left"` when 2+ tabs exist,
   and every uploaded `blob/<id>` image renders in the right section.
3. Confirm all original inline links survived and the Glossary tab matches every term used in the translation.
4. Confirm the details card names the original's title, author, site, date and address (each one the source gives), and
   that the cover is there once.
5. With an original's tab: it sits second, runs from the title to the author's last paragraph, has the same pictures and
   number of sections as the translation, and the card's chip opens it.
6. Read the doc once more (`read` without a `call`): `properties` has the original's title and address and every other
   detail the source gives, and `cover` is a picture of the translation's tab (section 7). Skip this where an older Open
   Artifacts refused them.
