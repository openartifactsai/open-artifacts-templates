# Source check, analysis, helpers, review and QA

The steps of `SKILL.md` in detail. Keep your analysis and review notes in your own working scratchpad — the artifact
itself holds only the finished translation and its glossary.

## Source acquisition & completeness

Before translating, verify you have **100% of the source** and its media:

- **Any URL:** get it as `reference/fetching-urls.md` says (X through the FxTwitter API, whole thread; other pages up
  the fetch ladder) and run its completeness check after every attempt.
- **Interactive web pages (Mode 2):** Capture with `capture` (or **lightweight browser handoff** with `html_file` and
  `collected_file` — skipping per-screen `screens_dir` screenshots by default, scrolling in 8–12 coarse steps, stripping
  extension DOM injections, and closing the browser immediately). Check `capture.json`'s `scripts.app`, `motion`, and
  `left_out`, resolve any Next.js RSC `$<hex>` text/gzip pointers, and mirror any unrendered widget media listed in RSC
  payloads.
- **Web articles & X Articles (Mode 1 & Mode 3):** Many modern publishing platforms (X Articles, Substack, Notion,
  Medium) lazy-load sections and images on scroll or return a truncated preview to plain HTTP fetchers. Confirm you
  reached the author's true closing paragraph and collected every cover and inline image URL.
- **Long files (`.md`, `.txt`, `.docx`, `.pdf`):** Read through the final page/line in chunks; never summarize or skip
  late sections silently.
- **The source's details:** title, summary, author and profile link, site, dates, address, language and cover image
  (`og:image` / `twitter:image` when the page does not show one), collected as `reference/fetching-urls.md` section 5 says.
- **The original's text** (`keep_original`, on by default): keep what you fetched as a file. It goes into the artifact from
  that file, never retyped.

## Analysis (`normal` and `refined`)

Work through these four points briefly before drafting — they become the translation brief:

### 1. What it is

- Core thesis in one sentence and how the argument unfolds.
- Who wrote it, where, when and for whom; what assumed background the target reader lacks.

### 2. Terms

- Extract proper nouns, technical terms, brand/model names, acronyms and recurring phrases.
- Check against any glossary the person supplied first, then `reference/glossary-en-zh.md` (for English → Chinese).
- For terms not listed, choose the established translation used by careful native writers. Where none exists, keep the
  original, or translate and keep the original in parentheses on first appearance.
- Record every recurring or non-obvious choice in the artifact's glossary (`original`, `translation`, concise `note`),
  ordered by first appearance.

### 3. Tone & voice

- Formal, analytical, conversational, humorous, ironic or lyrical? Punchy short sentences or layered long prose?
- Preserve the author's genuine voice — including dry humour, parenthetical asides (`（叹气）`, `（顺便一提：……）`) and
  conversational emphasis — unless the person asks for a different register.

### 4. Hard parts

- **Context gaps:** cultural references, people, papers, historical events or insider acronyms that need a brief
  parenthetical note (`（……）`) on first mention.
- **Figures of speech & wordplay:** idioms, metaphors or puns that fail literally. Decide up front whether to translate
  by meaning, use a native equivalent, or explain a deliberate wordplay concisely (e.g. when the author critiques the
  literal English word *"swarm"*).
- **Complex syntax:** long nested clauses that need splitting and reordering to read effortlessly in the target
  language.

## A brief for helpers (long sources, ~4,000+ words)

When splitting a long source across parallel helpers, split only at section boundaries (`##` headings, then whole
paragraphs) — never inside a list, table, blockquote or code block. Give every helper this identical brief:

```text
You are translating from <source language> into <target language>.

Readers: <who the translation is for>.
Style: <register; original voice, humour, pacing and sentence rhythm>.

What the text is about: <core claim, author, publication context>.

Glossary (follow consistently; include the original in parentheses on first appearance only for unfamiliar, newly coined
or ambiguous terms — keep sparse in bilingual mode):
<original → translation (optional short note), one per line>

Hard parts and how to handle them:
- <passage or term>: <gap / figure of speech / wordplay / structure> → <chosen approach>

Principles:
- Translation is native rewriting by meaning, not literal word-for-word translation: grasp the intended meaning first,
  then reorganize and express it natively in the target language's own syntax and idioms — while keeping accuracy first
  (facts, numbers, names, dates, links and logic unchanged; nothing added or dropped).
- Break sprawling source sentences, render idioms and occupational/business terms by meaning, and preserve the author's
  voice, humour and asides.
- Preserve headings, lists, bold lead-ins, emphasis, hyperlinks, blockquotes, tables, image markers and code blocks.
- Leave real code, CLI commands and identifiers untranslated; keep established brand/person/product names as used in the
  target language.
- Add brief parenthetical notes only where target readers truly lack assumed context.

Your part is <n> of <total>: <what it covers and where it sits in the argument>. Return only its translation.
```

After stitching parts in order, read the full text once end-to-end for consistent terminology, smooth transitions and a
unified voice before writing into the artifact. The `refined` review and polish belong to you, not the helpers.

For **long Mode 2 HTML web pages (~4,000+ words)**, extract translatable text blocks from `<main>` into indexed JSON
batches (`{"id", "text"}`) with compact inline-tag placeholders (`<a0>...</a0>`, `<sup0>...</sup0>`, `<br0/>`) so
helpers never edit raw Tailwind classes or risk breaking DOM nesting. Require every helper to validate 100% ID coverage
and exact placeholder tag balance before returning, then reassemble losslessly into the captured DOM.

## Review (`refined`)

Read the draft side by side against the original, paragraph by paragraph. Log issues first, then rewrite in place:

### Accuracy

- Every number, date, percentage, unit, name, link and logical qualifier matches the original.
- Nothing silently omitted, hallucinated or softened away.
- Every glossary term matches the glossary consistently (including inside UI buttons, SVG/canvas text and `app.js` on
  web pages).

### Reads as natively rewritten, not literally translated

- Audit whether each paragraph was rebuilt from meaning in target-language thinking rather than calqued along source
  word order.
- Catch source-shaped syntax, coined compounds and literal occupational/idiom translations (e.g., non-military
  `veteran` → `老兵`; `the business logic was straightforward` → `生意逻辑很直接` where the author means `做法很简单`).
  Established terms are not calques: `business logic` in software stays `业务逻辑`.
- Into Chinese: trim unnecessary logical connectives (`因此`, `然而`, `此外`, `值得注意的是`), turn stiff passives
  (`被……所……`, `由……进行……`) into natural active phrasing, and break long nominalized noun chains back into crisp
  verbs.
- Check idioms, jokes and tonal nuances: make sure irony, warmth, urgency or dry humour survived intact.

### Notes & visual fit

- Remove redundant parenthetical originals on plain words; keep explanations tight and helpful.
- On a web page, check that translated headings, buttons, badges, TOC links and SVG labels fit their containers cleanly.

## Revise and polish (`refined`)

1. Apply every fix from the review in place, paragraph by paragraph.
2. Read the entire piece once more in the target language without looking at the original: verify flow, transitions,
   punctuation, spacing and consistent voice from headline to closing line.
3. Tell the person in one concise line at handover what the review improved (e.g. "fixed two numbers, reworked eleven
   translationese sentences, tightened three UI labels and added two context notes").

## Final QA checklist (by mode)

- **Every mode and level:**
  - [ ] Read on its own, every paragraph, heading, caption and UI label sounds first written in the target language, and
        nothing in the original was added to, dropped, softened or made more certain.
  - [ ] The original's title, author, site, date, address and cover are there, each one the source gives and none made up;
        the cover shows once.
  - [ ] The whole original came along, unless `keep_original` is off: from the title to the author's last paragraph, in its
        own words.
- **Mode 1 — Living Doc (`docs`):**
  - [ ] Tab 1 renamed in target language (never `Tab 1`); `原文` / `Original` tab second (unless `keep_original` is off or
        the doc is bilingual) and linked from the details card; `术语表` / `Glossary` tab present (`normal`/`refined`);
        `display.tabsLocation: "left"` with two tabs or more.
  - [ ] Cover image and all substantive inline figures downloaded and uploaded as `blob/<id>` in exact reading order;
        every video plays in place, or shows its still with a link.
  - [ ] Automatic `toc` block included for long articles (4+ `##` sections).
  - [ ] All meaningful inline links preserved; Docs `check` passes with zero errors and no leftover `pending` blocks.
- **Auto:**
  - [ ] The format was chosen after seeing the source rendered, no working demo was flattened to stay in a doc, no empty
        artifact is left in the library, and the handover says which format and why.
- **Mode 2 — Faithful Web Page (`page`):**
  - [ ] Starter reader replaced completely; built from `_agent/capture/source.html` and `assets/css/` with
        `locale-overrides.css` (target font fallbacks appended *after* original families, slim attribution bar, and
        sticky TOC / wide-element collision avoidance) and `glossary.json`.
  - [ ] The original's text can be shown and hidden (or stands at the end) without moving a demo or stopping its script;
        `<head>` names the source and the cover, and no longer has the original's `canonical` or `og:url`.
  - [ ] All RSC `$<hex>` references resolved and all unrendered interactive widget media mirrored locally; zero
        requests to the original host.
  - [ ] Every original CSS animation, hover state, scroll trigger, `<canvas>`/`<svg>` motion, `<audio>`/`<video>` and
        interactive widget's **full state machine** (players, scrubbers, tabs, filters, decoders) works, on the
        original's own scripts or in `app.js` with their exact constants/data, with all UI/dynamic strings translated
        and `prefers-reduced-motion` + off-screen pause handled.
  - [ ] Every line of the inventory (`reference/web-page-fidelity.md`, section 3) checked against the original: same
        trigger, states, timing and numbers; each part that is a still or was rebuilt from observation named at handover.
  - [ ] Static checks pass (100% block/attribute coverage, balanced placeholders, valid JSON) and **targeted `snapshot`**
        on the top view + each major interactive widget confirms real state changes (`clicks` / `hovers`), live motion
        (`after_ms` → `motion.changed === true`), zero `problems`, and zero sidebar occlusion.
- **Mode 3 — Three-view Reader (`page`):**
  - [ ] Credit line, cover, `alternate` link and JSON-LD filled in, with no placeholder left.
  - [ ] All article images stored locally (`media/`) and loaded cleanly; wide figures/code use `.seg.media` / `.seg.code`.
  - [ ] All three views (`translation`, `original`, `side-by-side`), outline (`#toc`), dark scheme and `glossary.json`
        verified via `snapshot`.
