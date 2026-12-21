# 10 Curated Palettes, 1-Click Tweaks Switcher, Fonts and Furniture

Every palette maintains **editorial print discipline**: intentional ground tone, crisp contrast (every text token
passes **WCAG AA ≥ 4.5:1**), subtle hairline structure, **one restrained accent family**, and **one cohesive surface
tint** for callouts and diagram highlights. Zero neon rainbows, zero garish clip-art.

All 10 palettes are rendered live side-by-side on the starter canvas's **`配色库 Styles`** page (`Styles.dc.html`),
and every card exposes a **1-click `palette` dropdown in the Tweaks panel**.

## 1. One-Click Switchable Palette System (`data-props` + `renderVals()`)

Never hardcode 40 hex codes when adapting layouts into one palette! Put this exact 24-line `DCLogic` block inside
every card's `<script type="text/x-dc" data-dc-script ...>` tag and set `"default"` to the chosen palette:

```html
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1080,"height":1440},"palette":{"editor":"enum","label":"配色方案","default":"cobalt","options":["navy","terracotta","forest","slate","plum","kraft","swiss","matcha","cobalt","obsidian"]}}'>
const P = {
  navy:       ['#FBFBF8','#FFFFFF','#181816','#2B2A27','#6E6B64','#DDDAD2','#1E3A5F','#94A8C2','#ECF0F6','#1F314A','#F4F6F9','#FFFFFF'],
  terracotta: ['#FAF8F4','#FFFFFF','#1C1917','#2E2A26','#70685F','#DFD8CE','#8F3624','#C78D7E','#F5ECE8','#4E231A','#F8F2EE','#FFFFFF'],
  forest:     ['#FAFBF8','#FFFFFF','#181C19','#292E2A','#656E67','#D7DDD7','#1E4D3E','#8CB0A2','#EAF1EE','#1A3A2F','#F2F6F4','#FFFFFF'],
  slate:      ['#FAF9F6','#FFFFFF','#191B1E','#2A2D31','#6A6D73','#DCDAD4','#9A5B13','#C7A06D','#F4EFE6','#4A3316','#F7F4EE','#FFFFFF'],
  plum:       ['#FBFAF8','#FFFFFF','#1B181C','#2D292F','#6E6771','#DDD7DF','#4D2C5E','#A48DB0','#F1ECF4','#351F40','#F6F3F8','#FFFFFF'],
  kraft:      ['#F4ECD8','#FAF5E8','#231B12','#3A2F22','#6B5B45','#D5C7A8','#9B2C1E','#B88B68','#E9DEC4','#3E2216','#EFE7D3','#F4ECD8'],
  swiss:      ['#FFFFFF','#FFFFFF','#111111','#262626','#666666','#D8D8D4','#D62828','#737373','#F3F3F1','#111111','#F8F8F6','#FFFFFF'],
  matcha:     ['#F7F5EE','#FFFFFF','#242B22','#374235','#5C6B5B','#D7DFD3','#4A6B4E','#9BB49D','#E9EFE6','#263B29','#F1F5EE','#FFFFFF'],
  cobalt:     ['#F8FAFC','#FFFFFF','#0F172A','#334155','#64748B','#D4DCE8','#1D4ED8','#93B4F5','#EBF2FE','#172B5E','#F1F5F9','#FFFFFF'],
  obsidian:   ['#141518','#1D1F24','#F2EFE9','#D6D2C9','#8E8A82','#2E3038','#D4A359','#6E5A3A','#221F19','#EBD7B2','#191B20','#141518'],
};
class Component extends DCLogic {
  renderVals() {
    const id = this.props.palette ?? 'cobalt';
    const [bg, surface, ink, body, muted, hairline, accent, accentSoft, tint, tintInk, softPanel, onAccent] = P[id] || P.cobalt;
    const dark = id === 'obsidian';
    return {
      bg, surface, ink, body, muted, hairline, accent, accentSoft, tint, tintInk, softPanel, onAccent,
      calloutBorder: dark ? '#3D3324' : 'transparent',
      invertBg: dark ? '#24272F' : ink,
      invertInk: dark ? '#F2EFE9' : '#FFFFFF',
      invertBody: dark ? '#D6D2C9' : (id === 'kraft' ? '#E9DEC4' : '#CBD5E1'),
      invertMuted: dark ? '#8E8A82' : '#94A3B8',
      invertAccent: dark ? accent : (id === 'swiss' ? '#F28482' : accentSoft),
      invertBorder: dark ? '#3D3324' : '#334155',
      invertTagBg: dark ? '#181A20' : 'rgba(255,255,255,0.12)',
      gridLine: dark ? 'rgba(212,163,89,0.08)' : 'rgba(74,107,78,0.07)',
      markTint: dark ? '#3A3122' : tint,
    };
  }
}
</script>
```

### Semantic Token Map (safe across all 10 palettes, including dark `obsidian`)

| Token | Usage in Inline `style="..."` and `<svg>` |
| --- | --- |
| `{{bg}}` / `{{surface}}` | Card ground / elevated boxes & SVG diagram cards (`#141518` / `#1D1F24` in `obsidian`). Also use for opaque SVG text halos! |
| `{{ink}}` / `{{body}}` / `{{muted}}` | Display titles & primary strokes / body copy / eyebrows, running headers, folios & dashed baselines. |
| `{{hairline}}` | Column dividers, borders, SVG axes. |
| `{{accent}}` / `{{accentSoft}}` | Primary accent ink, highlights & focal SVG bars / muted comparison fills & dotted leaders. |
| `{{tint}}` / `{{tintInk}}` / `{{calloutBorder}}` | Callout box background, readable text on `tint`, and dark-mode frame border (`#3D3324` in `obsidian`, `transparent` on light). |
| `{{softPanel}}` / `{{onAccent}}` | Subtle neutral panel (VS left cells, closing cue bars) / high-contrast text on solid `{{accent}}` fill (`#141518` on obsidian gold, `#FFFFFF` on light). |
| `{{invertBg}}` / `{{invertInk}}` / `{{invertBody}}` / `{{invertAccent}}` / `{{invertBorder}}` / `{{invertTagBg}}` | Inverted high-contrast cards (Bento Tile 04, VS right header, Dossier cover slab, Mind Map Pillar 2). |
| `{{gridLine}}` / `{{markTint}}` | Stationery grid lines and highlighter underline on `layout-journal-notes`. |

Using individual property holes (`style="background: {{bg}}; color: {{ink}}"`) keeps every element editable in the
Design Properties panel while letting the user switch palettes in one click via **Tweaks → 配色方案 → Save as defaults**.

## 2. Complete 10-Palette Hex Reference Table

### Group A · Classic Editorial Paper (5 timeless magazine inks)

| Palette | Best for | Ground (`bg`) | Surface | Ink | Body | Muted | Hairline | Accent | Accent Soft | Tint | Tint Ink |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`navy`**（典雅墨蓝） | Writing, strategy, economics, classic nonfiction | `#FBFBF8` | `#FFFFFF` | `#181816` | `#2B2A27` | `#6E6B64` | `#DDDAD2` | `#1E3A5F` | `#94A8C2` | `#ECF0F6` | `#1F314A` |
| **`terracotta`**（砖红版画） | History, business narrative, strategy, biography | `#FAF8F4` | `#FFFFFF` | `#1C1917` | `#2E2A26` | `#70685F` | `#DFD8CE` | `#8F3624` | `#C78D7E` | `#F5ECE8` | `#4E231A` |
| **`forest`**（深松墨绿） | Psychology, cognitive science, biology, systems | `#FAFBF8` | `#FFFFFF` | `#181C19` | `#292E2A` | `#656E67` | `#D7DDD7` | `#1E4D3E` | `#8CB0A2` | `#EAF1EE` | `#1A3A2F` |
| **`slate`**（炭灰琥珀） | Design, product, engineering, technical podcasts | `#FAF9F6` | `#FFFFFF` | `#191B1E` | `#2A2D31` | `#6A6D73` | `#DCDAD4` | `#9A5B13` | `#C7A06D` | `#F4EFE6` | `#4A3316` |
| **`plum`**（绛紫书卷） | Literature, memoirs, aesthetics, humanities | `#FBFAF8` | `#FFFFFF` | `#1B181C` | `#2D292F` | `#6E6771` | `#DDD7DF` | `#4D2C5E` | `#A48DB0` | `#F1ECF4` | `#351F40` |

### Group B · Signature Xiaohongshu Moods (5 iconic card atmospheres)

| Palette | Best for | Ground (`bg`) | Surface | Ink | Body | Muted | Hairline | Accent | Accent Soft | Tint | Tint Ink |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`kraft`**（复古旧报） | Classic novels, history, broadsheet dossiers | `#F4ECD8` | `#FAF5E8` | `#231B12` | `#3A2F22` | `#6B5B45` | `#D5C7A8` | `#9B2C1E` | `#B88B68` | `#E9DEC4` | `#3E2216` |
| **`swiss`**（瑞士黑白红） | Sharp playbooks, VS contrast cards, frameworks | `#FFFFFF` | `#FFFFFF` | `#111111` | `#262626` | `#666666` | `#D8D8D4` | `#D62828` | `#737373` | `#F3F3F1` | `#111111` |
| **`matcha`**（抹茶手账） | Personal growth, healing fiction, reading journals | `#F7F5EE` | `#FFFFFF` | `#242B22` | `#374235` | `#5C6B5B` | `#D7DFD3` | `#4A6B4E` | `#9BB49D` | `#E9EFE6` | `#263B29` |
| **`cobalt`**（现代钴蓝） | Tech, AI podcasts, mental models, bento cards | `#F8FAFC` | `#FFFFFF` | `#0F172A` | `#334155` | `#64748B` | `#D4DCE8` | `#1D4ED8` | `#93B4F5` | `#EBF2FE` | `#172B5E` |
| **`obsidian`**（暗夜鎏金） | Philosophy, dark psychology, human nature, sci-fi | `#141518` | `#1D1F24` | `#F2EFE9` | `#D6D2C9` | `#8E8A82` | `#2E3038` | `#D4A359` | `#6E5A3A` | `#221F19` | `#EBD7B2` |

### Dark-mode (`obsidian`) discipline
- Always bind to the semantic tokens above (`{{surface}}`, `{{hairline}}`, `{{ink}}`, `{{onAccent}}`, `{{calloutBorder}}`)
  so `obsidian` NEVER renders raw `#FFFFFF` boxes, invisible dark strokes, or low-contrast white-on-gold text.
- For SVG text halos on any palette, use `fill="{{bg}}"` (or `fill="{{surface}}"` inside an elevated diagram card) so
  halos seamlessly match dark mode too.

## 3. Fonts

Load Google Fonts once in every artboard's `<helmet>`:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&amp;family=Noto+Serif+SC:wght@400;600;700;900&amp;display=swap">
```

| Voice | CSS `font-family` | Where used |
| --- | --- | --- |
| **Editorial Serif** | `'Noto Serif SC', 'Songti SC', 'STSong', serif` | Magazine/Broadsheet/Journal/Obsidian titles, drop caps, body paragraphs, quote posters, folio footers. |
| **Literary Kaiti / Italic** | `'Kaiti SC', 'STKaiti', 'BiauKai', 'Noto Serif SC', serif` | Bottom callout boxes, accented middle masthead line (`+4–6px` for optical weight parity), margin notes. |
| **Precision Sans** | `'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', sans-serif` | Swiss/Cobalt primary headings & body, section eyebrows, diagram labels, callout labels, checklist numbers, VS cards. |

For English-only sources, substitute `'Newsreader', Georgia, serif` for Editorial Serif and `'Inter', system-ui, sans-serif`
for Precision Sans.

## 4. Adapting Editorial Furniture to the Medium & Genre

Tailor these four strings to every deck so nothing feels copy-pasted:

| Element | Writing / Literature | Psychology / Growth | Strategy / Economics | Design / Engineering | Podcast / Essay / Report | Philosophy / Night |
| --- | --- | --- | --- | --- | --- | --- |
| Callout label | `原则 01` / `书摘札记` | `校准 01` / `微行动` | `战略铁律 01` / `洞察 01` | `设计准则 01` / `模型要点` | `工程判断 01` / `核心洞察 01` | `沉思 01` / `深夜自问` |
| Footer credit | `AUTHOR · 《书名》精读拆解` | `AUTHOR · 《书名》手账笔记` | `AUTHOR · 《书名》战略拆解` | `AUTHOR · 《书名》方法拆解` | `GUEST · 节目/出处 精读拆解` | `AUTHOR · 《书名》夜读札记` |
| Footer tag | `LITERARY FIELD GUIDE` | `READING JOURNAL` | `STRATEGY FIELD GUIDE` | `DESIGN FIELD GUIDE` | `PODCAST FIELD GUIDE` / `ESSAY FIELD GUIDE` | `MIDNIGHT READING NOTES` |
| Closing tool | `好故事的六问自检表` | `六项自我觉察清单` | `检验战略真伪的六道标尺` | `六项系统可用性诊断` | `六道落地/工程自检标尺` | `直面现实的六道自省问` |
