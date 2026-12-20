// Styles.dc.html: the six styles side by side, each with its name, when to use it, its swatches and the same tiny
// diagram (three cards with icons, a solid and a dashed arrow with labels, a boundary, a step badge).
import { Board, S, FONTS, esc, tile } from './lib.mjs';

const PW = 576, PH = 520;
const GRID_DARK = 'background-color: #020617; background-image: linear-gradient(#1E293B 1px, transparent 1px), linear-gradient(90deg, #1E293B 1px, transparent 1px); background-size: 40px 40px';

const PANELS = [
  { style: 'clean', title: 'clean', tag: 'default', when: 'Explaining a system to anyone: docs, blog posts, onboarding, interviews. Pastel cards edged in their category colour.', type: 'Inter · Noto Sans SC', bg: '#FFFFFF',
    swatches: [['text', '#1E293B'], ['arrow', '#475569'], ['accent', '#2563EB'], ['client', '#3B82F6'], ['edge', '#8B5CF6'], ['compute', '#F97316'], ['data', '#10B981'], ['messaging', '#EC4899'], ['security', '#EF4444']] },
  { style: 'dark', title: 'dark', tag: 'blueprint', when: 'Engineering decks, READMEs, dark slides. Near-black with a 40 px grid, translucent cards on an opaque under-layer.', type: 'JetBrains Mono · Noto Sans SC', bg: GRID_DARK, raw: true,
    swatches: [['ground', '#020617'], ['card', '#0F172A'], ['text', '#E2E8F0'], ['accent', '#22D3EE'], ['edge', '#FBBF24'], ['compute', '#34D399'], ['data', '#A78BFA'], ['messaging', '#FB923C'], ['security', '#FB7185']] },
  { style: 'cloud', title: 'cloud', tag: 'AWS · GCP · Azure', when: 'Cloud deployments and reviews with a cloud team: service tiles with captions, nested region, VPC and subnet boundaries.', type: 'Inter', bg: '#FFFFFF',
    swatches: [['compute', '#ED7100'], ['storage', '#7AA116'], ['database', '#C925D1'], ['network', '#8C4FFF'], ['security', '#DD344C'], ['integration', '#E7157B'], ['AI / ML', '#01A88D'], ['general', '#232F3E'], ['accent', '#0972D3']] },
  { style: 'c4', title: 'c4', tag: 'C4 model', when: 'Software architecture in the C4 model, one level at a time: every box has a name, a [type] line and a sentence.', type: 'Inter', bg: '#FFFFFF',
    swatches: [['person', '#08427B'], ['system', '#1168BD'], ['container', '#3878C0'], ['component', '#85BBF0'], ['external', '#6E6779'], ['relation', '#707070'], ['boundary', '#444444']] },
  { style: 'sketch', title: 'sketch', tag: 'hand-drawn', when: 'Early design, workshops, napkin proposals: it says the design is still open. Marker fills on paper.', type: 'Kalam · Kaiti for Chinese', bg: '#FFFDF7',
    swatches: [['paper', '#FFFDF7'], ['ink', '#1E1E1E'], ['yellow', '#FFEC99'], ['blue', '#A5D8FF'], ['green', '#B2F2BB'], ['red', '#FFC9C9'], ['violet', '#D0BFFF'], ['orange', '#FFD8A8'], ['grey', '#E9ECEF']] },
  { style: 'mono', title: 'mono', tag: 'print', when: 'Papers, print, black-and-white documents. Greys by depth; colour only on the one path the diagram is about.', type: 'IBM Plex Sans · Noto Sans SC', bg: '#FFFFFF',
    swatches: [['paper', '#FFFFFF'], ['fill 1', '#F3F4F6'], ['fill 2', '#E5E7EB'], ['ink', '#111827'], ['accent', '#2563EB']] },
];

function panel(p) {
  const b = new Board({ w: PW, h: PH, style: p.style, title: p.title, wobble: p.style === 'sketch' });
  b.tag = p.style + '-';
  b.edgeMargin = 0;
  const st = S[p.style];
  const dark = p.style === 'dark', sk = p.style === 'sketch';
  b.surfaceBg = dark ? '#020617' : p.bg;
  b.block('back', { x: 0, y: 0, w: PW, h: PH, css: `${p.raw ? p.bg : `background: ${p.bg}`}; border: 1px solid ${dark ? '#1E293B' : '#E2E8F0'}; border-radius: 16px`, check: false });
  // name, tag, when, swatches, type
  b.block('front', { x: 28, y: 20, w: 520, h: 46, css: `display: flex; align-items: baseline; gap: 12px; font-size: ${sk ? 30 : 26}px; font-weight: 700; line-height: 46px; color: ${st.text}`, html: `<span>${esc(p.title)}</span><span style="font-size: ${sk ? 16 : 13}px; font-weight: 600; line-height: 20px; color: ${st.muted}">${esc(p.tag)}</span>`, what: 'name' });
  b.block('front', { x: 28, y: 64, w: 520, h: 44, css: `font-size: ${sk ? 16 : 14}px; line-height: 22px; color: ${st.body}`, html: esc(p.when), what: 'when' });
  const sw = p.swatches.map(([role, hex]) => `<div style="display: flex; flex-direction: column; gap: 3px; width: 54px"><span style="height: 26px; border-radius: 5px; background: ${hex}; border: 1px solid ${dark ? '#334155' : 'rgba(15,23,42,.14)'}"></span><span style="font-family: Inter, system-ui, sans-serif; font-size: 10px; line-height: 12px; color: ${dark ? '#94A3B8' : '#475569'}; white-space: nowrap">${esc(role)}</span><span style="font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 10px; line-height: 12px; color: ${dark ? '#CBD5E1' : '#1E293B'}">${hex}</span></div>`).join('');
  b.block('front', { x: 28, y: 118, w: 520, h: 56, css: 'display: flex; gap: 4px', html: sw, what: 'swatches' });
  b.block('front', { x: 28, y: 182, w: 520, h: 22, css: `font-size: ${sk ? 15 : 12}px; line-height: 22px; color: ${st.muted}`, html: `Type: ${esc(p.type)}`, what: 'type' });
  diagram(b, p.style, 28, 216);
  return b;
}

/** The same small diagram in every style, its top-left at (ox, oy), 520 × 276. */
function diagram(b, style, ox, oy) {
  const st = S[style];
  const X = (x) => ox + x, Y = (y) => oy + y;
  if (style === 'cloud') {
    const [edge, , , width] = st.bound.vpc;
    b.group({ x: X(228), y: Y(8), w: 292, h: 268, edge, width, radius: 0, name: 'VPC', nameColor: st.text, nameSize: 12.5, icon: { html: tile('aws-vpc', 24), size: 24, flush: true } });
    const tc = (id, cx, y, cat, icon, name, w = 128) => b.card({ id, x: X(cx - w / 2), y: Y(y), w, h: 62, cat, icon, name, tileSize: 40 });
    tc('web', 64, 52, 'general', 'users', 'Users', 96);
    tc('api', 400, 52, 'compute', 'aws-ec2', 'Amazon EC2');
    tc('q', 400, 184, 'integration', 'aws-sqs', 'Amazon SQS');
    b.arrow({ from: ['web', 'r'], to: ['api', 'l'], label: { step: 1, text: 'HTTPS', t: 0.244 } });
    b.arrow({ from: ['api', 'b'], to: ['q', 't'], dashed: true, label: { text: 'job', side: 'right' } });
    return;
  }
  if (style === 'c4') {
    const Y4 = (y) => oy - 8 + y;
    b.group({ x: X(248), y: Y4(0), w: 272, h: 292, edge: '#444444', dash: 'dashed', width: 1.5, radius: 6, name: 'Shop [Software System]', nameColor: '#444444', nameSize: 12, nameWeight: 600, nameAt: [X(260), Y4(268)] });
    b.card({ id: 'web', x: X(0), y: Y4(20), w: 140, h: 100, kind: 'person', icon: 'user', name: 'Customer', type: 'Person', sub: 'Buys things', iconSize: 20 });
    b.card({ id: 'api', x: X(288), y: Y4(20), w: 208, h: 100, kind: 'container', icon: 'server', name: 'API', type: 'Container: Go', sub: 'Serves the shop', iconSize: 20 });
    b.card({ id: 'q', x: X(288), y: Y4(160), w: 208, h: 100, kind: 'container', icon: 'queue', name: 'Job queue', type: 'Container: RabbitMQ', sub: 'Holds slow work', iconSize: 20 });
    b.arrow({ from: ['web', 'r'], to: ['api', 'l'], label: { step: 1, text: 'Uses\n[HTTPS]', t: 0.367 } });
    b.arrow({ from: ['api', 'b'], to: ['q', 't'], dashed: true, label: { text: 'Sends jobs to', side: 'right' } });
    return;
  }
  const boundary = {
    clean: { fill: '#F8FAFC', edge: '#E2E8F0', dash: 'solid', width: 1, name: 'VPC', nameColor: '#64748B', radius: 12 },
    dark: { fill: 'rgba(251,191,36,.05)', edge: '#FBBF24', dash: 'dashed', width: 1.5, name: 'region · us-east', nameColor: '#FBBF24', radius: 6 },
    sketch: { fill: 'transparent', edge: '#1E1E1E', dash: 'dashed', width: 2, name: 'Cluster', nameColor: '#1E1E1E', radius: '18px 8px 16px 6px / 8px 16px 6px 18px' },
    mono: { fill: '#F3F4F6', edge: '#111827', dash: 'solid', width: 1.25, name: 'Data centre', nameColor: '#111827', radius: 4 },
  }[style];
  b.group({ x: X(248), y: Y(8), w: 272, h: 268, ...boundary, nameSize: style === 'sketch' ? 17 : 12.5, nameWeight: 600 });
  b.surface(X(248), Y(8), 272, 268, boundary.fill === 'transparent' ? st.bg : boundary.fill);
  const cw = style === 'sketch' ? 168 : 160, ch = style === 'sketch' ? 64 : 60;
  const mono = style === 'mono';
  const sk = style === 'sketch';
  b.card({ id: 'web', x: X(0), y: Y(64), w: sk ? 148 : 136, h: ch, cat: 'client', icon: 'browser', name: 'Web app', depth: 0, iconSize: sk ? 24 : undefined });
  b.card({ id: 'api', x: X(304), y: Y(64), w: cw, h: ch, cat: 'compute', icon: 'server', name: 'API', sub: style === 'sketch' ? null : 'Service', depth: 0 });
  b.card({ id: 'q', x: X(304), y: Y(190), w: cw, h: ch, cat: 'messaging', icon: 'queue', name: 'Queue', sub: style === 'sketch' ? null : 'Jobs', depth: mono ? 2 : 0 });
  b.arrow({ from: ['web', 'r'], to: ['api', 'l'], main: mono, label: { step: 1, text: 'HTTPS', t: sk ? 0.314 : 0.35 } });
  b.arrow({ from: ['api', 'b'], to: ['q', 't'], dashed: true, label: { text: 'job', side: 'right' } });
}

export function stylesBoard() {
  const W = 1920, H = 1300;
  const fonts = [...new Set(Object.values(FONTS).flatMap((f) => f.split('&')))].join('&');
  const b = new Board({ w: W, h: H, style: 'clean', title: 'Styles', fonts: [fonts, 'family=JetBrains+Mono:wght@400;500;600;700'], bg: 'background: #EEF2F6' });
  b.block('front', { x: 64, y: 52, w: 1200, h: 40, css: 'font-size: 32px; font-weight: 700; line-height: 40px; color: #1E293B', html: 'Styles', what: 'title' });
  b.block('front', { x: 64, y: 98, w: 1792, h: 24, css: 'font-size: 16px; line-height: 24px; color: #475569', html: 'Six built-in styles, with the same names and colours on a whiteboard, a canvas and a page. In every one, colour is the category, a solid line is a synchronous call, a dashed line is asynchronous, and numbers mark the main flow.', what: 'subtitle' });
  PANELS.forEach((p, i) => {
    const sub = panel(p);
    const issues = sub.check();
    if (issues.length) console.log('styles panel ' + p.style + ':\n  ' + issues.join('\n  '));
    b.merge(sub, 64 + (i % 3) * (PW + 32), 156 + Math.floor(i / 3) * (PH + 32));
  });
  // the sketch panel's wobble filter
  b.raw('defs', `<svg width="0" height="0" aria-hidden="true" style="position: absolute; left: 0px; top: 0px; width: 0px; height: 0px"><filter id="sketch-wobble" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.5"/></filter></svg>`);
  return b;
}
