# 10 Curated Palettes, Fonts and Genre Matching

Every palette maintains **editorial print discipline**: intentional ground tone, crisp contrast (every text token
passes **WCAG AA ≥ 4.5:1**), subtle hairline structure, **one restrained accent family**, and **one cohesive surface
tint** for callouts and diagram highlights. Zero neon rainbows, zero garish clip-art.

All 10 palettes are rendered live side-by-side on the starter canvas's **`配色库 Styles`** page (`Styles.dc.html`).

## Complete 10-Palette Token Table

### Group A · Classic Editorial Paper (5 timeless magazine inks)

| Palette | Best for | Ground | Card Surface | Ink | Body Text | Muted | Hairline | Accent (Primary) | Accent Soft | Callout Tint | Callout Text |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`navy`**（典雅墨蓝） | Writing, strategy, economics, classic nonfiction | `#FBFBF8` | `#FFFFFF` | `#181816` | `#2B2A27` | `#6E6B64` | `#DDDAD2` | `#1E3A5F` | `#94A8C2` | `#ECF0F6` | `#1F314A` |
| **`terracotta`**（砖红版画） | History, business narrative, strategy, biography | `#FAF8F4` | `#FFFFFF` | `#1C1917` | `#2E2A26` | `#70685F` | `#DFD8CE` | `#8F3624` | `#C78D7E` | `#F5ECE8` | `#4E231A` |
| **`forest`**（深松墨绿） | Psychology, cognitive science, biology, systems | `#FAFBF8` | `#FFFFFF` | `#181C19` | `#292E2A` | `#656E67` | `#D7DDD7` | `#1E4D3E` | `#8CB0A2` | `#EAF1EE` | `#1A3A2F` |
| **`slate`**（炭灰琥珀） | Design, product, engineering, decision science | `#FAF9F6` | `#FFFFFF` | `#191B1E` | `#2A2D31` | `#6A6D73` | `#DCDAD4` | `#9A5B13` | `#C7A06D` | `#F4EFE6` | `#4A3316` |
| **`plum`**（绛紫书卷） | Literature, memoirs, aesthetics, humanities | `#FBFAF8` | `#FFFFFF` | `#1B181C` | `#2D292F` | `#6E6771` | `#DDD7DF` | `#4D2C5E` | `#A48DB0` | `#F1ECF4` | `#351F40` |

### Group B · Signature Xiaohongshu Moods (5 iconic book-card atmospheres)

| Palette | Best for | Ground | Card Surface | Ink | Body Text | Muted | Hairline | Accent (Primary) | Accent Soft | Callout Tint | Callout Text |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`kraft`**（复古旧报） | Classic novels, history, broadsheet dossiers | `#F4ECD8` | `#FAF5E8` | `#231B12` | `#3A2F22` | `#6B5B45` | `#D5C7A8` | `#9B2C1E` | `#B88B68` | `#E9DEC4` | `#3E2216` |
| **`swiss`**（瑞士黑白红） | Sharp playbooks, VS contrast cards, frameworks | `#FFFFFF` | `#FFFFFF` | `#111111` | `#262626` | `#666666` | `#D8D8D4` | `#D62828` | `#737373` | `#F3F3F1` | `#111111` |
| **`matcha`**（抹茶手账） | Personal growth, healing fiction, reading journals | `#F7F5EE` | `#FFFFFF` | `#242B22` | `#374235` | `#5C6B5B` | `#D7DFD3` | `#4A6B4E` | `#9BB49D` | `#E9EFE6` | `#263B29` |
| **`cobalt`**（现代钴蓝） | Tech, AI, mental models, bento framework cards | `#F8FAFC` | `#FFFFFF` | `#0F172A` | `#334155` | `#64748B` | `#D4DCE8` | `#1D4ED8` | `#93B4F5` | `#EBF2FE` | `#172B5E` |
| **`obsidian`**（暗夜鎏金） | Philosophy, dark psychology, human nature, sci-fi | `#141518` | `#1D1F24` | `#F2EFE9` | `#D6D2C9` | `#8E8A82` | `#2E3038` | `#D4A359` | `#6E5A3A` | `#221F19` | `#EBD7B2` |

### Dark-mode (`obsidian`) discipline
- Never drop raw `#FFFFFF` boxes or dark `#181816` strokes onto `#141518`! Always use **Card Surface `#1D1F24`** for
  elevated panels/SVG boxes, **`#2E3038`** for hairlines, **`#F2EFE9`** for primary strokes/headings, **`#D4A359`** for
  focal highlights, and **`#221F19`** (with `1px solid #3D3324`) for callout boxes.
- For SVG text halos on `obsidian`, use `fill="#141518"` (or `#1D1F24` inside elevated cards) instead of white!

## Fonts

Load Google Fonts once in every artboard's `<helmet>`:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&amp;family=Noto+Serif+SC:wght@400;600;700;900&amp;display=swap">
```

Match typography voice to both the book and the chosen layout mode:

| Voice | CSS `font-family` | Where used |
| --- | --- | --- |
| **Editorial Serif** | `'Noto Serif SC', 'Songti SC', 'STSong', serif` | Magazine/Broadsheet/Journal/Obsidian titles, drop caps, body paragraphs, quote posters, folio footers. |
| **Literary Kaiti / Italic** | `'Kaiti SC', 'STKaiti', 'BiauKai', 'Noto Serif SC', serif` | Bottom callout boxes, accented middle masthead line (`+4–6px` for optical weight parity), margin notes. |
| **Precision Sans** | `'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', sans-serif` | Swiss/Cobalt primary headings & body, section eyebrows, diagram labels, callout labels, checklist numbers, VS cards. |

For English-only books, substitute `'Newsreader', Georgia, serif` for Editorial Serif and `'Inter', system-ui, sans-serif`
for Precision Sans.

## Adapting editorial furniture to the book

Tailor these three strings to every book so nothing feels copy-pasted:

| Element | Writing / Literature | Psychology / Growth | Strategy / Economics | Design / Tech | Philosophy / Night |
| --- | --- | --- | --- | --- | --- |
| Callout label | `原则 01` / `书摘札记` | `校准 01` / `微行动` | `战略铁律 01` / `洞察 01` | `设计准则 01` / `模型要点` | `沉思 01` / `深夜自问` |
| Footer tag | `LITERARY FIELD GUIDE` | `READING JOURNAL` | `STRATEGY FIELD GUIDE` | `DESIGN FIELD GUIDE` | `MIDNIGHT READING NOTES` |
| Closing tool | `好故事的六问自检表` | `六项自我觉察清单` | `检验战略真伪的六道标尺` | `好设计的六项可用性诊断` | `直面现实的六道自省问` |