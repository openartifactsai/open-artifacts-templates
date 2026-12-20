#!/usr/bin/env node
// Regenerates the architecture-diagram template's element files from elements.mjs (the only place icons are drawn).
// Run it from the repository's top folder after changing an icon:
//
//   node examples/architecture-diagram/elements.gen.mjs
//
// It rewrites, byte for byte the same on every run (boundary badges go in their provider's files and tables, and in a
// section of their own on the artboard and in the catalog):
//   types/architecture-diagram/reference/icon-catalog.md                the catalog the agent reads
//   types/architecture-diagram/reference/icons/<group>.json             ready-made whiteboard images, one file a group
//   types/architecture-diagram/starter/design/project/Elements.dc.html  the design canvas's Elements artboard
//   types/architecture-diagram/starter/page/icons.svg                   the page starter's <symbol> sprite
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { CATEGORIES, GROUPS, ICONS, NOT_ON_WHITEBOARD } from './elements.mjs';

const repo = resolve(import.meta.dirname, '../..');
const type = join(repo, 'types/architecture-diagram');
const write = (path, text) => {
  const file = join(type, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  console.log(`${path}  ${Buffer.byteLength(text)} bytes`);
};

// ---------------------------------------------------------------------------------------------------------------
// Checks: every id unique, every group and category known, every tile built on a glyph that exists.

const byId = new Map();
for (const icon of ICONS) {
  if (byId.has(icon.id)) throw new Error(`duplicate id ${icon.id}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(icon.id)) throw new Error(`bad id ${icon.id}`);
  if (!CATEGORIES[icon.category]) throw new Error(`${icon.id}: unknown category ${icon.category}`);
  const group = GROUPS.find((g) => g.id === icon.group);
  if (!group) throw new Error(`${icon.id}: unknown group ${icon.group}`);
  if (icon.group !== 'generic' && !icon.id.startsWith(`${icon.group}-`)) throw new Error(`${icon.id}: id must start with ${icon.group}-`);
  if (Boolean(group.tile) !== Boolean(icon.tile)) throw new Error(`${icon.id}: tiles are for provider groups only`);
  byId.set(icon.id, icon);
}
for (const icon of ICONS) {
  if (icon.tile && !icon.glyph && !byId.get(icon.uses)?.glyph) throw new Error(`${icon.id}: uses ${icon.uses}, which is not a glyph`);
  if (icon.tile && !icon.badge && icon.glyph) throw new Error(`${icon.id}: a service tile uses a generic glyph`);
  if (icon.badge && !icon.tile) throw new Error(`${icon.id}: a badge is a tile`);
  if (!icon.tile && !icon.glyph) throw new Error(`${icon.id}: no glyph`);
  for (const bad of ['<use', '<style', 'style=', '<image', '<text', '<tspan', 'filter', 'mask', 'clip-path', 'opacity=', '#', "'"]) {
    if ((icon.glyph ?? '').includes(bad)) throw new Error(`${icon.id}: glyph contains ${bad}`);
  }
}

/** The glyph markup an icon draws (a tile's is the glyph it uses, unless it is a badge with a mark of its own). */
const glyphOf = (icon) => icon.glyph ?? byId.get(icon.uses).glyph;
const isBadge = (icon) => Boolean(icon.badge);
const GLYPH_ATTRS = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const num = (v) => String(Math.round(v * 100) / 100);

/** A regular polygon's points: `sides` corners at radius `r` around (cx, cy), the first straight up. */
function polygon(cx, cy, r, sides) {
  const points = [];
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
    points.push(`${num(cx + r * Math.cos(a))},${num(cy + r * Math.sin(a))}`);
  }
  return points.join(' ');
}

/** A tile: its shape in the family colour, then the glyph in the tile's ink, on a 48 × 48 grid. A boundary badge is a
 * square with sharper corners than any service tile, whatever its provider's tile shape. */
function tileMarkup(icon) {
  const { shape, radius } = icon.badge ? { shape: 'square', radius: 4 } : GROUPS.find((g) => g.id === icon.group).tile;
  const { color, ink } = icon.tile;
  let backing;
  let size;
  let dy = 0;
  if (shape === 'square') {
    backing = `<rect x="2" y="2" width="44" height="44" rx="${radius}" fill="${color}"/>`;
    size = 28;
  } else if (shape === 'hexagon') {
    backing = `<polygon points="${polygon(24, 24, 20.5, 6)}" fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`;
    size = 25;
  } else {
    // A heptagon's flat bottom sits nearer its centre than its top corner does: lower it to centre it in the tile.
    backing = `<polygon points="${polygon(24, 25.2, 21, 7)}" fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`;
    size = 24;
    dy = 0.8;
  }
  const at = (48 - size) / 2;
  const glyph = glyphOf(icon).replaceAll('currentColor', ink);
  return `${backing}<g transform="translate(${num(at)} ${num(at + dy)}) scale(${num(size / 24 * 1000) / 1000})" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${glyph}</g>`;
}

// ---------------------------------------------------------------------------------------------------------------
// The whiteboard's images: one line of SVG in a data URI, single quotes, no raw #.

function whiteboardSource(icon) {
  let svg;
  if (icon.tile) {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${tileMarkup(icon)}</svg>`;
  } else {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" ${GLYPH_ATTRS}><g transform="scale(1.66667)">${icon.glyph}</g></svg>`;
  }
  const line = svg.replaceAll('"', "'").replaceAll('&', '&amp;').replaceAll('%', '%25').replaceAll('#', '%23');
  if (/[\n\r\t]/.test(line) || line.includes('#')) throw new Error(`${icon.id}: bad whiteboard source`);
  return `data:image/svg+xml,${line}`;
}

for (const group of GROUPS) {
  const entries = {};
  for (const icon of ICONS.filter((i) => i.group === group.id && !NOT_ON_WHITEBOARD.has(i.id))) {
    const side = icon.tile ? 48 : 40;
    entries[icon.id] = { name: icon.name, category: icon.category, w: side, h: side, alt: `${icon.name} icon`, src: whiteboardSource(icon) };
  }
  write(`reference/icons/${group.id}.json`, `${JSON.stringify(entries, null, 1)}\n`);
}

// ---------------------------------------------------------------------------------------------------------------
// The page starter's sprite.

const symbols = ICONS.map((icon) => (icon.tile
  ? `<symbol id="${icon.id}" viewBox="0 0 48 48">${tileMarkup(icon)}</symbol>`
  : `<symbol id="${icon.id}" viewBox="0 0 24 24" ${GLYPH_ATTRS}>${icon.glyph}</symbol>`));
write('starter/page/icons.svg', `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="0" height="0" style="position:absolute">\n${symbols.join('\n')}\n</svg>\n`);

// ---------------------------------------------------------------------------------------------------------------
// The design canvas's Elements artboard: every icon in a cell, grouped, with its id under it.

const ARTBOARD_WIDTH = 1600;
const ARTBOARD_HEIGHT = 3320; // the content needs 3314 at this width (measured in Chrome); change both together
const COLUMNS = 10;
const escapeHtml = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function cellSvg(icon) {
  const label = `role="img" aria-label="${escapeHtml(icon.name)}" data-icon="${icon.id}"`;
  if (icon.tile) return `<svg width="32" height="32" viewBox="0 0 48 48" ${label}>${tileMarkup(icon)}</svg>`;
  return `<svg width="32" height="32" viewBox="0 0 24 24" ${GLYPH_ATTRS} ${label} style="color: ${CATEGORIES[icon.category].stroke}">${icon.glyph}</svg>`;
}

const BADGE_SECTION = { name: 'Boundary badges', zh: '边界标记', about: 'Square marks for the top-left corner of a cloud-style boundary, beside its name.' };
const sectionList = [
  ...GROUPS.map((group) => ({ ...group, icons: ICONS.filter((i) => i.group === group.id && !isBadge(i)), kind: group.tile ? 'tiles' : 'glyphs' })),
  { ...BADGE_SECTION, icons: ICONS.filter(isBadge), kind: 'badges' },
];
const sections = sectionList.map((group) => {
  const { icons, kind } = group;
  // Each icon's <svg> stays on a line of its own: reference/design-canvas.md tells the agent to grep for it.
  const cells = icons.map((icon) => `      <div style="height: 92px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px">
        ${cellSvg(icon)}
        <div style="font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 11px; line-height: 14px; color: #475569; white-space: nowrap">${icon.id}</div>
      </div>`).join('\n');
  return `  <div style="display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; align-items: baseline; gap: 14px">
      <h2 style="margin: 0; font-size: 22px; line-height: 28px; font-weight: 700; color: #1E293B">${escapeHtml(group.name)}</h2>
      <div style="font-size: 14px; line-height: 20px; color: #64748B">${group.name.includes(group.zh) ? '' : `${escapeHtml(group.zh)} · `}${icons.length} ${kind} · ${escapeHtml(group.about)}</div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(${COLUMNS}, minmax(0, 1fr)); gap: 10px">
${cells}
    </div>
  </div>`;
}).join('\n');

const legend = Object.entries(CATEGORIES).map(([id, c]) => `    <div style="display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 999px; background: ${c.fill}; border: 1px solid #E2E8F0; font-size: 13px; line-height: 18px; color: #334155"><span style="width: 10px; height: 10px; border-radius: 50%; background: ${c.stroke}"></span><span style="font-family: 'JetBrains Mono', ui-monospace, monospace">${id}</span></div>`).join('\n');

const glyphCount = ICONS.filter((i) => !i.tile).length;
const badgeCount = ICONS.filter(isBadge).length;
const tileCount = ICONS.length - glyphCount - badgeCount;
write('starter/design/project/Elements.dc.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Elements 元素库</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@400;500&amp;family=Noto+Sans+SC:wght@400;500;700&amp;display=swap">
<style>
body{margin:0}
</style>
</helmet>
<div style="width: ${ARTBOARD_WIDTH}px; height: ${ARTBOARD_HEIGHT}px; box-sizing: border-box; padding: 56px; display: flex; flex-direction: column; gap: 40px; background: #F8FAFC; color: #1E293B; font-family: 'Inter', 'Noto Sans SC', sans-serif; overflow: hidden">
  <div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 40px">
    <div style="display: flex; flex-direction: column; gap: 10px">
      <h1 style="margin: 0; font-size: 40px; line-height: 48px; font-weight: 700; letter-spacing: -0.01em">Elements · 元素库</h1>
      <p style="margin: 0; max-width: 980px; font-size: 16px; line-height: 24px; color: #64748B">${glyphCount} line glyphs, ${tileCount} provider tiles and ${badgeCount} boundary badges, drawn for this template. Glyphs take the colour of their category (clean style shown); tiles and badges keep their provider colours and are for the cloud style. Copy an icon's &lt;svg&gt; (find it by data-icon) into your artboard. Original drawings, not vendor icons; product names are trademarks of their owners.</p>
    </div>
    <div style="font-size: 13px; font-weight: 600; letter-spacing: 0.06em; color: #64748B; white-space: nowrap">${ICONS.length} ICONS · 24 × 24 GLYPHS · 48 × 48 TILES AND BADGES</div>
  </div>
  <div style="display: flex; flex-wrap: wrap; gap: 10px">
${legend}
  </div>
${sections}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${ARTBOARD_WIDTH},"height":${ARTBOARD_HEIGHT}}}'>
class Component extends DCLogic {}
</script>
</body>
</html>
`);

// ---------------------------------------------------------------------------------------------------------------
// The catalog the agent reads.

const cell = (s) => String(s).replaceAll('|', '\\|');
const glyphCell = (i) => (i.glyph ? 'own' : `\`${i.uses}\``);
const tables = GROUPS.map((group) => {
  const icons = ICONS.filter((i) => i.group === group.id && !isBadge(i));
  const head = group.tile ? '| id | name | category | glyph | keywords |\n| --- | --- | --- | --- | --- |' : '| id | name | category | keywords |\n| --- | --- | --- | --- |';
  const rows = icons.map((i) => (group.tile
    ? `| \`${i.id}\` | ${cell(i.name)} | ${i.category} | ${glyphCell(i)} | ${cell(i.keywords.join(', '))} |`
    : `| \`${i.id}\` | ${cell(i.name)} | ${i.category} | ${cell(i.keywords.join(', '))} |`));
  const badges = ICONS.filter((i) => i.group === group.id && isBadge(i)).length;
  return `## ${group.name} (${icons.length}${badges ? ` + ${badges} boundary badge${badges > 1 ? 's' : ''}` : ''})\n\n${group.about}${group.id === 'generic' ? ' `user` and `users` are the only people: never on a whiteboard.' : ''}\n\n${head}\n${rows.join('\n')}\n`;
}).join('\n');

const badgeRows = ICONS.filter(isBadge).map((i) => `| \`${i.id}\` | ${cell(i.name)} | \`${i.tile.color}\` | ${glyphCell(i)} | ${cell(i.keywords.join(', '))} |`).join('\n');
const badgeTable = `## Boundary badges (${badgeCount})

Square marks with sharper corners than the service tiles, in the boundary's edge colour, so a badge never reads as a
service. They are in their provider's \`reference/icons/<group>.json\` too; their \`category\` there is \`edge\` for all
of them, only so every entry has one: a boundary is not a component. \`own\`: a mark with no generic glyph behind it.

| id | boundary | edge colour | glyph | keywords |
| --- | --- | --- | --- | --- |
${badgeRows}
`;

/** A generic glyph drawn white on a tile of the AWS shape (48 × 48, corners 8) in `color`, as the design canvas writes
 * it: the glyph's inner markup goes into the <g> unchanged (its `currentColor` is the white). */
const genericTile = (id, color) => `<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" style="flex: none"><rect x="2" y="2" width="44" height="44" rx="8" fill="${color}"/><g transform="translate(10 10) scale(1.16667)" ${GLYPH_ATTRS} style="color: #FFFFFF">${byId.get(id).glyph}</g></svg>`;

const categoryRows = Object.entries(CATEGORIES).map(([id, c]) => `| ${id} | ${c.what} | \`${c.stroke}\` on \`${c.fill}\` |`).join('\n');

write('reference/icon-catalog.md', `# Icon catalog

${ICONS.length} icons in six groups: ${GROUPS.map((g) => `${g.id} (${ICONS.filter((i) => i.group === g.id).length})`).join(', ')}, ${badgeCount} of them boundary badges. Ids are
lower case; every group but \`generic\` is the id's prefix (\`aws-s3\`, \`network-router\`). Every icon is an original drawing
made for this template, not a vendor's official icon; AWS, Google Cloud, Azure and Kubernetes names are trademarks of
their owners and only say which service a tile stands for. An icon says what a component is: its name still goes in
words beside it.

## Glyphs and tiles

- **Glyph** (generic, network): a one-colour line drawing on a 24 × 24 grid, stroke 1.75 with round ends, in
  \`currentColor\`. It sits in a component's card at 20–28 px on a canvas or a page (32 on a whiteboard), in the
  style's colour for the icon's category (clean and dark: the category's stroke colour; mono and sketch: the ink; c4:
  white on the box).
- **Tile** (aws, gcp, azure, k8s): a 48 × 48 badge, a glyph drawn white on the provider's family colour: AWS rounded
  square, Google Cloud hexagon (blue compute and AI, green storage and databases, yellow analytics and messaging with a
  dark glyph, red networking), Azure rounded square \`#0078D4\`, Kubernetes heptagon \`#326CE5\`. Tiles are for the
  \`cloud\` style: the tile, its name under it, no box. In every other style draw the service as a card with the glyph in
  its row's glyph column and write the product's full name (Amazon S3, not S3).
- **Boundary badge** (Boundary badges, below): a 48 × 48 square with corners of radius 4 in a boundary's edge colour,
  white mark: AWS Cloud, account, Region, VPC, subnets, data center; a Google Cloud project; an Azure subscription,
  resource group or VNet; a Kubernetes cluster.

Category colours in the clean style (the other styles map the same categories to their own colours):

| category | for | clean stroke on fill |
| --- | --- | --- |
${categoryRows}

## Placing an icon

- **Whiteboard**: the whiteboard never draws a person, so \`user\` and \`users\` are left out of its files; a person or a
  team is a block, \`"kind": "person"\`. Read \`reference/icons/<group>.json\` (only the groups you need); each entry is
  \`{name, category, w, h, alt, src}\`. Write it as \`{"type": "image", "x", "y", "w", "h", "by": "agent", "style":
  "plain", "alt", "src"}\`, sized to fit (a glyph 32 in a card, a tile 48), with \`alt\` in the diagram's language. A
  glyph draws in \`currentColor\`, which the board paints with its ink: to colour it by category, replace every
  \`currentColor\` in its \`src\` with \`%23\` and the hex digits (\`reference/whiteboard.md\`). Tiles keep their colours.
- **Design**: the canvas's \`Elements.dc.html\` artboard holds each icon as an inline \`<svg data-icon="<id>">\`, one
  per line. The file is large: take only the icons you need, \`grep -E 'data-icon="(user|aws-s3)"'
  <root>/project/Elements.dc.html\` (PowerShell: \`Select-String -Path <root>\\project\\Elements.dc.html -Pattern
  'data-icon="(user|aws-s3)"' | ForEach-Object { $_.Line.Trim() }\`). Copy each into your artboard, then set its
  \`width\` and \`height\`, and for a glyph the \`color\` in its \`style\` (\`reference/design-canvas.md\`, Icons).
- **Page**: the page starter loads \`icons.svg\`; draw an icon with \`<svg class="icon"><use href="#<id>"/></svg>\`.
  A glyph takes the CSS \`color\`; a tile keeps its own.
- **Boundary badges**, cloud style only: a badge sits at 20–24 px at the boundary's top-left corner, the boundary's
  name right of it.

## In the cloud style

- **Tile colours** are the vendor categories of \`reference/styles.md\` (cloud), and the tiles here are drawn in them.
  The \`category\` column below is what a component is in the other styles; it is not a tile's colour, and a cloud
  legend names the vendor categories instead.
- **A person**: no vendor tile draws one. Draw the \`user\` glyph (\`users\` for a group) white on a \`#232F3E\` tile
  of the AWS shape. On the design canvas, with the \`user\` glyph's inner markup in the \`<g>\`:

  \`\`\`html
  ${genericTile('user', '#232F3E')}
  \`\`\`

  On a whiteboard a person is a \`person\` block, never a tile.
- **A component with no tile of its own** (software you run yourself, a third party): the same tile in \`#7D8998\` with
  the glyph of what it is (\`database\` for a MySQL on EC2, \`third-party\` for a SaaS API), its name under it.

## When nothing fits

No icon here for a component: take the generic glyph of the same kind (a transcoder \`film\`, a live channel
\`video\`, a feature store \`database\`, a rules engine \`workflow\`) and write the real name beside it. In \`cloud\`, put
that glyph on a tile in the colour of the service's vendor category (the markup above, its \`fill\` changed; on a
whiteboard, the glyph's image coloured as \`reference/whiteboard.md\` says). Never draw or paste a vendor's own icon
or logo, and never borrow the tile of a different service.

${tables}
${badgeTable}`);
