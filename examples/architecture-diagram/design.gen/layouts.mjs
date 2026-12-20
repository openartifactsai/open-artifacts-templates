// The eight layout boards (1200×800), each a small real diagram in one of the six styles.
import { Board, S, CAT_NAMES, esc, tile, glyph, stepList } from './lib.mjs';

const W = 1200, H = 800;
const GRID_DARK = 'background-color: #020617; background-image: linear-gradient(#1E293B 1px, transparent 1px), linear-gradient(90deg, #1E293B 1px, transparent 1px); background-size: 40px 40px';

/** The board's header: overline (layout n of 8 · style), the layout's name, what it is for. */
function header(b, n, name, line) {
  const st = b.st;
  const sk = b.styleName === 'sketch';
  b.block('front', { x: 64, y: sk ? 44 : 48, w: 700, h: sk ? 22 : 16, css: `font-size: ${sk ? 14 : 12}px; font-weight: 700; line-height: ${sk ? 22 : 16}px; letter-spacing: 0.08em; text-transform: uppercase; color: ${st.muted}`, html: `Layout ${n} of 8 · style: ${b.styleName}`, what: 'overline' });
  b.block('front', { x: 64, y: sk ? 64 : 70, w: 900, h: sk ? 52 : 40, css: `font-size: ${sk ? 34 : 30}px; font-weight: 700; line-height: ${sk ? 52 : 40}px; color: ${st.text}`, html: esc(name), what: 'title' });
  b.block('front', { x: 64, y: sk ? 116 : 114, w: 1072, h: sk ? 28 : 22, css: `font-size: ${sk ? 18 : 15}px; line-height: ${sk ? 28 : 22}px; color: ${st.muted}`, html: esc(line), what: 'subtitle' });
}
/** A legend at the bottom, one row or `rows`: items {swatch|line|tile, text}, or {br: true} to start a row. */
function legendRow(b, items, { y = 712, x = 64, w = 1072, color, rows = 1 } = {}) {
  const st = b.st;
  const sk = b.styleName === 'sketch';
  const mark = (i) => {
    let m;
    if (i.swatch) m = `<span style="flex: none; width: 16px; height: 16px; box-sizing: border-box; background: ${i.swatch.fill}; border: ${i.swatch.width ?? 1.5}px ${i.swatch.dash ?? 'solid'} ${i.swatch.edge}; border-radius: ${i.swatch.radius ?? 4}px"></span>`;
    else if (i.tile) m = tile(i.tile.icon, 18, i.tile.color, i.tile.shape);
    else if (i.line) m = `<svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true" style="flex: none"><path d="M 1 5 L ${i.line.head === false ? 31 : 25} 5" fill="none" stroke="${i.line.color}" stroke-width="${i.line.width}"${i.line.dash ? ` stroke-dasharray="${i.line.dash}"` : ''} stroke-linecap="round"/>${i.line.head === false ? '' : `<path d="M 24 1 L 31 5 L 24 9 Z" fill="${i.line.color}"/>`}</svg>`;
    return `<span style="display: inline-flex; align-items: center; gap: 8px">${m}<span>${esc(i.text)}</span></span>`;
  };
  const head = `<span style="font-size: ${sk ? 14 : 12}px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: ${st.muted}">Legend</span>`;
  const font = `font-size: ${sk ? 16 : 13}px; line-height: 24px; color: ${color ?? st.body}`;
  const h = rows * 24 + (rows - 1) * 6;
  // {br: true} splits the items into rows of their own, lined up after the heading.
  const groups = [[]];
  for (const i of items) i.br ? groups.push([]) : groups.at(-1).push(i);
  if (groups.length > 1) {
    const row = (g) => `<div style="display: flex; align-items: center; flex-wrap: wrap; column-gap: 22px">${g.map(mark).join('')}</div>`;
    b.block('front', { x, y, w, h, css: `display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: 22px; row-gap: 6px; ${font}`, html: head + groups.map((g, k) => (k ? '<span></span>' : '') + row(g)).join(''), what: 'legend row' });
    return;
  }
  b.block('front', { x, y, w, h, css: `display: flex; align-items: center; flex-wrap: wrap; column-gap: 22px; row-gap: 6px; ${font}`, html: head + items.map(mark).join(''), what: 'legend row' });
}
const sw = (st, c) => ({ swatch: { fill: st.cat[c][0], edge: st.cat[c][1] }, text: CAT_NAMES[c] });
const lines = (st, { main, async: a = true, sync = true } = {}) => [
  ...(main ? [{ line: { color: st.accent, width: st.mw }, text: main }] : []),
  ...(sync ? [{ line: { color: st.arrow, width: st.aw }, text: 'Sync call' }] : []),
  ...(a ? [{ line: { color: st.arrow, width: st.aw, dash: '4 4' }, text: a === true ? 'Async (event)' : a }] : []),
];

// 1 ------------------------------------------------------------------------------------------------------------ layered
export function layered() {
  const b = new Board({ w: W, h: H, style: 'clean', title: 'Layout: layered' });
  const st = S.clean;
  header(b, 1, 'Layered', 'Tiers a request passes down through: clients, services, data; external systems in a column on the right. 3–6 bands, at most 6 cards a band.');
  const tops = [164, 340, 516];
  ['Clients', 'Services', 'Data'].forEach((name, i) => {
    b.group({ x: 64, y: tops[i], w: 780, h: 160, fill: st.panel.fill, edge: st.panel.edge, name, upper: true, nameSize: 12, nameWeight: 700, nameAt: [84, tops[i] + 72], band: true });
    b.surface(64, tops[i], 780, 160, st.panel.fill);
  });
  b.block('back', { x: 944, y: 172, w: 180, h: 16, css: `font-size: 12px; font-weight: 700; line-height: 16px; letter-spacing: 0.08em; text-transform: uppercase; color: ${st.muted}`, html: 'External', what: 'external heading' });
  const X = [196, 420, 644], Y = [212, 388, 564], w = 184, h = 64;
  const c = (id, col, row, cat, icon, name, sub) => b.card({ id, x: X[col], y: Y[row], w, h, cat, icon, name, sub });
  c('web', 0, 0, 'client', 'browser', 'Web app', 'React');
  c('mobile', 1, 0, 'client', 'mobile', 'Mobile app', 'iOS, Android');
  c('partner', 2, 0, 'external', 'third-party', 'Partner', 'B2B API client');
  c('orders', 0, 1, 'compute', 'server', 'Orders', 'Service');
  c('catalog', 1, 1, 'compute', 'server', 'Catalog', 'Service');
  c('pay', 2, 1, 'compute', 'server', 'Payments', 'Service');
  c('odb', 0, 2, 'data', 'database', 'Orders DB', 'PostgreSQL');
  c('cache', 1, 2, 'data', 'cache', 'Cache', 'Redis');
  c('ledger', 2, 2, 'data', 'database', 'Ledger', 'PostgreSQL');
  b.card({ id: 'psp', x: 944, y: Y[1], w: 180, h, cat: 'external', icon: 'payment', name: 'Card network', sub: 'Third party' });
  b.card({ id: 'mail', x: 944, y: Y[2], w: 180, h, cat: 'external', icon: 'email', name: 'Email service', sub: 'Third party' });
  b.arrow({ from: ['web', 'b'], to: ['orders', 't'], label: { text: 'HTTPS' } });
  b.arrow({ from: ['mobile', 'b'], to: ['catalog', 't'], label: { text: 'HTTPS' } });
  b.arrow({ from: ['partner', 'b'], to: ['pay', 't'], label: { text: 'REST' } });
  b.arrow({ from: ['orders', 'b'], to: ['odb', 't'], label: { text: 'SQL' } });
  b.arrow({ from: ['catalog', 'b'], to: ['cache', 't'], label: { text: 'GET / SET' } });
  b.arrow({ from: ['pay', 'b'], to: ['ledger', 't'], label: { text: 'SQL' } });
  b.arrow({ from: ['pay', 'r', 0.25], to: ['psp', 'l', 0.25], label: { text: 'API' } });
  b.arrow({ from: ['pay', 'r', 0.75], to: ['mail', 'l'], via: [[880, Y[1] + 48], [880, Y[2] + 32]], dashed: true, label: { text: 'receipt', seg: 2, side: 'below', t: 0.3 } });
  legendRow(b, [sw(st, 'client'), sw(st, 'compute'), sw(st, 'data'), sw(st, 'external'), ...lines(st)]);
  return b;
}

// 2 ----------------------------------------------------------------------------------------------------------- pipeline
export function pipeline() {
  const b = new Board({ w: W, h: H, style: 'dark', title: 'Layout: pipeline', bg: GRID_DARK });
  const st = S.dark;
  header(b, 2, 'Pipeline', 'Stages left to right, each feeding the next; side services hang below the stage they drive. 3–7 stages.');
  const X = [64, 301, 538, 775, 1012], cw = 124, ch = 92;
  const A = 300, B = 500; // row centres
  const stages = ['Sources', 'Ingest', 'Store', 'Transform', 'Serve'];
  stages.forEach((s, i) => b.block('front', { x: X[i], y: 214, w: cw, h: 16, css: `font-size: 11.5px; font-weight: 700; line-height: 16px; letter-spacing: 0.08em; text-transform: uppercase; text-align: center; color: ${st.muted}`, html: s, what: 'stage ' + s }));
  const c = (id, i, cy, cat, icon, name, sub) => b.card({ id, x: X[i], y: cy - ch / 2, w: cw, h: ch, cat, icon, name, sub, layout: 'col' });
  c('appdb', 0, A, 'data', 'database', 'App DB', 'PostgreSQL');
  c('saas', 0, B, 'external', 'third-party', 'SaaS APIs', 'CRM, billing');
  c('stream', 1, A, 'messaging', 'stream', 'Stream', 'Kafka');
  c('lake', 2, A, 'data', 'data-lake', 'Data lake', 'raw, Parquet');
  c('spark', 3, A, 'compute', 'batch', 'Transform', 'Spark, dbt');
  c('orch', 3, B, 'observability', 'scheduler', 'Orchestrator', 'Airflow');
  c('wh', 4, A, 'data', 'warehouse', 'Warehouse', 'columnar');
  c('bi', 4, B, 'client', 'dashboard', 'Dashboards', 'BI');
  b.arrow({ from: ['appdb', 'r'], to: ['stream', 'l'], main: true, label: { text: 'CDC', step: 1 } });
  b.arrow({ from: ['stream', 'r'], to: ['lake', 'l'], main: true, label: { text: 'stream', step: 2 } });
  b.arrow({ from: ['lake', 'r'], to: ['spark', 'l'], main: true, label: { text: 'hourly', step: 3 } });
  b.arrow({ from: ['spark', 'r'], to: ['wh', 'l'], main: true, label: { text: 'nightly', step: 4 } });
  b.arrow({ from: ['saas', 'r'], to: ['stream', 'b'], label: { text: 'API pull', seg: 0 } });
  b.arrow({ from: ['orch', 't'], to: ['spark', 'b'], dashed: true, label: { text: 'triggers' } });
  b.arrow({ from: ['wh', 'b'], to: ['bi', 't'], label: { text: 'SQL', side: 'left' } });
  legendRow(b, [sw(st, 'data'), sw(st, 'messaging'), sw(st, 'compute'), sw(st, 'observability'), sw(st, 'client'), sw(st, 'external'), ...lines(st, { main: 'Main flow', async: 'Control (async)' })], { y: 676, color: st.body, rows: 2 });
  return b;
}

// 3 ---------------------------------------------------------------------------------------------------------------- hub
export function hub() {
  const b = new Board({ w: W, h: H, style: 'dark', title: 'Layout: hub', bg: GRID_DARK });
  const st = S.dark;
  header(b, 3, 'Hub', 'One thing everything talks to: callers above, what it calls below and beside. At most 8 spokes.');
  const cw = 200, ch = 64;
  const CX = [260, 600, 940], CY = [232, 420, 608];
  const c = (id, col, row, cat, icon, name, sub) => b.card({ id, x: CX[col] - cw / 2, y: CY[row] - ch / 2, w: cw, h: ch, cat, icon, name, sub });
  b.card({ id: 'hub', x: 440, y: 360, w: 320, h: 120, cat: 'compute', icon: 'server', name: 'Core system', sub: 'The system this diagram is about', iconSize: 30 });
  c('web', 0, 0, 'client', 'browser', 'Web app', 'Customers');
  c('mobile', 1, 0, 'client', 'mobile', 'Mobile app', 'Customers');
  c('partner', 2, 0, 'external', 'third-party', 'Partner API', 'B2B clients');
  c('idp', 0, 1, 'security', 'identity', 'Identity', 'OIDC provider');
  c('mon', 2, 1, 'observability', 'metrics', 'Monitoring', 'Metrics, logs');
  c('db', 0, 2, 'data', 'database', 'Database', 'PostgreSQL');
  c('bus', 1, 2, 'messaging', 'event-bus', 'Event bus', 'Kafka');
  c('llm', 2, 2, 'ai', 'llm', 'LLM API', 'Model provider');
  b.arrow({ from: ['web', 'r'], to: ['hub', 't', 476], label: { text: 'HTTPS', seg: 0 } });
  b.arrow({ from: ['mobile', 'b'], to: ['hub', 't'], label: { text: 'HTTPS' } });
  b.arrow({ from: ['partner', 'l'], to: ['hub', 't', 724], label: { text: 'REST', seg: 0 } });
  b.arrow({ from: ['hub', 'l'], to: ['idp', 'r'], label: { text: 'OIDC' } });
  b.arrow({ from: ['hub', 'r'], to: ['mon', 'l'], dashed: true, label: { text: 'OTLP' } });
  b.arrow({ from: ['hub', 'b', 476], to: ['db', 'r'], label: { text: 'SQL', seg: 1 } });
  b.arrow({ from: ['hub', 'b'], to: ['bus', 't'], dashed: true, label: { text: 'events' } });
  b.arrow({ from: ['hub', 'b', 724], to: ['llm', 'l'], label: { text: 'prompts', seg: 1 } });
  legendRow(b, [sw(st, 'client'), sw(st, 'compute'), sw(st, 'security'), sw(st, 'observability'), sw(st, 'data'), sw(st, 'messaging'), sw(st, 'ai'), sw(st, 'external'), ...lines(st)], { y: 676, rows: 2 });
  return b;
}

// 4 ------------------------------------------------------------------------------------------------------------- nested
export function nested() {
  const b = new Board({ w: W, h: H, style: 'cloud', title: 'Layout: nested' });
  const st = S.cloud;
  header(b, 4, 'Nested boundaries', 'Where things run: region ⊃ VPC ⊃ subnet rows, across availability-zone columns; users and edge services outside. At most 4 levels.');
  const bd = (k, x, y, w, h, name, icon, extra = {}) => {
    const [edge, fill, dash, width] = st.bound[k];
    const size = extra.badge ?? 24;
    const chip = icon ? { html: tile(icon, size), size, flush: true } : null;
    delete extra.badge;
    b.group({ x, y, w, h, fill, edge, dash, width, radius: 0, name, nameColor: st.text, nameSize: 12.5, nameWeight: 600, icon: chip, ...extra });
    if (fill !== 'none') b.surface(x, y, w, h, fill);
  };
  bd('region', 336, 156, 800, 508, 'AWS Region', 'aws-region');
  bd('vpc', 356, 188, 760, 460, 'VPC 10.0.0.0/16', 'aws-vpc');
  const AZ = [376, 744], azW = 352, azY = 304, azH = 328;
  AZ.forEach((x, i) => bd('az', x, azY, azW, azH, `Availability Zone ${i ? 'b' : 'a'}`, null, { nameAt: [x + 10, azY + 6] }));
  const rows = [['public', 'Public subnet', 330], ['private', 'Private subnet (app)', 430], ['private', 'Private subnet (data)', 530]];
  for (const x of AZ) for (const [k, name, y] of rows) bd(k, x + 12, y, azW - 24, 90, name, `aws-subnet-${k}`, { badge: 20, nameSize: 11.5, nameWeight: 500 });
  // Each card is as wide as its tile or caption, placed by the tile's centre. Users and CloudFront sit 164 apart so the
  // 108 px between their tiles holds the 82 px step label with 13 px either side.
  const tc = (id, cx, ty, cat, icon, name) => b.card({ id, cx, y: ty, cat, icon, name, tileSize: 40 });
  const A = 640, Bx = 1008;
  tc('users', 96, 226, 'general', 'users', 'Users');
  tc('cf', 260, 226, 'networking', 'aws-cloudfront', 'CloudFront');
  tc('r53', 260, 380, 'networking', 'aws-route53', 'Route 53');
  tc('alb', A, 226, 'networking', 'aws-elb', 'Load balancer');
  tc('nata', 548, 344, 'networking', 'aws-nat-gateway', 'NAT gateway');
  tc('natb', 916, 344, 'networking', 'aws-nat-gateway', 'NAT gateway');
  tc('ec2a', A, 444, 'compute', 'aws-ec2', 'App server');
  tc('ec2b', Bx, 444, 'compute', 'aws-ec2', 'App server');
  tc('rdsa', A, 544, 'database', 'aws-rds', 'RDS primary');
  tc('rdsb', Bx, 544, 'database', 'aws-rds', 'RDS standby');
  b.arrow({ from: ['users', 'r'], to: ['cf', 'l'], main: true, label: { step: 1, text: 'HTTPS' } });
  b.arrow({ from: ['users', 'b'], to: ['r53', 'l'], label: { text: 'DNS', seg: 1 } });
  b.arrow({ from: ['cf', 'r'], to: ['alb', 'l'], main: true, label: { step: 2, text: 'origin', t: 0.75 } });
  b.arrow({ from: ['alb', 'b'], to: ['ec2a', 't'], main: true, label: { step: 3, side: 'right' } });
  b.arrow({ from: ['alb', 'r'], to: ['ec2b', 't'], main: true, label: { step: 3, seg: 1, side: 'right', t: 0.6 } });
  b.arrow({ from: ['ec2a', 'b'], to: ['rdsa', 't'], main: true, label: { step: 4, text: 'SQL', at: [579, 568] } });
  // Two lines on RDS primary's right side: 8 px either side of the tile's middle (564).
  b.arrow({ from: ['ec2b', 'l'], to: ['rdsa', 'r', 556], via: [[736, 464], [736, 556]], label: { text: 'SQL', at: [942, 484] } });
  b.arrow({ from: ['rdsa', 'r', 572], to: ['rdsb', 'l', 572], dashed: true, label: { text: 'sync replication', side: 'below', t: 0.6 } });
  // The legend names the vendor categories of the tiles drawn (solid squares in the tile colours), then the
  // boundaries and the line kinds.
  const vendor = (c, text) => ({ swatch: { fill: st.tile[c], edge: st.tile[c], width: 0 }, text });
  legendRow(b, [
    vendor('general', 'General, users'),
    vendor('networking', 'Networking & content delivery'),
    vendor('compute', 'Compute'),
    vendor('database', 'Database'),
    { br: true },
    { swatch: { fill: 'none', edge: '#00A4A6', dash: 'dashed', width: 1.5, radius: 0 }, text: 'Region, AZ' },
    { swatch: { fill: 'none', edge: '#8C4FFF', width: 1.5, radius: 0 }, text: 'VPC' },
    { swatch: { fill: '#F2F6E8', edge: '#7AA116', width: 1, radius: 0 }, text: 'Public subnet' },
    { swatch: { fill: '#E6F6F7', edge: '#00A4A6', width: 1, radius: 0 }, text: 'Private subnet' },
    { line: { color: st.accent, width: st.mw }, text: 'Request path' },
    { line: { color: st.arrow, width: st.aw }, text: 'Call' },
    { line: { color: st.arrow, width: st.aw, dash: '4 4' }, text: 'Replication' },
  ], { y: 690, rows: 2 });
  return b;
}

// 5 -------------------------------------------------------------------------------------------------------------- event
export function event() {
  const b = new Board({ w: W, h: H, style: 'clean', title: 'Layout: event-driven' });
  const st = S.clean;
  header(b, 5, 'Event-driven', 'Producers on top, the bus across the middle, consumers below with their own stores; every arrow into or out of the bus is dashed and names its topic.');
  const pw = 200, ph = 64;
  const P = [300, 600, 900];
  const pc = (id, cx, y, cat, icon, name, sub, w = pw) => b.card({ id, x: cx - w / 2, y, w, h: ph, cat, icon, name, sub });
  pc('orders', P[0], 180, 'compute', 'server', 'Orders', 'Service');
  pc('pay', P[1], 180, 'compute', 'server', 'Payments', 'Service');
  pc('users', P[2], 180, 'compute', 'server', 'Accounts', 'Service');
  const pill = (t) => `<span style="display: inline-block; margin-left: 10px; padding: 0 10px; border: 1px solid #EC4899; border-radius: 999px; background: #FFFFFF; font-size: 12px; line-height: 22px; font-weight: 500; color: #9D174D">${t}</span>`;
  b.card({ id: 'bus', x: 64, y: 320, w: 1072, h: 64, cat: 'messaging', icon: 'event-bus', name: 'Event bus', sub: null });
  // topics as pills inside the bus card's label
  b.L.cards[b.L.cards.length - 1] = b.L.cards[b.L.cards.length - 1].replace('<b style="font-weight: 600">Event bus</b>', `<b style="font-weight: 600">Event bus</b><span style="font-size: 13px; color: #475569"> Kafka · topics</span>${pill('order.created')}${pill('payment.settled')}${pill('account.updated')}`);
  const C = [213, 471, 729, 987];
  pc('stock', C[0], 448, 'compute', 'server', 'Inventory', 'Consumer', 196);
  pc('notify', C[1], 448, 'compute', 'notification', 'Notifications', 'Consumer', 196);
  pc('analytics', C[2], 448, 'compute', 'server', 'Analytics', 'Consumer', 196);
  pc('search', C[3], 448, 'compute', 'search', 'Search indexer', 'Consumer', 196);
  pc('stockdb', C[0], 600, 'data', 'database', 'Inventory DB', 'PostgreSQL', 196);
  pc('push', C[1], 600, 'external', 'third-party', 'Push, email', 'Providers', 196);
  pc('wh', C[2], 600, 'data', 'warehouse', 'Warehouse', 'Columnar', 196);
  pc('index', C[3], 600, 'data', 'search', 'Search index', 'OpenSearch', 196);
  b.arrow({ from: ['orders', 'b'], to: ['bus', 't', P[0]], dashed: true, label: { text: 'order.created' } });
  b.arrow({ from: ['pay', 'b'], to: ['bus', 't', P[1]], dashed: true, label: { text: 'payment.settled' } });
  b.arrow({ from: ['users', 'b'], to: ['bus', 't', P[2]], dashed: true, label: { text: 'account.updated' } });
  b.arrow({ from: ['bus', 'b', C[0]], to: ['stock', 't'], dashed: true, label: { text: 'order.created' } });
  b.arrow({ from: ['bus', 'b', C[1]], to: ['notify', 't'], dashed: true, label: { text: 'payment.settled' } });
  b.arrow({ from: ['bus', 'b', C[2]], to: ['analytics', 't'], dashed: true, label: { text: 'all topics' } });
  b.arrow({ from: ['bus', 'b', C[3]], to: ['search', 't'], dashed: true, label: { text: 'account.updated' } });
  b.arrow({ from: ['stock', 'b'], to: ['stockdb', 't'], label: { text: 'SQL' } });
  b.arrow({ from: ['notify', 'b'], to: ['push', 't'], label: { text: 'HTTPS' } });
  b.arrow({ from: ['analytics', 'b'], to: ['wh', 't'], label: { text: 'batch load' } });
  b.arrow({ from: ['search', 'b'], to: ['index', 't'], label: { text: 'bulk index' } });
  legendRow(b, [sw(st, 'compute'), sw(st, 'messaging'), sw(st, 'data'), sw(st, 'external'), ...lines(st, { async: 'Event (async)' })]);
  return b;
}

// 6 ------------------------------------------------------------------------------------------------------------ network
export function network() {
  const b = new Board({ w: W, h: H, style: 'mono', title: 'Layout: network' });
  const st = S.mono;
  header(b, 6, 'Network topology', 'Devices and links from the Internet down to the desks; zones shaded, links named by interface, speed or subnet; uplinks thick. At most 5 tiers deep.');
  const cw = 196, ch = 52, cx = 520;
  const R = [160, 248, 336, 432, 528, 624]; // row tops
  const c = (id, x, row, icon, name, sub, depth = 0, w = cw) => b.card({ id, x, y: R[row], w, h: ch, icon, name, sub, depth });
  // zones
  const zone = (x, y, w, h, name, nameAt, dash = 'solid', fill = '#F3F4F6') => {
    b.group({ x, y, w, h, fill, edge: '#9CA3AF', dash, width: 1, radius: 4, name, nameColor: '#374151', nameSize: 11.5, nameAt });
    b.surface(x, y, w, h, fill);
  };
  zone(768, 304, 368, 100, 'DMZ · 172.16.0.0/24', [778, 309]);
  zone(64, 400, 268, 100, 'Servers · VLAN 10', [74, 405]);
  zone(256, 516, 600, 184, 'Users · VLAN 20 · 10.0.20.0/24', [266, 680], 'dashed', '#F9FAFB');
  c('inet', cx - cw / 2, 0, 'internet', 'Internet', 'ISP', 0);
  c('router', cx - cw / 2, 1, 'network-router', 'Edge router', null, 0);
  c('fw', cx - cw / 2, 2, 'firewall', 'Firewall', 'active / standby', 0);
  c('core', cx - cw / 2, 3, 'network-l3-switch', 'Core switch', 'Layer 3', 0);
  c('web', 800, 2, 'server', 'Web server', null, 0, 144);
  c('mail', 968, 2, 'email', 'Mail relay', null, 0, 144);
  c('files', 88, 3, 'network-nas', 'File server', 'NAS', 0, 220);
  c('acc1', 284, 4, 'network-switch', 'Access switch', 'Floor 1', 0);
  c('acc2', 560, 4, 'network-switch', 'Access switch', 'Floor 2', 0);
  c('desks', 284, 5, 'network-workstation', '24 × desks', null, 0);
  c('ap', 560, 5, 'network-wireless-ap', '4 × Wi-Fi APs', null, 0);
  b.card({ id: 'branch', x: 896, y: R[1], w: 196, h: ch, icon: 'network-vpn-gateway', name: 'Branch office', sub: 'site-to-site', depth: 0 });
  const link = (a, sa, z, sz, text, o = {}) => b.arrow({ from: [a, sa, o.fa ?? 0.5], to: [z, sz, o.fz ?? 0.5], head: false, width: o.w, dash: o.dash, via: o.via, label: text && { text, ...(o.label ?? {}) }, aria: [b.cards[a].name, b.cards[z].name, `Link from ${b.cards[a].name} to ${b.cards[z].name}`] });
  link('inet', 'b', 'router', 't', 'WAN 1 Gb/s', { w: 2.5 });
  link('router', 'b', 'fw', 't', 'outside', { w: 2.5 });
  link('fw', 'b', 'core', 't', 'inside · 10 Gb/s', { w: 2.5 });
  link('fw', 'r', 'web', 'l', 'dmz');
  link('web', 'r', 'mail', 'l', null);
  link('core', 'l', 'files', 'r', 'VLAN 10', { label: { t: 0.4 } });
  link('core', 'b', 'acc1', 't', null, { w: 2.5, via: [[520, 500], [382, 500]] });
  link('core', 'b', 'acc2', 't', null, { w: 2.5, via: [[520, 500], [658, 500]] });
  link('acc1', 'b', 'desks', 't', '1 Gb/s');
  link('acc2', 'b', 'ap', 't', 'PoE');
  link('router', 'r', 'branch', 'l', 'IPsec VPN', { dash: '6 6' });
  legendRow(b, [
    { line: { color: st.text, width: 2.5, head: false }, text: 'Uplink, trunk' },
    { line: { color: st.text, width: 1.25, head: false }, text: 'Access link' },
    { line: { color: st.text, width: 1.25, dash: '4 4', head: false }, text: 'VPN tunnel' },
    { swatch: { fill: '#F3F4F6', edge: '#9CA3AF', width: 1 }, text: 'Zone' },
    { swatch: { fill: '#F9FAFB', edge: '#9CA3AF', width: 1, dash: 'dashed' }, text: 'VLAN' },
  ], { y: 716 });
  return b;
}

// 7 ----------------------------------------------------------------------------------------------------------- sequence
export function sequence() {
  const b = new Board({ w: W, h: H, style: 'c4', title: 'Layout: sequence' });
  const st = S.c4;
  header(b, 7, 'Sequence', 'Who calls whom, in time order: participants across the top, numbered messages down, replies dashed. At most 6 participants, 14 messages.');
  const LX = [180, 452, 724, 996];
  const pw = 216, ph = 100, py = 156;
  const P = [
    ['user', 'person', 'user', 'User', 'Person', 'Wants to see their orders'],
    ['web', 'container', 'browser', 'Web app', 'Container: React SPA', 'The shop in the browser'],
    ['auth', 'external', 'identity', 'Auth server', 'External system: OIDC', 'Signs users in'],
    ['api', 'container', 'server', 'Orders API', 'Container: Go', 'Serves order data'],
  ];
  // phase band behind messages 5 and 6
  b.group({ x: 64, y: 446, w: 1072, h: 102, fill: '#F1F5F9', edge: null, radius: 6, name: 'Token exchange', nameColor: '#4B5563', nameSize: 12, nameWeight: 700, upper: true, nameAt: [1010, 454] });
  b.surface(64, 446, 1072, 102, '#F1F5F9');
  P.forEach(([id, kind, icon, name, type, sub], i) => b.card({ id, x: LX[i] - pw / 2, y: py, w: pw, h: ph, kind, icon, name, type, sub, iconSize: 20 }));
  for (let i = 0; i < 4; i++) b.line([LX[i], py + ph], [LX[i], 664], { color: '#707070', width: 1.25, dash: '4 4', own: P[i][0] });
  const msgs = [
    [0, 1, 'Opens the app', false],
    [1, 2, 'Redirect to /authorize (PKCE)', false],
    [0, 2, 'Signs in, consents', false, 0.25],
    [2, 1, 'Redirect back with a code', true],
    [1, 2, 'Code + verifier for tokens', false],
    [2, 1, 'Access and ID tokens', true],
    [1, 3, 'GET /orders, bearer token', false, 0.25],
    [3, 1, 'Orders as JSON', true, 0.75],
  ];
  msgs.forEach(([f, t, text, reply, at], i) => {
    const y = 304 + i * 44 + (i >= 4 ? 8 : 0) + (i >= 6 ? 14 : 0);
    const x1 = LX[f], x2 = LX[t] + (t > f ? -1 : 1);
    b.arrow({ from: [x1, y], to: [x2, y], via: [], dashed: reply, label: { text, step: i + 1, t: at ?? 0.5 }, aria: [P[f][3], P[t][3], `Message ${i + 1}, from ${P[f][3]} to ${P[t][3]}: ${text}`] });
  });
  legendRow(b, [
    { swatch: { fill: '#08427B', edge: '#08427B' }, text: 'Person' },
    { swatch: { fill: '#3878C0', edge: '#3878C0' }, text: 'Container' },
    { swatch: { fill: '#6E6779', edge: '#6E6779' }, text: 'External system' },
    { line: { color: st.arrow, width: 1.5 }, text: 'Request' },
    { line: { color: st.arrow, width: 1.5, dash: '4 4' }, text: 'Reply' },
  ], { y: 712 });
  return b;
}

// 8 ------------------------------------------------------------------------------------------------------------ compare
export function compare() {
  // Taller than the other layouts: each panel has its own step list and notes under it.
  const H8 = 960;
  const b = new Board({ w: W, h: H8, style: 'sketch', title: 'Layout: compare', wobble: true });
  const st = S.sketch;
  b.raw('defs', `<svg width="0" height="0" aria-hidden="true" style="position: absolute; left: 0px; top: 0px; width: 0px; height: 0px"><filter id="sketch-wobble" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.5"/></filter></svg>`);
  header(b, 8, 'Before and after', 'The same skeleton in every panel. A card\'s fill says what happened to it; its icon says what it is. 2–4 panels.');
  const panels = [[64, 'Today: one monolith'], [616, 'Proposed: payments on its own']];
  panels.forEach(([x, name]) => {
    b.group({ x, y: 160, w: 520, h: 470, fill: 'transparent', edge: '#1E1E1E', width: 2, radius: '18px 8px 16px 6px / 8px 16px 6px 18px', name, nameColor: st.text, nameSize: 20, nameWeight: 700, nameAt: [x + 18, 172] });
  });
  // Marks: kept grey, added green, changed yellow with what changed on its second line, removed dashed and faded
  // with "(removed)" after its name. Today's panel is all kept.
  const KEPT = { fill: 'grey' }, ADDED = { fill: 'green' }, CHANGED = { fill: 'yellow' }, REMOVED = { removed: true };
  for (const [px] of panels) {
    const L = px === 64 ? 'a' : 'b';
    const cx1 = px + 150, cx2 = px + 390;
    const card = (id, cx, y, o) => b.card({ id: L + id, x: cx - 108, y, w: 216, h: 64, ...o });
    card('client', cx1, 216, { ...KEPT, icon: 'browser', name: 'Web app' });
    if (L === 'b') card('gw', cx1, 324, { ...ADDED, icon: 'api-gateway', name: 'API gateway', sub: 'routes by path' });
    if (L === 'a') card('mono', cx1, 432, { ...KEPT, icon: 'server', name: 'Monolith', sub: 'orders, payments' });
    else card('mono', cx1, 432, { ...CHANGED, icon: 'server', name: 'Monolith', sub: 'payments moved out' });
    card('db', cx1, 540, { ...KEPT, icon: 'database', name: 'Database' });
    if (L === 'a') card('cron', cx2, 216, { ...KEPT, icon: 'cron', name: 'Billing cron', sub: 'nightly' });
    else card('cron', cx2, 216, { ...REMOVED, icon: 'cron', name: 'Billing cron (removed)' });
    if (L === 'b') {
      card('pay', cx2, 432, { ...ADDED, icon: 'server', name: 'Payments', sub: 'charges, refunds' });
      card('paydb', cx2, 540, { ...ADDED, icon: 'database', name: 'Payments DB' });
    }
    if (L === 'a') {
      b.arrow({ from: ['aclient', 'b'], to: ['amono', 't'], label: { step: 1, text: 'HTTPS' } });
      b.arrow({ from: ['amono', 'b'], to: ['adb', 't'], label: { step: 2, text: 'SQL' } });
      b.arrow({ from: ['acron', 'b'], to: ['amono', 'r'], label: { step: 3, text: 'billing run', seg: 0, t: 0.62 } });
    } else {
      b.arrow({ from: ['bclient', 'b'], to: ['bgw', 't'], label: { step: 1, text: 'HTTPS' } });
      b.arrow({ from: ['bgw', 'b'], to: ['bmono', 't'], label: { step: 2, text: '/orders' } });
      b.arrow({ from: ['bmono', 'b'], to: ['bdb', 't'], label: { text: 'SQL' } });
      b.arrow({ from: ['bgw', 'r'], to: ['bpay', 't'], label: { step: 3, text: '/payments', seg: 0, t: 0.5 } });
      b.arrow({ from: ['bpay', 'b'], to: ['bpaydb', 't'], label: { step: 4, text: 'SQL' } });
    }
  }
  // Under each panel: its own steps (numbered from 1), then what changes and why; under the proposal, its cost.
  const steps = {
    a: [[1, 'The web app calls the monolith over HTTPS.'], [2, 'The monolith reads and writes the one database.'], [3, 'Each night the billing cron runs billing in it.']],
    b: [[1, 'The web app calls the new gateway over HTTPS.'], [2, 'Order requests go to the monolith, as before.'], [3, 'Payment requests go to the new Payments service,'], [4, 'which keeps its own database.']],
  };
  // Rows 26 tall: a sketch step badge is 24.
  const listH = Math.max(...Object.values(steps).map((s) => 24 + s.length * 26 + (s.length - 1) * 8));
  const notes = {
    a: 'One deploy for everything, and the nightly billing run locks the tables that orders use.',
    b: 'Payments deploys on its own and the cron goes. Cost: a second database to run, and an order and its payment now agree only eventually.',
  };
  panels.forEach(([x], i) => {
    const L = i ? 'b' : 'a';
    stepList(b, { x, y: 654, w: 520, h: listH, steps: steps[L], size: 16, rowH: 26 });
    b.block('front', { x, y: 654 + listH + 16, w: 520, h: 66, css: `font-size: 16px; line-height: 22px; color: ${st.text}`, html: esc(notes[L]), what: 'notes ' + L });
  });
  legendRow(b, [
    { swatch: { fill: st.fill.grey, edge: '#1E1E1E', width: 2, radius: 6 }, text: 'Kept' },
    { swatch: { fill: st.fill.green, edge: '#1E1E1E', width: 2, radius: 6 }, text: 'Added' },
    { swatch: { fill: st.fill.yellow, edge: '#1E1E1E', width: 2, radius: 6 }, text: 'Changed' },
    { swatch: { fill: 'transparent', edge: '#9A9A9A', width: 2, dash: 'dashed', radius: 6 }, text: 'Removed' },
    { line: { color: st.text, width: 2 }, text: 'Call' },
  ], { y: 888 });
  return b;
}

export const LAYOUTS = [
  ['layout-layered.dc.html', 'Layout 1 · layered (clean)', layered],
  ['layout-pipeline.dc.html', 'Layout 2 · pipeline (dark)', pipeline],
  ['layout-hub.dc.html', 'Layout 3 · hub (dark)', hub],
  ['layout-nested.dc.html', 'Layout 4 · nested (cloud)', nested],
  ['layout-event.dc.html', 'Layout 5 · event-driven (clean)', event],
  ['layout-network.dc.html', 'Layout 6 · network (mono)', network],
  ['layout-sequence.dc.html', 'Layout 7 · sequence (c4)', sequence],
  ['layout-compare.dc.html', 'Layout 8 · compare (sketch)', compare],
];
