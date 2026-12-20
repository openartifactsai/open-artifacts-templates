// Generator helpers for the architecture-diagram design boards: every element is literal, absolutely placed markup in
// one host, as the design type's reference/diagrams.md asks; arrows are one <svg> per straight segment.
import fs from 'node:fs';
import path from 'node:path';

const HERE = import.meta.dirname;
export const WT = path.resolve(HERE, '../../..');
export const TYPE = path.join(WT, 'types/architecture-diagram');
export const STARTER = path.join(TYPE, 'starter/design/project');
export const EXAMPLE = path.join(WT, 'examples/architecture-diagram/design/project');
const WIDTHS_FILE = path.join(HERE, 'widths.json');
const WIDTHS = fs.existsSync(WIDTHS_FILE) ? JSON.parse(fs.readFileSync(WIDTHS_FILE, 'utf8')) : {};
export const NEED = new Map();

/** Width of `text` in CSS font shorthand `font` (measured in Chrome and kept in widths.json; estimated until then). */
export function textW(font, text) {
  const k = font + '|' + text;
  if (WIDTHS[k] != null) return WIDTHS[k];
  NEED.set(k, { font, text });
  const px = Number(/(\d+(?:\.\d+)?)px/.exec(font)[1]);
  const mono = /Mono/.test(font);
  return text.length * px * (mono ? 0.6 : 0.56);
}
export function saveNeed() {
  // Texts with no measured width (estimated): measure them in Chrome and add them to widths.json.
  if (NEED.size) fs.writeFileSync(path.join(HERE, 'need.json'), JSON.stringify([...NEED.values()]));
  return NEED.size;
}

// ---------------------------------------------------------------------------------------------------------------- icons
// Real icons come from the Elements artboard (inline <svg data-icon="id">); until it exists, a placeholder glyph.
const ELEMENTS = path.join(STARTER, 'Elements.dc.html');
let ICONS = null;
function loadIcons() {
  if (ICONS) return ICONS;
  ICONS = new Map();
  if (fs.existsSync(ELEMENTS)) {
    const src = fs.readFileSync(ELEMENTS, 'utf8');
    for (const m of src.matchAll(/<svg\b([^>]*)data-icon="([^"]+)"([^>]*)>([\s\S]*?)<\/svg>(?=\s*<(?:\/|span|div))/g)) {
      const attrs = m[1] + m[3];
      const vb = /viewBox="0 0 (\d+) \d+"/.exec(attrs)?.[1];
      const name = /aria-label="([^"]*)"/.exec(attrs)?.[1];
      ICONS.set(m[2], { tile: vb === '48', body: m[4].trim(), name });
    }
  }
  return ICONS;
}
export const ELEMENTS_SIZE = () => {
  const src = fs.existsSync(ELEMENTS) ? fs.readFileSync(ELEMENTS, 'utf8') : '';
  const m = /"\$preview":\{"width":(\d+),"height":(\d+)\}/.exec(src);
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null;
};
export const PLACEHOLDER = '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12h6M12 9v6"/>';
function need(id) {
  const ic = loadIcons().get(id);
  if (!ic && process.env.STRICT_ICONS) throw new Error('no icon ' + id);
  return ic;
}
/** Inner markup (24×24 grid, stroke currentColor) of a line glyph. */
export function glyphBody(id) {
  const ic = need(id);
  if (ic && !ic.tile) return ic.body;
  return PLACEHOLDER;
}
export function hasIcon(id) { return loadIcons().has(id); }
export function iconName(id) { return loadIcons().get(id)?.name; }
/** A glyph as an inline svg in `color` (a provider tile id gives its tile). */
export function glyph(id, size, color, sw = 1.75) {
  const ic = need(id);
  if (ic?.tile) return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" style="flex: none">${ic.body}</svg>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; color: ${color}">${glyphBody(id)}</svg>`;
}
/** A tile: a provider tile as drawn in the library, or a generic glyph in white on a rounded square of `color`. */
export function tile(id, size, color, shape = 'square') {
  const ic = need(id);
  if (ic?.tile) return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" style="flex: none">${ic.body}</svg>`;
  const k = size / 48;
  let bg;
  if (shape === 'hex') bg = `<path d="M12 3 H36 L46 24 L36 45 H12 L2 24 Z" fill="${color}"/>`;
  else bg = `<rect x="2" y="2" width="44" height="44" rx="8" fill="${color}"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" style="flex: none">${bg}<g transform="translate(10 10) scale(1.16667)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="color: #FFFFFF">${glyphBody(id)}</g></svg>`;
}

// --------------------------------------------------------------------------------------------------------------- styles
export const FONTS = {
  clean: 'family=Inter:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700',
  dark: 'family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700',
  cloud: 'family=Inter:wght@400;500;600;700',
  c4: 'family=Inter:wght@400;500;600;700',
  sketch: 'family=Kalam:wght@400;700',
  mono: 'family=IBM+Plex+Sans:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700',
};
export const FAMILY = {
  clean: "Inter, 'Noto Sans SC', system-ui, sans-serif",
  dark: "'JetBrains Mono', 'Noto Sans SC', ui-monospace, monospace",
  cloud: "Inter, system-ui, sans-serif",
  c4: "Inter, system-ui, sans-serif",
  sketch: "Kalam, 'Kaiti SC', 'STKaiti', cursive",
  mono: "'IBM Plex Sans', 'Noto Sans SC', system-ui, sans-serif",
};
const MFONT = { clean: 'Inter', dark: 'JetBrains Mono', cloud: 'Inter', c4: 'Inter', sketch: 'Kalam', mono: 'IBM Plex Sans' };

export const S = {
  clean: {
    bg: '#FFFFFF', canvas: '#F8FAFC', text: '#1E293B', body: '#334155', muted: '#64748B', rule: '#CBD5E1',
    arrow: '#475569', aw: 1.5, accent: '#2563EB', mw: 2.5, radius: 10, bw: 1.5,
    cat: { client: ['#EFF6FF', '#3B82F6'], edge: ['#F5F3FF', '#8B5CF6'], compute: ['#FFF7ED', '#F97316'], data: ['#ECFDF5', '#10B981'], messaging: ['#FDF2F8', '#EC4899'], ai: ['#F0FDFA', '#14B8A6'], security: ['#FEF2F2', '#EF4444'], observability: ['#FEFCE8', '#CA8A04'], external: ['#F1F5F9', '#64748B'] },
    panel: { fill: '#F8FAFC', edge: '#E2E8F0' }, badge: ['#1E293B', '#FFFFFF'],
    name: [15, 600, 20], sub: [12, 400, 16], label: [13, 500],
  },
  dark: {
    bg: '#020617', under: '#0F172A', text: '#E2E8F0', body: '#CBD5E1', muted: '#94A3B8', rule: '#1E293B',
    arrow: '#64748B', aw: 1.5, accent: '#22D3EE', mw: 2.5, radius: 6, bw: 1.5,
    cat: { client: ['rgba(8,51,68,.4)', '#22D3EE'], edge: ['rgba(120,53,15,.3)', '#FBBF24'], compute: ['rgba(6,78,59,.4)', '#34D399'], data: ['rgba(76,29,149,.4)', '#A78BFA'], messaging: ['rgba(124,45,18,.35)', '#FB923C'], ai: ['rgba(112,26,117,.35)', '#E879F9'], security: ['rgba(136,19,55,.4)', '#FB7185'], observability: ['rgba(54,83,20,.4)', '#A3E635'], external: ['rgba(30,41,59,.5)', '#94A3B8'] },
    badge: ['#22D3EE', '#020617'], name: [13.5, 600, 18], sub: [11.5, 400, 15], label: [13, 500],
  },
  cloud: {
    bg: '#FFFFFF', text: '#232F3E', body: '#232F3E', muted: '#545B64', arrow: '#545B64', aw: 1.5, accent: '#0972D3', mw: 2.5,
    tile: { compute: '#ED7100', containers: '#ED7100', storage: '#7AA116', database: '#C925D1', networking: '#8C4FFF', analytics: '#8C4FFF', security: '#DD344C', integration: '#E7157B', management: '#E7157B', ai: '#01A88D', general: '#232F3E', generic: '#7D8998', k8s: '#326CE5', gcp: '#4285F4', azure: '#0078D4' },
    bound: { account: ['#232F3E', 'none', 'solid', 1.5], region: ['#00A4A6', 'none', 'dashed', 1.5], az: ['#00A4A6', 'none', 'dashed', 1], vpc: ['#8C4FFF', 'none', 'solid', 1.5], public: ['#7AA116', '#F2F6E8', 'solid', 1], private: ['#00A4A6', '#E6F6F7', 'solid', 1], sg: ['#DD344C', 'none', 'solid', 1], asg: ['#ED7100', 'none', 'dashed', 1.5], generic: ['#7D8998', 'none', 'dashed', 1.5] },
    badge: ['#232F3E', '#FFFFFF'], name: [13, 600, 16], sub: [12, 400, 15], label: [13, 500],
  },
  c4: {
    bg: '#FFFFFF', text: '#1F2937', body: '#374151', muted: '#4B5563', arrow: '#707070', aw: 1.5, accent: '#1168BD', mw: 2.5,
    kind: { person: '#08427B', system: '#1168BD', container: '#3878C0', component: '#85BBF0', external: '#6E6779' },
    badge: ['#08427B', '#FFFFFF'], name: [15, 700, 19], sub: [12, 400, 16], label: [13, 500],
  },
  sketch: {
    bg: '#FFFDF7', text: '#1E1E1E', body: '#1E1E1E', muted: '#4A4A4A', arrow: '#1E1E1E', aw: 2, accent: '#1971C2', mw: 3,
    fill: { yellow: '#FFEC99', blue: '#A5D8FF', green: '#B2F2BB', red: '#FFC9C9', violet: '#D0BFFF', orange: '#FFD8A8', cyan: '#99E9F2', lime: '#E9FAC8', grey: '#E9ECEF' },
    catFill: { client: 'blue', edge: 'violet', compute: 'orange', data: 'green', messaging: 'yellow', security: 'red', ai: 'cyan', observability: 'lime' },
    badge: ['#1E1E1E', '#FFFDF7'], name: [18, 700, 22], sub: [14, 400, 18], label: [15, 400],
  },
  mono: {
    bg: '#FFFFFF', text: '#111827', body: '#111827', muted: '#4B5563', arrow: '#111827', aw: 1.25, accent: '#2563EB', mw: 2.25,
    fills: ['#FFFFFF', '#F3F4F6', '#E5E7EB'], badge: ['#111827', '#FFFFFF'], name: [14.5, 600, 19], sub: [12, 400, 16], label: [13, 500],
  },
};
export const CAT_NAMES = { client: 'Client', edge: 'Edge', compute: 'Compute', data: 'Data', messaging: 'Messaging', ai: 'AI', security: 'Security', observability: 'Observability', external: 'External' };

/** A cloud card's caption line height, and how far an assumed card's dashed outline sits outside its tile and caption. */
const CLOUD_LINE = 16, CLOUD_PAD = 8;
/** How far an arrow label stays from what a card shows (a box card's box; a cloud card's tile and caption lines, which
 * have no edge to read against, a little more), and from a boundary's edge. */
const LABEL_CLEAR = 6, LABEL_CLEAR_TILE = 8, LABEL_CLEAR_BOUNDARY = 8;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export { esc };
const fmt = (n) => (Math.round(n * 100) / 100).toString();
const even = (n) => Math.ceil(n / 2) * 2;

// ---------------------------------------------------------------------------------------------------------------- board
export class Board {
  constructor({ w, h, style, title, lang = 'en', fonts, bg, wobble = false }) {
    Object.assign(this, { w, h, styleName: style, st: S[style], title, lang, wobble });
    this.fonts = fonts ?? [FONTS[style]];
    this.bgCss = bg ?? `background: ${S[style].bg}`;
    this.L = { defs: [], back: [], arrows: [], cards: [], labels: [], front: [] };
    this.cards = {};
    this.marker = 0;
    this.m = { cards: [], segs: [], labels: [], texts: [], groups: [] };
  }
  font(px, weight = 400, style = this.styleName) { return `${weight} ${px}px ${MFONT[style]}`; }

  // ---- boundaries and plain blocks (painted first)
  /** A boundary panel; `name` sits at its top-left as a separate label. */
  group({ x, y, w, h, fill = 'none', edge, width = 1, dash = 'solid', radius = 12, name, nameColor, nameSize = 12.5, nameWeight = 600, icon, upper = false, nameAt, extra = '', chip, band = false }) {
    const st = this.st;
    const border = edge ? `${width}px ${dash} ${edge}` : 'none';
    this.L.back.push(`<div style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; background: ${fill}; border: ${border}; border-radius: ${typeof radius === 'number' ? radius + 'px' : radius}${extra}"></div>`);
    this.m.groups.push({ x, y, w, h, name, band });
    if (name) {
      const color = nameColor ?? st.muted;
      const f = this.font(nameSize, nameWeight);
      const txt = upper ? name.toUpperCase() : name;
      const tw = textW(f, txt) + (upper ? txt.length * 0.08 * nameSize : 0);
      const iconW = icon ? icon.size + 8 : 0;
      const lw = even(tw + iconW + 2 + (chip ? 16 : 0));
      const lh = icon ? icon.size : Math.round(nameSize * (this.styleName === 'sketch' ? 1.5 : 1.35));
      const [lx, ly] = nameAt ?? [x + (icon?.flush ? 0 : 12), y + (icon?.flush ? 0 : 10)];
      const chipCss = chip ? `; padding: 0 8px; background: ${chip}; border-radius: 4px` : '';
      const iconHtml = icon ? icon.html : '';
      this.L.back.push(`<div style="position: absolute; left: ${lx}px; top: ${ly}px; width: ${lw}px; height: ${lh}px; box-sizing: border-box; display: flex; align-items: center; gap: 8px; font-size: ${nameSize}px; font-weight: ${nameWeight}; line-height: ${lh}px; color: ${color}; white-space: nowrap${upper ? '; letter-spacing: 0.08em; text-transform: uppercase' : ''}${chipCss}">${iconHtml}${icon ? `<span>${esc(name)}</span>` : esc(name)}</div>`);
      this.m.texts.push({ x: lx, y: ly, w: lw, h: lh, what: 'group name ' + name });
    }
    return { x, y, w, h };
  }
  /** Any absolutely placed block in a layer (`back` or `front`), with its box for the checks. */
  block(layer, { x, y, w, h, css = '', html = '', what = 'block', check = true }) {
    this.L[layer].push(`<div style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px;${h != null ? ` height: ${h}px;` : ''} box-sizing: border-box${css ? '; ' + css : ''}">${html}</div>`);
    if (check) this.m.texts.push({ x, y, w, h: h ?? 20, what });
  }
  raw(layer, html) { this.L[layer].push(html); }

  // ---- cards
  card(c) {
    const st = this.st, sn = this.styleName;
    if (sn === 'cloud') c = this.fitCloud(c);
    const { id, x, y, w, h } = c;
    let html;
    const name = esc(c.name);
    const sub = c.sub ? esc(c.sub) : '';
    const base = `position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box`;
    const col = c.layout === 'col';
    const flex = col ? 'display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center' : 'display: flex; align-items: center';
    if (sn === 'clean') {
      const [fill, edge] = st.cat[c.cat];
      const bw = c.main ? 2 : st.bw;
      const dash = c.assumed ? 'dashed' : 'solid';
      const sz = c.iconSize ?? (col ? 32 : 28);
      html = `<div style="${base}; padding: ${col ? '10px 12px' : '0 14px'}; ${flex}; gap: ${col ? 6 : 10}px; background: ${fill}; border: ${bw}px ${dash} ${edge}; border-radius: ${st.radius}px; color: ${st.text}; font-size: ${st.name[0]}px; line-height: ${st.name[2]}px">${glyph(c.icon, sz, edge)}<span><b style="font-weight: 600">${name}</b>${sub ? `<br><span style="font-size: ${st.sub[0]}px; line-height: ${st.sub[2]}px; color: ${c.subColor ?? '#475569'}">${sub}</span>` : ''}</span></div>`;
    } else if (sn === 'dark') {
      const [fill, edge] = st.cat[c.cat];
      const sz = c.iconSize ?? (col ? 28 : 24);
      const dash = c.assumed ? 'dashed' : 'solid';
      html = `<div style="${base}; padding: ${col ? '10px 12px' : '0 14px'}; ${flex}; gap: ${col ? 6 : 10}px; background: linear-gradient(${fill}, ${fill}), ${st.under}; border: ${st.bw}px ${dash} ${edge}; border-radius: ${st.radius}px; color: ${st.text}; font-size: ${st.name[0]}px; line-height: ${st.name[2]}px">${glyph(c.icon, sz, edge)}<span><b style="font-weight: 600">${name}</b>${sub ? `<br><span style="font-size: ${st.sub[0]}px; line-height: ${st.sub[2]}px; color: ${st.muted}">${sub}</span>` : ''}</span></div>`;
      if (c.stack) html = this.stackBehind(c, `background: ${st.under}; border: ${st.bw}px solid ${edge}; border-radius: ${st.radius}px; opacity: 0.55`) + html;
    } else if (sn === 'cloud') {
      const color = st.tile[c.cat];
      // An assumed component: its tile and caption inside a dashed outline, 8 px out (1 px border + 7 px padding).
      const outline = c.assumed ? `padding: ${CLOUD_PAD - 1}px; border: 1px dashed ${st.tile.generic}; border-radius: 8px; ` : '';
      html = `<div style="${base}; ${outline}display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: ${st.text}; font-size: ${st.name[0]}px; line-height: ${st.name[2]}px">${tile(c.icon, c.tileSize, color, c.shape)}<span><b style="font-weight: 600">${name}</b>${sub ? `<br><span style="font-size: ${st.sub[0]}px; line-height: ${st.sub[2]}px; color: ${st.muted}">${sub}</span>` : ''}</span></div>`;
    } else if (sn === 'c4') {
      const kind = c.kind ?? 'container';
      const fill = st.kind[kind];
      const fg = kind === 'component' ? '#000000' : '#FFFFFF';
      const radius = kind === 'person' ? 24 : 8;
      const dash = c.assumed ? 'dashed' : 'solid';
      html = `<div style="${base}; padding: 10px 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-align: center; background: ${fill}; border: 1px ${dash} ${kind === 'component' ? '#5A9BD5' : 'rgba(0,0,0,.25)'}; border-radius: ${radius}px; color: ${fg}; font-size: 12.5px; line-height: 17px">${glyph(c.icon, c.iconSize ?? 22, fg)}<span><b style="font-size: 15px; line-height: 20px">${name}</b><br><span style="font-size: 12px; opacity: 0.85">[${esc(c.type)}]</span>${sub ? `<br>${sub}` : ''}</span></div>`;
    } else if (sn === 'sketch') {
      const fill = c.fill === 'plain' ? '#FFFFFF' : c.fill ? st.fill[c.fill] : st.fill[st.catFill[c.cat] ?? 'grey'];
      const sz = c.iconSize ?? (col ? 30 : 28);
      const dash = c.assumed || c.removed ? 'dashed' : 'solid';
      html = `<div style="${base}; padding: ${col ? '8px 12px' : '0 14px'}; ${flex}; gap: ${col ? 4 : 10}px; background: ${c.removed ? 'transparent' : fill}; border: 2px ${dash} ${c.removed ? '#9A9A9A' : st.text}; border-radius: 14px 6px 12px 5px / 6px 12px 5px 14px; color: ${c.removed ? '#6B6B6B' : st.text}; font-size: ${st.name[0]}px; line-height: ${st.name[2]}px">${glyph(c.icon, sz, c.removed ? '#6B6B6B' : st.text, 2)}<span><b style="font-weight: 700">${name}</b>${sub ? `<br><span style="font-size: ${st.sub[0]}px; line-height: ${st.sub[2]}px">${sub}</span>` : ''}</span></div>`;
    } else if (sn === 'mono') {
      const fill = st.fills[c.depth ?? 0];
      const sz = c.iconSize ?? (col ? 28 : 24);
      const edge = c.accent ? st.accent : st.text;
      const dash = c.assumed ? 'dashed' : 'solid';
      html = `<div style="${base}; padding: ${col ? '8px 10px' : '0 12px'}; ${flex}; gap: ${col ? 4 : 10}px; background: ${fill}; border: ${c.accent ? 2 : 1.25}px ${dash} ${edge}; border-radius: 4px; color: ${st.text}; font-size: ${st.name[0]}px; line-height: ${st.name[2]}px">${glyph(c.icon, sz, st.text, 1.5)}<span><b style="font-weight: 600">${name}</b>${sub ? `<br><span style="font-size: ${st.sub[0]}px; line-height: ${st.sub[2]}px; color: ${st.muted}">${sub}</span>` : ''}</span></div>`;
      if (c.stack) html = this.stackBehind(c, `background: ${fill}; border: 1.25px solid ${st.text}; border-radius: 4px`) + html;
    }
    if (c.stack && sn === 'clean') {
      const [fill, edge] = st.cat[c.cat];
      html = this.stackBehind(c, `background: ${fill}; border: ${st.bw}px solid ${edge}; border-radius: ${st.radius}px; opacity: 0.6`) + html;
    }
    this.L.cards.push(html);
    const card = { ...c, l: x, t: y, r: x + w, b: y + h, cx: x + w / 2, cy: y + h / 2 };
    // Where arrows meet a tile-and-caption card: a horizontal line meets the tile's side at the tile's middle, a
    // vertical one the top of the tile or the bottom of the caption. With an outline, the outline is the card.
    let boxes = null;
    if (sn === 'cloud') {
      const ts = c.tileSize, pad = c.assumed ? CLOUD_PAD : 0;
      card.hit = c.assumed ? { l: x, r: x + w, t: y, b: y + h } : { l: card.cx - ts / 2, r: card.cx + ts / 2, t: y, b: y + ts };
      card.anchorY = y + pad + ts / 2;
      // What can be seen: the tile and each caption line at its own width, or the outline.
      boxes = c.assumed ? [{ x, y, w, h }] : [{ x: card.cx - ts / 2, y, w: ts, h: ts }, ...c.lineW.map((lw, i) => ({ x: card.cx - lw / 2, y: y + ts + 6 + i * CLOUD_LINE, w: lw, h: CLOUD_LINE }))];
    }
    this.cards[id] = card;
    this.m.cards.push({ id, x, y, w, h, hit: card.hit, boxes, tileSize: c.tileSize, anchorPad: c.assumed ? CLOUD_PAD : 0 });
    return card;
  }
  /**
   * A cloud card's box fitted to what it shows: as wide as the tile or the widest caption line (rounded up to even),
   * as tall as the tile, the 6 px gap and 16 px a line; an assumed one 8 px bigger all round for its outline. `cx`
   * places it by the tile's centre. A width or height given is kept.
   */
  fitCloud(c) {
    const st = this.st;
    const ts = c.tileSize ?? 48;
    const lineW = [Math.ceil(textW(this.font(st.name[0], st.name[1]), c.name)), ...(c.sub ? [Math.ceil(textW(this.font(st.sub[0], st.sub[1]), c.sub))] : [])];
    const pad = c.assumed ? CLOUD_PAD : 0;
    const w = c.w ?? even(Math.max(ts, ...lineW)) + 2 * pad;
    const h = c.h ?? ts + 6 + lineW.length * CLOUD_LINE + 2 * pad;
    const x = c.cx != null ? Math.round(c.cx - w / 2) : c.x;
    return { ...c, tileSize: ts, lineW, w, h, x };
  }
  /** The card drawn twice behind itself (offset 6 and 12 px): replicas, "× 3". */
  stackBehind(c, css) {
    const out = [];
    for (const d of [12, 6]) out.push(`<div style="position: absolute; left: ${c.x + d}px; top: ${c.y - d}px; width: ${c.w}px; height: ${c.h}px; box-sizing: border-box; ${css}"></div>`);
    this.m.texts.push({ x: c.x, y: c.y - 12, w: c.w + 12, h: c.h + 12, what: 'stack ' + c.id, stackOf: c.id });
    return out.join('\n');
  }

  /** The point on a card's edge: side l r t b, `f` the fraction along it (0.5 = the middle). */
  anchor(id, side, f = 0.5) {
    const c = this.cards[id];
    if (!c) throw new Error('no card ' + id);
    const hit = c.hit ?? c;
    const L = hit.l, R = hit.r, T = hit.t, B = c.hit ? c.b : hit.b;
    // f > 1: an absolute x (top, bottom) or y (left, right) on that edge.
    const along = (a, b2) => (f > 1 ? f : Math.round(a + (b2 - a) * f));
    if (side === 'l') return [L, f > 1 ? f : c.anchorY ?? along(T, B)];
    if (side === 'r') return [R, f > 1 ? f : c.anchorY ?? along(T, B)];
    if (side === 't') return [along(L, R), T];
    if (side === 'b') return [along(L, R), B];
    throw new Error('side ' + side);
  }

  // ---- arrows
  /**
   * An arrow from one card's edge to another's, straight or bent at right angles.
   * from/to: [id, side, f] or a point [x, y] (with `toPoint`/`fromPoint`). via: corner points between them.
   * opts: dashed, main, color, width, both (head at both ends), head (false: a plain line), label, aria.
   */
  arrow({ from, to, via, mid, dashed = false, main = false, color, width, head = true, both = false, label, labels, aria, dash }) {
    const st = this.st;
    const A = typeof from[0] === 'string' ? this.anchor(...from) : from;
    const B = typeof to[0] === 'string' ? this.anchor(...to) : to;
    let pts = [A];
    if (via) pts.push(...via);
    else if (A[0] !== B[0] && A[1] !== B[1]) {
      const fs = typeof from[0] === 'string' ? from[1] : (Math.abs(B[0] - A[0]) > Math.abs(B[1] - A[1]) ? 'r' : 'b');
      const ts = typeof to[0] === 'string' ? to[1] : 'l';
      const hOut = fs === 'l' || fs === 'r', hIn = ts === 'l' || ts === 'r';
      if (hOut && !hIn) pts.push([B[0], A[1]]);
      else if (!hOut && hIn) pts.push([A[0], B[1]]);
      else if (!hOut && !hIn) { const my = mid ?? Math.round((A[1] + B[1]) / 2); pts.push([A[0], my], [B[0], my]); }
      else { const mx = mid ?? Math.round((A[0] + B[0]) / 2); pts.push([mx, A[1]], [mx, B[1]]); }
    }
    pts.push(B);
    // The tip stops 1px short of the card it points at; with `both`, the tail too.
    const shorten = (p, q) => { const dx = Math.sign(p[0] - q[0]), dy = Math.sign(p[1] - q[1]); return [p[0] - dx, p[1] - dy]; };
    if (head && typeof to[0] === 'string') pts[pts.length - 1] = shorten(pts[pts.length - 1], pts[pts.length - 2]);
    if (both && typeof from[0] === 'string') pts[0] = shorten(pts[0], pts[1]);
    const sw = width ?? (main ? st.mw : st.aw);
    const col = color ?? (main ? st.accent : st.arrow);
    const dasharray = dash ?? (dashed ? (this.styleName === 'sketch' ? '8 7' : '6 6') : null);
    const fromName = aria?.[0] ?? (typeof from[0] === 'string' ? this.cards[from[0]].name : 'the line');
    const toName = aria?.[1] ?? (typeof to[0] === 'string' ? this.cards[to[0]].name : 'the line');
    const name = aria?.[2] ?? `From ${fromName} to ${toName}`;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const last = i === pts.length - 2, first = i === 0;
      segs.push(this.segment(pts[i], pts[i + 1], { sw, col, dasharray, head: head && last, tail: both && first, named: last ? name : null, single: pts.length === 2 }));
    }
    this.L.arrows.push(...segs);
    const segGeom = [];
    for (let i = 0; i < pts.length - 1; i++) segGeom.push({ a: pts[i], b: pts[i + 1], from: typeof from[0] === 'string' ? from[0] : null, to: typeof to[0] === 'string' ? to[0] : null, name });
    this.m.segs.push(...segGeom);
    for (const lb of labels ?? (label ? [label] : [])) this.arrowLabel(pts, lb);
    return pts;
  }
  /** One straight segment as the editor's arrow svg (diagrams.md formulas). */
  segment(p, q, { sw, col, dasharray, head, tail, named }) {
    const h = 2 * sw;
    const horiz = p[1] === q[1];
    if (!horiz && p[0] !== q[0]) throw new Error(`diagonal segment ${p} → ${q}`);
    const n = horiz ? Math.abs(q[0] - p[0]) : Math.abs(q[1] - p[1]);
    const fwd = horiz ? q[0] > p[0] : q[1] > p[1];
    const left = horiz ? Math.min(p[0], q[0]) : p[0] - 4;
    const top = horiz ? p[1] - 4 : Math.min(p[1], q[1]);
    const W = horiz ? n : 8, H = horiz ? 8 : n;
    // path from tail to tip in the svg's own coordinates
    const s = fwd ? 0 : n, e = fwd ? n : 0;
    const dir = fwd ? 1 : -1;
    const s2 = s + (tail ? dir * h : 0), e2 = e - (head ? dir * h : 0);
    const d = horiz ? `M ${fmt(s2)} 4 L ${fmt(e2)} 4` : `M 4 ${fmt(s2)} L 4 ${fmt(e2)}`;
    let defs = '', markers = '';
    const mk = (orient) => `<marker id="dc-arrow-head-filled-${++this.marker}" orient="${orient}" markerWidth="5" markerHeight="5" refX="2" refY="2" overflow="visible"><path d="M0 0 L4 2 L0 4 Z" fill="${col}" stroke="none" style="stroke: none; fill: ${col}; fill: context-stroke"/></marker>`;
    if (head || tail) {
      const parts = [];
      if (head) { parts.push(mk('auto')); markers += ` marker-end="url(#dc-arrow-head-filled-${this.marker})"`; }
      if (tail) { parts.push(mk('auto-start-reverse')); markers += ` marker-start="url(#dc-arrow-head-filled-${this.marker})"`; }
      defs = `<defs>${parts.join('')}</defs>`;
    }
    const paths = `<path d="${d}"${markers}></path>`;
    const a11y = named ? `role="img" aria-label="${esc(named)}"` : 'aria-hidden="true"';
    const extra = this.wobble ? '; filter: url(#sketch-wobble)' : '';
    return `<svg ${a11y} width="${fmt(W)}" height="${fmt(H)}" viewBox="0 0 ${fmt(W)} ${fmt(H)}" preserveAspectRatio="none" style="position: absolute; left: ${fmt(left)}px; top: ${fmt(top)}px; width: ${fmt(W)}px; height: ${fmt(H)}px; overflow: visible; fill: none; stroke: ${col}; stroke-width: ${sw}${dasharray ? `; stroke-dasharray: ${dasharray}` : ''}; stroke-linecap: round; stroke-linejoin: round${extra}">${defs}${paths}</svg>`;
  }
  /** A plain line (no head), e.g. a lifeline or a network link. */
  line(p, q, { color, width, dash, aria, own = null } = {}) {
    const st = this.st;
    this.L.arrows.push(this.segment(p, q, { sw: width ?? st.aw, col: color ?? st.arrow, dasharray: dash, head: false, tail: false, named: aria ?? null }));
    this.m.segs.push({ a: p, b: q, from: own, to: null, name: aria ?? 'line', plain: true });
  }

  // ---- labels
  labelSize(text, step) {
    const st = this.st;
    const f = this.font(st.label[0], st.label[1]);
    const lines = text ? text.split('\n') : [];
    const tw = Math.max(0, ...lines.map((l) => textW(f, l)));
    const bs = this.badgeSize();
    const w = even(tw + (step != null ? bs + (text ? 6 : 0) : 0) + (text ? 12 : 4));
    const lh = this.styleName === 'sketch' ? 20 : 16;
    if (lines.length > 1) return { w, h: lines.length * lh + 6 };
    return { w, h: step != null ? bs + 4 : Math.max(20, Math.round(st.label[0] * 1.35) + 6) };
  }
  badgeSize() { return this.styleName === 'sketch' ? 24 : 20; }
  badge(step, extraCss = '') {
    const [bg, fg] = this.st.badge;
    const bs = this.badgeSize();
    const sk = this.styleName === 'sketch';
    return `<span style="flex: none; display: inline-flex; align-items: center; justify-content: center; width: ${bs}px; height: ${bs}px; border-radius: ${sk ? '50% 45% 50% 45%' : '50%'}; background: ${bg}; color: ${fg}; font-size: ${sk ? 14 : 11}px; font-weight: 700; line-height: 1${extraCss}">${esc(step)}</span>`;
  }
  /** Label on an arrow: text and/or a step badge, its own small block, clear of the line. */
  arrowLabel(pts, { text = '', step, seg, side, t = 0.5, dx = 0, dy = 0, at, bg }) {
    const i = seg ?? longest(pts);
    const p = pts[i], q = pts[i + 1];
    const horiz = p[1] === q[1];
    const { w, h } = this.labelSize(text, step);
    let x, y;
    if (at) { x = at[0] - w / 2; y = at[1] - h / 2; }
    else if (horiz) {
      const mx = p[0] + (q[0] - p[0]) * t;
      x = mx - w / 2;
      y = (side ?? 'above') === 'above' ? p[1] - 10 - h : p[1] + 10;
    } else {
      const my = p[1] + (q[1] - p[1]) * t;
      y = my - h / 2;
      x = (side ?? 'right') === 'right' ? p[0] + 10 : p[0] - 10 - w;
    }
    x = Math.round(x + dx); y = Math.round(y + dy);
    this.label({ x, y, w, h, text, step, bg });
  }
  label({ x, y, w, h, text = '', step, bg, color }) {
    const st = this.st;
    if (!w) ({ w, h } = this.labelSize(text, step));
    const surface = bg ?? this.surfaceAt(x + w / 2, y + h / 2);
    const [px, wt] = st.label;
    const multi = text.includes('\n');
    const inner = (step != null ? this.badge(step) : '') + (text ? (step != null || multi ? `<span${multi ? ' style="white-space: pre-line; text-align: center"' : ''}>${esc(text)}</span>` : esc(text)) : '');
    this.L.labels.push(`<div style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 ${text ? 6 : 2}px; background: ${surface}; border-radius: ${Math.min(h / 2, 12)}px; font-size: ${px}px; font-weight: ${wt}; line-height: ${this.styleName === 'sketch' ? 20 : 16}px; color: ${color ?? st.body}; white-space: nowrap">${inner}</div>`);
    this.m.labels.push({ x, y, w, h, what: 'label ' + (step ?? '') + ' ' + text });
  }
  /** What colour is under a point: the last panel there with a fill, else the board. */
  surfaceAt(x, y) {
    let s = this.surfaceBg ?? this.st.bg;
    for (const g of this.surfaces ?? []) if (x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h) s = g.fill;
    return s;
  }
  surface(x, y, w, h, fill) { (this.surfaces ??= []).push({ x, y, w, h, fill }); }

  /** Copies a panel board's elements into this one, moved by (dx, dy); arrow marker ids renumbered. */
  merge(sub, dx, dy) {
    const fam = FAMILY[sub.styleName];
    const move = (h) => h.replace(/position: absolute; left: ([\d.-]+)px; top: ([\d.-]+)px/g, (_, x, y) => `position: absolute; left: ${fmt(Number(x) + dx)}px; top: ${fmt(Number(y) + dy)}px`).replace(/^<div style="position: absolute;/, `<div style="font-family: ${fam}; position: absolute;`);
    const base = this.marker;
    const remark = (h) => h.replace(/dc-arrow-head-filled-(\d+)/g, (_, n) => `dc-arrow-head-filled-${Number(n) + base}`);
    this.marker += sub.marker;
    for (const k of Object.keys(this.L)) this.L[k].push(...sub.L[k].map((h) => remark(move(h))));
    const mv = (r) => ({ ...r, x: r.x + dx, y: r.y + dy });
    this.m.cards.push(...sub.m.cards.map((c) => ({ ...mv(c), id: sub.tag + c.id, hit: c.hit && { l: c.hit.l + dx, r: c.hit.r + dx, t: c.hit.t + dy, b: c.hit.b + dy } })));
    this.m.segs.push(...sub.m.segs.map((s) => ({ ...s, a: [s.a[0] + dx, s.a[1] + dy], b: [s.b[0] + dx, s.b[1] + dy], from: s.from && sub.tag + s.from, to: s.to && sub.tag + s.to })));
    this.m.labels.push(...sub.m.labels.map(mv));
    this.m.texts.push(...sub.m.texts.map(mv));
  }

  // ---- output
  html({ comment } = {}) {
    const links = this.fonts.map((f) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${f.replace(/&/g, '&amp;')}&amp;display=swap">`).join('\n');
    const L = this.L;
    const sec = (name, arr) => (arr.length ? `<!-- ${name} -->\n${arr.join('\n')}\n` : '');
    return `<!doctype html>
<html lang="${this.lang}">
<head>
<meta charset="utf-8">
<title>${esc(this.title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${links}
<style>
body{margin:0}
</style>
</helmet>
<div style="position: relative; width: ${this.w}px; height: ${this.h}px; overflow: hidden; ${this.bgCss}; font-family: ${FAMILY[this.styleName]}; color: ${this.st.text}">
${comment ? `<!-- ${comment} -->\n` : ''}${sec('defs', L.defs)}${sec('boundaries and bands', L.back)}${sec('arrows: one svg per straight segment', L.arrows)}${sec('components', L.cards)}${sec('arrow labels and steps', L.labels)}${sec('title, step list, legend', L.front)}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${this.w},"height":${this.h}}}'>
class Component extends DCLogic {}
</script>
</body>
</html>
`;
  }

  // ---- checks (geometry only; text overflow is checked in the browser)
  check() {
    const P = [];
    const inflate = (r, d) => ({ x: r.x - d, y: r.y - d, w: r.w + 2 * d, h: r.h + 2 * d });
    const hitRect = (c) => (c.hit ? [{ x: c.hit.l, y: c.hit.t, w: c.hit.r - c.hit.l, h: c.hit.b - c.hit.t }, { x: c.x, y: c.hit.b, w: c.w, h: c.y + c.h - c.hit.b }] : [c]);
    const segHits = (s, r) => {
      const [x1, y1] = s.a, [x2, y2] = s.b;
      const minx = Math.min(x1, x2), maxx = Math.max(x1, x2), miny = Math.min(y1, y2), maxy = Math.max(y1, y2);
      return maxx > r.x && minx < r.x + r.w && maxy > r.y && miny < r.y + r.h;
    };
    const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    for (const s of this.m.segs) for (const c of this.m.cards) {
      const own = c.id === s.from || c.id === s.to;
      for (const r of hitRect(c)) if (segHits(s, own ? inflate(r, -1) : inflate(r, 2))) P.push(`segment of "${s.name}" crosses card ${c.id}`);
    }
    // A label keeps clear of what a card shows (its box; a cloud card's tile, caption lines or outline, not the empty
    // width of its box) and of other text, and 8 px off a boundary's edge.
    const seen = this.m.cards.flatMap((c) => (c.boxes ?? [c]).map((r) => ({ ...r, what: 'card ' + c.id, clear: c.boxes ? LABEL_CLEAR_TILE : LABEL_CLEAR })));
    const texts = this.m.texts.filter((t) => !t.stackOf);
    const onEdge = (r, g) => {
      const acrossX = (x) => r.x < x && r.x + r.w > x && r.y < g.y + g.h && r.y + r.h > g.y;
      const acrossY = (y) => r.y < y && r.y + r.h > y && r.x < g.x + g.w && r.x + r.w > g.x;
      return acrossX(g.x) || acrossX(g.x + g.w) || acrossY(g.y) || acrossY(g.y + g.h);
    };
    // A line meets a cloud tile's side at the tile's middle (two on one side: 8 px either side of it), never lower.
    for (const sg of this.m.segs) for (const [end, id] of [[sg.a, sg.from], [sg.b, sg.to]]) {
      const c = id && this.m.cards.find((k) => k.id === id);
      if (!c?.boxes || !c.hit) continue;
      if (Math.abs(end[0] - c.hit.l) > 1 && Math.abs(end[0] - c.hit.r) > 1) continue;
      const mid = c.hit.t + (c.anchorPad ?? 0) + c.tileSize / 2;
      if (Math.abs(end[1] - mid) > 8) P.push(`${sg.name} meets card ${id} at y ${end[1]}, ${Math.abs(end[1] - mid)}px off the tile's middle`);
    }
    for (const l of this.m.labels) {
      for (const o of seen) if (overlap(inflate(l, o.clear), o)) P.push(`${l.what} is within ${o.clear}px of ${o.what}`);
      for (const o of texts) if (overlap(inflate(l, 3), o)) P.push(`${l.what} overlaps ${o.what}`);
      // A band is a row, not a boundary: a label on an arrow between two bands sits centred on the gap between them.
      for (const g of this.m.groups) if (!g.band && onEdge(inflate(l, LABEL_CLEAR_BOUNDARY), g)) P.push(`${l.what} sits on the edge of boundary ${g.name ?? `at ${g.x},${g.y}`}`);
      for (const s of this.m.segs) if (segHits(s, inflate(l, 2))) P.push(`${l.what} touches arrow "${s.name}"`);
      for (const k of this.m.labels) if (k !== l && overlap(l, k)) P.push(`${l.what} overlaps ${k.what}`);
    }
    for (let i = 0; i < this.m.cards.length; i++) for (let j = i + 1; j < this.m.cards.length; j++) if (overlap(this.m.cards[i], this.m.cards[j])) P.push(`cards ${this.m.cards[i].id} and ${this.m.cards[j].id} overlap`);
    for (const t of this.m.texts) {
      if (t.stackOf) continue;
      for (const c of this.m.cards) if (overlap(t, c)) P.push(`${t.what} overlaps card ${c.id}`);
      for (const s of this.m.segs) if (segHits(s, t)) P.push(`${t.what} touches arrow "${s.name}"`);
    }
    const em = this.edgeMargin ?? 48;
    for (const c of this.m.cards) if (c.x < em || c.y < em || c.x + c.w > this.w - em || c.y + c.h > this.h - em) P.push(`card ${c.id} within ${em}px of the edge`);
    return [...new Set(P)];
  }
}
function longest(pts) {
  let best = 0, bl = -1;
  for (let i = 0; i < pts.length - 1; i++) { const l = Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1]); if (l > bl) { bl = l; best = i; } }
  return best;
}

// ---------------------------------------------------------------------------------------------------- shared blocks
/** Title and subtitle at the top-left, each its own element. */
export function titles(b, { x = 64, y = 52, title, subtitle, size = 30, subSize = 16, w = 1200, color, subColor }) {
  const st = b.st;
  b.block('front', { x, y, w, h: Math.round(size * 1.3), css: `font-size: ${size}px; font-weight: 700; line-height: ${Math.round(size * 1.3)}px; color: ${color ?? st.text}; letter-spacing: -0.01em`, html: esc(title), what: 'title' });
  if (subtitle) b.block('front', { x, y: y + Math.round(size * 1.3) + 6, w, h: Math.round(subSize * 1.5), css: `font-size: ${subSize}px; line-height: ${Math.round(subSize * 1.5)}px; color: ${subColor ?? st.muted}`, html: esc(subtitle), what: 'subtitle' });
}
/** The step list: a heading and numbered rows in `cols` columns. */
export function stepList(b, { x, y, w, h: fixedH, cols = 1, steps, heading = 'Steps', rowH = 22, gap = 8, size = 14, color }) {
  const st = b.st;
  const rows = Math.ceil(steps.length / cols);
  const h = fixedH ?? 24 + rows * rowH + (rows - 1) * gap;
  const items = steps.map(([n, t]) => `<div style="display: flex; align-items: flex-start; gap: 10px">${b.badge(n, '; margin-top: 1px')}<span>${t}</span></div>`).join('');
  b.block('front', { x, y, w, h, css: `display: flex; flex-direction: column; gap: 10px; font-size: ${size}px; line-height: ${rowH}px; color: ${color ?? st.body}`, html: `<div style="font-size: 12px; font-weight: 700; line-height: 14px; letter-spacing: 0.08em; text-transform: uppercase; color: ${st.muted}">${esc(heading)}</div><div style="display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, auto); grid-auto-flow: column; column-gap: 28px; row-gap: ${gap}px">${items}</div>`, what: 'step list' });
  return h;
}
/** A legend box: swatches and line kinds. `items`: [{swatch:{fill,edge,radius}|line:{color,width,dash}|badge, text}] */
export function legend(b, { x, y, w, h, items, cols = 2, heading = 'Legend', bg, border, size = 13, color, headColor }) {
  const st = b.st;
  const it = items.map((i) => {
    let mark;
    if (i.swatch) mark = `<span style="flex: none; width: 16px; height: 16px; box-sizing: border-box; background: ${i.swatch.fill}; border: ${i.swatch.width ?? 1.5}px ${i.swatch.dash ?? 'solid'} ${i.swatch.edge}; border-radius: ${i.swatch.radius ?? 4}px"></span>`;
    else if (i.tile) mark = tile(i.tile.icon, 18, i.tile.color, i.tile.shape);
    else if (i.line) mark = `<svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true" style="flex: none"><path d="M 1 5 L ${i.line.head === false ? 31 : 25} 5" fill="none" stroke="${i.line.color}" stroke-width="${i.line.width}"${i.line.dash ? ` stroke-dasharray="${i.line.dash}"` : ''} stroke-linecap="round"/>${i.line.head === false ? '' : `<path d="M 24 1 L 31 5 L 24 9 Z" fill="${i.line.color}"/>`}</svg>`;
    else if (i.badge) mark = b.badge(i.badge);
    return `<div style="display: flex; align-items: center; gap: 8px">${mark}<span>${esc(i.text)}</span></div>`;
  }).join('');
  b.block('front', { x, y, w, h, css: `padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; background: ${bg ?? st.bg}; border: ${border ?? `1px solid ${st.rule ?? '#E2E8F0'}`}; border-radius: 10px; font-size: ${size}px; line-height: 18px; color: ${color ?? st.body}`, html: `<div style="font-size: 12px; font-weight: 700; line-height: 14px; letter-spacing: 0.08em; text-transform: uppercase; color: ${headColor ?? st.muted}">${esc(heading)}</div><div style="display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); column-gap: 18px; row-gap: 8px">${it}</div>`, what: 'legend' });
}

export function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
