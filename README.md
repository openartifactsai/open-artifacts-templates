# Open Artifacts Templates

[English](README.md) | [简体中文](README.zh-CN.md)

This repository is the official marketplace of Open Artifacts: the templates the home page's Templates view offers
to install, and that agents can then start from. A template is a type built on one of the built-in types (its `base`): its own
instructions for the agent (`SKILL.md` and `reference/`), a start form (`inputs`), start prompts, and sometimes
starter files the new artifact begins with. It adds no page or code of its own; the built-in type does the editing,
commenting and exporting.

| Template | Built on | Makes |
| --- | --- | --- |
| [`translate`](types/translate/) | docs, page | Auto picks the form from the source: a living doc (with original images, videos, TOC, and the original and glossary in tabs of their own), or a faithful web page that keeps animations and interactive demos. The original's title, author, link, date and cover come along. Or choose one yourself, a three-view bilingual reader included; quick, normal or refined |
| [`xhs-book-cards`](types/xhs-book-cards/) | design | Tailored Xiaohongshu knowledge & reading cards (books, podcasts, essays, reports) with 10 1-click switchable palettes, 10 classic layout templates, bespoke diagrams and a closing self-check |
| [`podcast-digest`](types/podcast-digest/) | docs | Multi-tab Highlights Digest & chaptered speaker Transcript in your preferred language, with video embed, screenshots, charts & diagrams |
| [`architecture-diagram`](types/architecture-diagram/) | whiteboard, design, page | An architecture diagram from a description, a repository or an old picture: six styles, eight layouts, icons for AWS, Google Cloud, Azure, Kubernetes and networks |
| [`explainer-video`](types/explainer-video/) | motion | A narrated explainer video of 30 seconds to two minutes, wide or vertical, about a concept, an article, a paper or the news: the voice-over recorded first, pictures that land on its words, captions, a score, a cover frame and the text to post; seven tellings, eight looks |
| [`wechat-svg-article`](types/wechat-svg-article/) | page | An animated long picture for a WeChat Official Account, in pure SVG: it plays as the reader opens it and grows under the reader a strip at a time, with line art that draws itself, rolling numbers, isometric scenes and something to tap; adapted from [xiaoer-wx-svg](https://github.com/Jane-xiaoer/xiaoer-wx-svg) by Jane-xiaoer |
| [`slides-swiss-numbers`](types/slides-swiss-numbers/) | slides | A few giant figures in black and one red on near-white, like a Swiss poster: bars, columns, splits and circles drawn to scale |
| [`slides-illustrated-story`](types/slides-illustrated-story/) | slides | Bright colour fields and one family of ink drawings; the agent draws new cut-outs and scenes for your subject in four styles; made for an image model |
| [`slides-gradient-brief`](types/slides-gradient-brief/) | slides | Black slides with huge white type and grainy fluid gradients: briefs, launches, brand pitches |
| [`slides-neon-glow`](types/slides-neon-glow/) | slides | Black with soft teal and blue glows, hairline neon cards and device frames: apps and software |
| [`slides-digital-gallery`](types/slides-digital-gallery/) | slides | White space, hairlines and iridescent renders: exhibitions, portfolios, culture programmes |
| [`slides-bold-agency`](types/slides-bold-agency/) | slides | Violet, orange and lime with giant condensed capitals and tilted stickers: agency and studio pitches |
| [`slides-pastel-editorial`](types/slides-pastel-editorial/) | slides | Flat pastels, thin frame lines, pills and hard shadows, like a design magazine: reports, brand and culture stories |
| [`slides-soft-brand`](types/slides-soft-brand/) | slides | Warm neutrals, pebble shapes and calm still lifes: brand guides and gentle strategy decks |
| [`slides-mono-grid`](types/slides-mono-grid/) | slides | Black, white and grey on a strict 8×8 grid, with tables, specs and black-and-white pictures: studio reviews, proposals, documentation |
| [`slides-okr-report`](types/slides-okr-report/) | slides | Cream, orange and maroon with outlined cards and editable charts: quarterly goals, KPIs and results |
| [`slides-blue-proposal`](types/slides-blue-proposal/) | slides | Clear blue, pale blue and frosted glass: project and company proposals |
| [`slides-clay-hands`](types/slides-clay-hands/) | slides | White and yellow with glossy clay hands on long noodle arms that point, hold and cheer; made for an image model |
| [`slides-scrapbook`](types/slides-scrapbook/) | slides | Torn kraft paper, washi tape, instant photos and pressed flowers: albums, travel and memories; made for an image model |
| [`slides-soft-tubes`](types/slides-soft-tubes/) | slides | Pale lilac with huge satin 3D tubes, coils and springs: launches and calm pitches; made for an image model |
| [`slides-ink-wash`](types/slides-ink-wash/) | slides | Brush, wash and one vermilion sun on warm paper: culture, travel and history; made for an image model |
| [`slides-lime-shapes`](types/slides-lime-shapes/) | slides | Stone, charcoal, lime and periwinkle with plain geometric shapes, in three colour themes: talks and workshops |
| [`slides-big-curves`](types/slides-big-curves/) ¹ | slides | Very large flat curves in green, vermilion, blue and lilac, with light capitals: annual stories and programmes |
| [`slides-pixel-blocks`](types/slides-pixel-blocks/) ¹ | slides | Orange, aqua and amber blocks stepping in from the edges on one strict grid: technology, games, open data |
| [`slides-poster-rays`](types/slides-poster-rays/) ¹ | slides | Khaki paper, signal orange and black in thin frames, with radiating lines: plans and manifestos |
| [`slides-rounded-arches`](types/slides-rounded-arches/) ¹ | slides | Sky blue, stone and sage, with one picture seen through many arches: cities, public projects |
| [`slides-blurred-garden`](types/slides-blurred-garden/) ¹ | slides | Painterly motion blurs and loose white flower outlines: gardens, fragrance, culture |
| [`slides-gradient-petals`](types/slides-gradient-petals/) ¹ | slides | Cream and strong blue with grainy gradient petals: music, dance, youth events |
| [`slides-paper-cutouts`](types/slides-paper-cutouts/) ¹ | slides | Cut-paper shapes on textured paper with playful type: book reports, classes, family stories; made for an image model |

¹ Adapted from a template made by Figma, whose licence for it is still being confirmed: get Figma's permission yourself before
you use it (see [Credits](#credits)).

"Made for an image model": the deck comes with drawings of its own, and is at its best when an image model such as GPT Image or
Nano Banana, built into your agent's app or set up in Settings → Models, draws new ones for your subject.

## Using it

It is added by default, under the name `open-artifacts`. Open Templates on the home page to browse and install, or use
the command line:

```bash
open-artifacts types search translate            # search every marketplace you have added
open-artifacts types install translate@open-artifacts
```

Each install shows what you are installing and asks first, as any install does. Adding a marketplace does not trust
its contents.

One template's folder also installs on its own, at the newest commit of a branch (a fork's, say):
`open-artifacts types install openartifactsai/open-artifacts-templates/types/translate`. Only an install from the
marketplace (`translate@open-artifacts`) is checked against `marketplace.lock.json`.

If you removed it, add it back with:

```bash
open-artifacts marketplace add openartifactsai/open-artifacts-templates
open-artifacts marketplace update open-artifacts  # read the latest list again
```

## What is here

```text
marketplace.json            the index: the marketplace's name and one entry per template
marketplace.lock.json       generated by `open-artifacts marketplace build .`; never edited by hand
types/<slug>/               a template: artifact-type.json, SKILL.md, reference/, icon.svg, preview/, starter/
examples/<slug>/            the example artifact the template's previews were taken from
```

An example may come with the script that wrote it (`*.gen.mjs`, run from this repository's top folder; its first
lines say how), so it and the template's starter can be made again after a change. The ones that use a built-in type's
command line find it in `OPEN_ARTIFACTS_REPO`, a checkout of
[openartifactsai/open-artifacts](https://github.com/openartifactsai/open-artifacts) built with
`npm run build -- --only cli`.

The slide templates (`types/slides-*/`) are written once, in `examples/<slug>/source/`, where each text holds both the
starter's prompt and the example's words. `node scripts/deck-templates.mjs build <slug>` writes `types/<slug>/starter/` and
`examples/<slug>/deck/` from it, `shots` draws every slide to look at, and `preview` draws every slide of the example into
`types/<slug>/preview/` and lists them in the manifest; the script's first lines say the rest. Change the source, never the
two decks.

`marketplace.lock.json` carries each entry's manifest fields and the checksums of its files, so the marketplace is listed
in one read. It is generated: after any change, run `open-artifacts marketplace build .` and commit the result.

## What every template here meets

The templates here are made by the project's maintainers; this repository takes no pull requests from outside for now.
To suggest a template, [open an issue](https://github.com/openartifactsai/open-artifacts-templates/issues/new) saying
what it would make and for whom. Every template here meets all of these:

1. **It is a template.** It names a built-in `base` and ships no `scripts/` or `bin/`; JavaScript only inside
   `starter/`. Its `intents` are its own words, never a built-in type's id.
2. **Its category is one of the list**: `writing`, `social`, `presentations`, `video`, `design`, `data`, `learning`,
   `teams`, `engineering`, `professional`, `personal` or `other`.
3. **It has previews**: one to six real screenshots (`.webp` or `.png`, at most 1 MiB each) of its example as the
   built-in type's editor or page draws it, listed in `gallery.preview`; the first is the card's picture. No mock-ups,
   no pictures made by hand. A deck also lists all its slides, in order and at most 24, in `gallery.pages`: the home page
   turns through them under the pointer and in Quick look.
4. **It has an icon of its own**: `icon.svg` (or a `.png` or `.webp`, at most 512 KiB), square, named in the manifest
   as `"icon": { "file": "icon.svg" }`. The home page shows it on the template's tile and in the New menu; it is not
   another template's icon, and an SVG is a plain drawing (no scripts, no outside references).
5. **It has an example.** `examples/<slug>/` holds the artifact the previews were taken from, and it passes its
   built-in type's check. A template with starter files is made from them. The example's content is your own, in the
   public domain, or made up and labelled as such: no excerpts of copyrighted books, articles or pictures, and no real
   people's private details.
6. **Its `SKILL.md` says how it treats other people's material**, whenever it works from any: what is paraphrased,
   what may be quoted and how much, and how the source and its author are credited.
7. **It is written for everyone.** English in the manifest; Simplified Chinese in `i18n["zh-CN"]` for the card's
   title, summary and tags, the inputs' labels, help and options, and the start prompts' names. Other languages are
   welcome in the same way.
8. **It has a licence that lets us redistribute it**: `license` is MIT (the project's own templates), another OSI
   licence, or CC BY 4.0 for a template adapted from a design published under it, with `author` and `homepage` filled in.
   Everything in its folder is covered by it. A CC BY template names the original, its author and both links in its
   `SKILL.md`, in the decks it begins with and in [Credits](#credits), says what was changed, and ships none of the
   original's files, pictures or names. A template adapted from one whose licence is still being confirmed says so in its
   description and before the deck is made, and is taken out if the answer is no.
9. **It passes the checks** below, and asks for no capability or network access it does not need.

The maintainers also read every template for quality: does it make something people would keep, and do its
instructions produce that reliably?

## Adding a template

1. Make the template and move its folder to `types/<slug>/`. The quickest way is to tell your agent what it is for in
   one sentence, `/open-artifacts new-template <what it makes>`: it follows the guide for making a template
   ([for people](https://open-artifacts.ai/docs/templates/),
   [for agents](https://open-artifacts.ai/docs/skills/new-template/)) and makes an example with it.
   `open-artifacts types new <slug> --base <type>` starts one from scratch;
   `open-artifacts types from <artifact> --as-template --id <slug>` makes one from an artifact you made, and
   `open-artifacts types from-skill <folder> --base <type> --id <slug>` from an agent skill. Each prints the folder
   it wrote. Put the template's example in `examples/<slug>/`.
2. Add `{ "source": "./types/<slug>" }` to `entries` in `marketplace.json`.
3. Run the two commands, fix what they report, and commit `marketplace.lock.json` with your change:

   ```bash
   open-artifacts types check types/<slug> --for-share
   open-artifacts marketplace build .
   ```

4. The Check workflow (`.github/workflows/check.yml`) runs the first command for every template, the built-in check
   for every example, `open-artifacts marketplace build . --check`, and `node scripts/check-icons.mjs`: against the
   `main` branch of openartifactsai/open-artifacts on every push and every day (a change there that breaks a template
   shows here), and against its latest release, the one people have installed.

To change a template, raise its `version` (`1.0.0` → `1.0.1` for a fix, `1.1.0` for something new), rebuild the lock
the same way. People who installed it see that a new version is there; nothing updates by
itself.

## Taking something down

If a template, an example or a preview uses your work without permission, names you, or is harmful or misleading,
[open an issue](https://github.com/openartifactsai/open-artifacts-templates/issues/new) titled `Takedown: <slug>`
saying what it is and why it should go. If the details should not be public, open the issue without them and ask for
a private contact. While we look into it we can remove the entry from `marketplace.json` at once: it is no longer
offered, and copies already installed stay on people's computers until they remove them.

## Credits

Three templates here (translate, Xiaohongshu book cards and podcast digest) are adapted from
[baoyu-skills](https://github.com/JimLiu/baoyu-skills) (MIT, © 2026 Jim Liu). The architecture diagram's icons are drawn
for it: they are not the vendors' icons, and the product names written under them are their owners' trademarks. The
explainer video template is written for Motion; [BaoCut](https://github.com/JimLiu/baocut)'s explainer workflow and
[explainer-video](https://github.com/doorlessai/explainer-video) (MIT) informed its method, and no text or code of theirs is
in it. The voices in its examples are generated with [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Apache-2.0).

The WeChat animated article is adapted from [xiaoer-wx-svg](https://github.com/Jane-xiaoer/xiaoer-wx-svg) by Jane-xiaoer
(MIT, © 2026 Jane-xiaoer); [its credits](types/wechat-svg-article/reference/credits.md) say what was taken over and carry
the licence.

The slide templates are adapted from designs published on Figma Community under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):

| Template | Adapted from | Author |
| --- | --- | --- |
| `slides-swiss-numbers` | [Data Visualization](https://www.figma.com/community/file/1493538201810733534) | Deck Supply |
| `slides-illustrated-story` | [Presentation Template with Yuppies Illustrations](https://www.figma.com/community/file/948565179355115547) | Lummi |
| `slides-gradient-brief` | [Creative Brief](https://www.figma.com/community/file/1498501134628149904) | SlideKit |
| `slides-neon-glow` | [Apps Software Gradient Pitch](https://www.figma.com/community/file/1493642781820259943) | Deck Supply |
| `slides-digital-gallery` | [Vixtion Digital Art Presentation Template](https://www.figma.com/community/file/1496073720971284547) | RRGraph |
| `slides-bold-agency` | [Digital Agency Pitch Deck](https://www.figma.com/community/file/1458748396350547827) | RRGraph |
| `slides-pastel-editorial` | [Brutal Trends](https://www.figma.com/community/file/1437837329685658103) | angel |
| `slides-soft-brand` | [Soft Tones Elegant Brand](https://www.figma.com/community/file/1498351982693993020) | Stieve Lourenço |
| `slides-mono-grid` | [The Grid Deck Template (the free mini version)](https://www.figma.com/community/file/1523971691815381354) | Katya Kovalenko |
| `slides-okr-report` | [KPI Dashboard Presentation](https://www.figma.com/community/file/1496074449803821125) | RRGraph |
| `slides-blue-proposal` | [Bluey- Business/Company Proposal Presentation](https://www.figma.com/community/file/1388060716423634971) | Marvis |
| `slides-clay-hands` | [3d Emoji Gestures Startup App Presentation Template - Freebie](https://www.figma.com/community/file/1507382995062157833) | Volodymyr Dzhevaha |
| `slides-scrapbook` | [My Scrapbook Album](https://www.figma.com/community/file/1527151374620975464) | noam aharfi |
| `slides-soft-tubes` | [Abstract 3D Presentation Templates - Light Pastel](https://www.figma.com/community/file/1326294110459526499) | Ben Diagi |
| `slides-ink-wash` | [JAPAN: Country Presentation Template](https://www.figma.com/community/file/1537509703391261244) | Rehan Raihan |
| `slides-lime-shapes` | [Minimalist Simple Slide Deck Presentation Template](https://www.figma.com/community/file/1162281073102570063) | Geena Yin |

They were changed: each is rebuilt as HTML from its look, with new layouts, words, figures and pictures, and none of the
original files, photos, illustrations, logos or fonts is here. Their authors have not endorsed them. The author of Brutal
Trends also asks that the design is not resold and keeps its CC BY licence.

Seven more are adapted in the same way from templates made by Figma. Figma's help centre says that
[slide deck templates are published under CC BY 4.0](https://help.figma.com/hc/en-us/articles/360042296374-Figma-Community-copyright-and-licensing),
but the pages of these templates name no licence, and we have asked Figma to confirm it. **Until it has, get Figma's permission
yourself before you use one**, above all before you publish the deck or use it commercially; the template says so when you start it. Figma has
not endorsed them.

| Template | Adapted from |
| --- | --- |
| `slides-big-curves` | [Curve Study](https://www.figma.com/community/file/1580380815063014407) |
| `slides-pixel-blocks` | [Pixel Grid](https://www.figma.com/community/file/1574948435881517952) |
| `slides-poster-rays` | [Modernist Signal](https://www.figma.com/community/file/1574946838718935914) |
| `slides-rounded-arches` | [Civic Geometry](https://www.figma.com/community/file/1574942374861968202) |
| `slides-blurred-garden` | [Botanical Blur](https://www.figma.com/community/file/1574940234772638526) |
| `slides-gradient-petals` | [Pop Motion](https://www.figma.com/community/file/1574948563160591235) |
| `slides-paper-cutouts` | [Collage](https://www.figma.com/community/file/1440852531484213653) |

The slide templates and their examples (`types/slides-*/`, `examples/slides-*/`) are licensed under CC BY 4.0,
as far as our own part of them goes for the seven above. Everything else in
this repository is MIT licensed ([LICENSE](LICENSE)).
