# Three-view bilingual reader page (Mode 3)

Use this guide when building the **three-view bilingual reader** (`translate-reader`, `base: "page"`): a clean serif
reading page started from the template's copied `index.html` and `glossary.json` with one-click switching between
**Translation**, **Original** and **Side by side**.

> If you are translating a web page while keeping its original layout, styles, CSS/JS animations and interactive demos
> (**Mode 2: Faithful Web Page**), do **not** use this reader — read `reference/web-page-fidelity.md` (and `page`'s
> `reference/from-a-page.md`) and replace `index.html` completely with the captured original page.

## The segments

The text lives in `<article id="text">` as a sequence of `.seg` segments. One segment equals one paragraph, heading,
list, quotation, table, code block or figure of the original paired with its translation:

```html
<div class="seg" id="s7">
  <p class="o" id="s7-o" lang="en">The original paragraph.</p>
  <p class="t" id="s7-t">译文段落。</p>
</div>
```

- `class="o"` is the original and `class="t"` is the translation, in that order, using the matching HTML element on both
  sides (`h1`, `h2`, `h3`, `p`, `ul`, `ol`, `blockquote`, `pre`). Use `class="o standfirst"` / `class="t standfirst"`
  for a deck or subtitle under the title.
- **Stable ids:** segment `s<n>`, original `s<n>-o`, translation `s<n>-t`, numbered in reading order from `s1` (the
  title). When inserting a new segment later, assign a fresh number after the highest existing id — never renumber,
  because comments anchor on these ids.
- **`lang` & direction:** `<html lang>` carries the translation's language tag; every `.o` carries the original's
  (`lang="en"`). Translations into right-to-left languages also set `dir="rtl"` on `.t` elements.
- Preserve inline emphasis, inline code and hyperlinks inside each side (`<b>`, `<em>`, `<a href>`, `<code>`).

## Shared figures, videos, code blocks and tables

In side-by-side view, duplicating wide diagrams, identical commands or wide tables wastes half the viewport. Use the
shared variants so they span the full width once:

- **Figures & local videos (`.seg.media`):** one `<figure>` holding one local `<img>` (or a local looping `<video>`
  when the person asks for motion), followed by `<div class="caps">` with `<figcaption class="o" id="s<n>-o" lang="en">`
  and `<figcaption class="t" id="s<n>-t">`. Side-by-side renders the media full width once with aligned captions below;
  single-language views show only that view's caption.

```html
<div class="seg media" id="s6">
  <figure>
    <img src="media/fig-01.png" alt="译文图片说明" loading="lazy" width="1920" height="770">
    <div class="caps">
      <figcaption class="o" id="s6-o" lang="en"><b>FIG 1</b>The original caption.</figcaption>
      <figcaption class="t" id="s6-t"><b>图 1</b>译文图注。</figcaption>
    </div>
  </figure>
</div>
```

- **Untranslated code (`.seg.code`):** when code or shell commands are identical on both sides, put a single
  `<pre id="s<n>-c" lang="en"><code>…</code></pre>` inside `<div class="seg code" id="s<n>">`. Use paired `<pre class="o">`
  and `<pre class="t">` inside a plain `.seg` only when translated code comments differ between sides.
- **Tables:** wrap tables in `<div class="table-box"><table>…</table></div>` inside `.seg` (either paired `.o` / `.t`
  wrappers when full bilingual tables are useful, or `.seg.media` for a single shared translated table when columns are
  wide).

## Local media and restricted network policy

A page made with an installed `translate` template runs **restricted** (`network: []`): the browser's CSP blocks
external `https://` image, font and media URLs.

- Download every external image from the source article into a local folder beside `index.html` (such as
  `media/fig-01.png`) and reference it by relative `src` path.
- For animated `<video>` figures that ship a poster still, save the poster still locally by default, or save the local
  `.mp4`/`.webm` clip into `media/` (under 16 MB for Cloudflare publishing) when motion matters.
- Resolve relative source links (`/blog/...`) to full `https://` URLs; point in-page section links to the matching
  `#s<n>` segment id.

## Title, credit line and automatic outline

- Segment `s1` is the title (`h1` on both sides). Update `<title>` to the translated title and rewrite
  `<meta name="description">` to summarize the article and state that this is its translation.
- `<p class="credit" id="credit">` sits right under `s1` in the target language, with what `reference/fetching-urls.md`
  section 5 collected: the original's title as written (linked to its URL), site, author (linked to the profile),
  publication date, source language and level (when refined). Leave out a part the source does not give.
- **The cover** is the first segment after the credit line: a `.seg.media` with the local file (`media/cover.jpg`), once,
  also when the page names it only in its `og:image` or `twitter:image`.
- **`<head>`:** fill in the starter's `alternate` link (the original's address and language) and its JSON-LD block, whose
  `translationOfWork` holds the original's own title, summary, author, site, date, address and cover; delete the fields the
  source does not give. With a cover, name it right after `<title>` as the page's card picture: `<link
  rel="artifact-thumbnail" href="media/cover.jpg">`, a PNG or JPEG of at most 1 MB.
- `<p class="pair" id="pair">` in the sticky bar shows the language pair (`English → 简体中文`).
- **Collapsible outline (`#toc`):** when the article has 3+ `h2` segments, the reader automatically shows the outline
  button in the sticky bar (`#toc-label`, localize to `目录` / `Outline`), synced with the active view's language.

## Views and state persistence

- The sticky bar's three links (`#translation`, `#original`, `#side-by-side`) switch views and keep the view in the URL
  hash. Localize their labels (`译文` / `原文` / `对照` or `Translation` / `Original` / `Side by side`).
- Set `data-default-view` on `<body>` to `side-by-side` when `bilingual` is true, else `translation`.
- The original is always in this page, whatever `keep_original` says: it is one of the three views.
- Narrow screens automatically stack `.o` above `.t` in side-by-side mode.
- Leave the starter's `<script>` intact (apart from localized labels): it persists the active view across reloads and
  in-page `#s<n>` anchor jumps and renders `glossary.json`.

## Glossary (`glossary.json`)

Keep `glossary.json` beside `index.html`:

```json
{
  "from": "en",
  "to": "zh-CN",
  "terms": [
    { "source": "context window", "target": "上下文窗口", "note": "模型一次能读进来的文字量" }
  ]
}
```

- `from` and `to` hold BCP 47 language tags; list `terms` in order of first appearance; `note` may be empty.
- Rename `#glossary-title` and the `<th>` headers in the target language. The reader hides `#glossary` automatically
  when `terms` is empty.
- Keep `glossary.json` synchronized with every terminology edit made from comments.

## Size threshold

The entire reader lives in `index.html`. Sources over ~40,000 words belong in a **Living Doc** (`base: "docs"`); note
that before starting.
