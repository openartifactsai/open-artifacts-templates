#!/usr/bin/env node
// Writes the architecture-diagram template's example whiteboard, a board of six pages: four drawn the way
// types/architecture-diagram/reference/whiteboard.md says. Run it from the repository's top folder:
//
//   node examples/architecture-diagram/whiteboard.gen.mjs
//
// It rewrites examples/architecture-diagram/whiteboard/db/ (board/meta.json, board/pages.json and one
// elements/<id>.json per element), byte for byte the same on every run, with the icons of
// types/architecture-diagram/reference/icons/. Check it with the whiteboard's own command line:
//
//   node <open-artifacts>/artifact-types/whiteboard/scripts/cli.mjs check examples/architecture-diagram/whiteboard
//
// Every system on the board is made up, to show the template's styles and layouts.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '../..');
const out = join(repo, 'examples/architecture-diagram/whiteboard');
const iconDir = join(repo, 'types/architecture-diagram/reference/icons');
const ICONS = {};
for (const group of ['generic', 'network', 'aws', 'gcp', 'azure', 'k8s']) Object.assign(ICONS, JSON.parse(readFileSync(join(iconDir, `${group}.json`), 'utf8')));

// ---------------------------------------------------------------------------------------------------------------
// The board: elements in the order they are written (back to front), each on its page.

const elements = [];
const pages = {};
let page = 'p1';
let groupCount = 0;
const newGroup = () => `g${++groupCount}`;

/** Adds an element on the current page and returns its id (`e1`, `e2`, … across every page). */
function add(data) {
  const id = `e${elements.length + 1}`;
  elements.push({ id, data: page === 'p1' ? data : { page, ...data } });
  return id;
}

function startPage(id, name) {
  page = id;
  pages[id] = { name, at: Object.keys(pages).length + 1 };
}

const hex = (color) => color.toLowerCase();

/** An icon as a whiteboard image; a glyph (it draws in currentColor) is recoloured when `color` is given. */
function icon(id, x, y, { size, color, alt, groups } = {}) {
  const entry = ICONS[id];
  if (!entry) throw new Error(`no icon ${id}`);
  const src = color ? entry.src.replaceAll('currentColor', `%23${hex(color).slice(1)}`) : entry.src;
  return add({ type: 'image', x, y, w: size ?? entry.w, h: size ?? entry.h, by: 'agent', style: 'plain', alt: alt ?? `${entry.name} 图标`, src, ...(groups ? { groups } : {}) });
}

const text = (x, y, words, more = {}) => add({ type: 'text', x, y, text: words, ...more });

/** Title, subtitle and the note that the system is made up. */
function heading(x, y, title, subtitle, note, wrap = 1100) {
  text(x, y, title, { size: 40 }); // the board's own ink: black on a light board, near white on a dark one
  text(x, y + 64, subtitle, { size: 18, color: '#475569', wrap });
  text(x, y + 98, note, { size: 14, color: '#64748b', wrap });
}

// ---------------------------------------------------------------------------------------------------------------
// Recipes (reference/whiteboard.md): cards, tiles, boundaries, arrows, badges, legend.

/**
 * A card: a rounded block in the category's fill and edge, its glyph at the left and the name (and, detailed, a
 * second line) beside it, grouped so they move together. Returns the block's id: arrows attach to it.
 */
function card(x, y, { w = 200, name, detail, glyph, fill, edge, ink = '#1e293b', muted = '#64748b', iconColor, kind = 'rounded' }) {
  const g = newGroup();
  const h = detail ? 72 : 64;
  const id = add({ type: 'shape', kind, x, y, w, h, color: hex(fill), stroke: hex(edge), solid: true, text: '', groups: [g] });
  icon(glyph, x + 16, y + (h - 32) / 2, { size: 32, color: iconColor ?? edge, groups: [g] });
  if (detail) {
    text(x + 60, y + 14, `**${name}**`, { wrap: w - 72, color: hex(ink), groups: [g] });
    text(x + 60, y + 38, detail, { size: 14, wrap: w - 72, color: hex(muted), groups: [g] });
  } else text(x + 60, y + 21, `**${name}**`, { wrap: w - 72, color: hex(ink), groups: [g] });
  return id;
}

/** A cloud tile: the service's 48 tile and its name under it, no box. Arrows attach to the tile, or to the caption from below. */
function tile(cx, y, id, caption, { lines = 1, alt } = {}) {
  const g = newGroup();
  const t = icon(id, cx - 24, y, { groups: [g], alt: alt ?? `${caption.replace(/\n/g, ' ')} 图标` });
  const c = text(cx - 60, y + 56, caption, { size: 14, wrap: 120, textAlign: 'center', color: '#232f3e', groups: [g] });
  return { tile: t, caption: c, cx, cy: y + 24, bottom: y + 56 + Math.round(lines * 19) };
}

/** A boundary's name inside its top-left corner, after its icon (in the edge colour, which reads on both boards). */
function boundaryLabel(x, y, label, { color, iconId, iconColor, groups }) {
  if (iconId) icon(iconId, x + 16, y + 16, { size: 24, color: ICONS[iconId].src.includes('currentColor') ? iconColor ?? color : undefined, alt: `${label.replace(/\*\*/g, '')} 图标`, groups });
  text(x + (iconId ? 48 : 16), y + 19, label, { size: 14, color: hex(color), groups });
}

/**
 * A boundary with no fill (an account, a region, a VPC, a zone, a scaling group): four lines without heads, solid or
 * dashed, grouped with its name. Lines are no obstacle, so arrows and labels inside behave as on open board.
 */
function frame(x, y, w, h, { edge, label, labelColor, iconId, dash = false, weight = 2 }) {
  const g = newGroup();
  const corners = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  for (let i = 0; i < 4; i++) add({ type: 'arrow', from: corners[i], to: corners[(i + 1) % 4], head: 'none', dash, color: hex(edge), weight, groups: [g] });
  boundaryLabel(x, y, label, { color: labelColor ?? edge, iconId, iconColor: edge, groups: [g] });
}

/** A tinted boundary: a section in the edge colour (10 % tint), named inside like the others. */
function panel(x, y, w, h, { edge, label, labelColor, iconId }) {
  add({ type: 'container', x, y, w, h, color: hex(edge), text: '' });
  boundaryLabel(x, y, label, { color: labelColor ?? edge, iconId, iconColor: edge });
}

/**
 * An arrow between two ids (or points). Its label rides on the line, except on an upright stretch (`at`, the
 * stretch's middle): there the line would show between the letters, so the words are a text centred on the line
 * instead, and the board cuts the line around a text it crosses. Such an arrow spells out its heads (`heads`): an
 * arrow with them keeps its route, where one with `head` would be drawn around the text. Every line names its weight:
 * one without is drawn 3 wide, as heavy as the main path.
 */
function arrow(from, to, { fromSide, toSide, label, at, dash = false, flow, color = '#475569', weight = 1.5, head = 'end', bends } = {}) {
  const id = add({
    type: 'arrow', from, to, ...(fromSide ? { fromSide } : {}), ...(toSide ? { toSide } : {}), ...(bends ? { bends } : {}),
    ...(at ? { heads: [head === 'both' ? 'arrow' : 'none', head === 'none' ? 'none' : 'arrow'] } : { head }),
    dash, ...(flow ? { flow: true } : {}), color: hex(color), weight, ...(label && !at ? { label } : {}),
  });
  if (label && at) lineWords(at[0], at[1], label, color);
  return id;
}

/** Words centred at (mx, my) on an upright line, in the line's colour: 14 px, one line, wrapped wider than they are. */
function lineWords(mx, my, words, color) {
  const w = 2 * Math.ceil((labelWidth(words) + 24) / 2);
  return text(mx - w / 2, my - 10, words, { size: 14, wrap: w, textAlign: 'center', color: hex(color) });
}

/**
 * A step number: a circle in the arrows' colour, its centre at (cx, cy). 28 is the least that holds a bold 14 numeral
 * (a smaller ellipse grows taller to fit it); two characters (5a) take 36 × 28.
 */
const badgeWidth = (n) => (String(n).length > 1 ? 36 : 28);
function badge(cx, cy, n, { fill = '#475569' } = {}) {
  const w = badgeWidth(n);
  return add({ type: 'shape', kind: 'ellipse', x: cx - w / 2, y: cy - 14, w, h: 28, color: hex(fill), ink: '#ffffff', size: 14, text: `**${n}**` });
}

/** How wide 14 px words are, in board units: w14 in reference/whiteboard.md (Text widths). */
function labelWidth(s) {
  return [...s].reduce((w, c) => w +
    (/[\u2e80-\u9fff\uac00-\ud7af\u3000-\u303f\uff00-\uffef]/.test(c) ? 14
    : /[MW]/.test(c) ? 13 : /[mw]/.test(c) ? 12
    : /[\s.,:;'|!ilIj]/.test(c) ? 4
    : /[A-Z0-9#$%&?@]/.test(c) ? 9
    : /[frt()[\]/\-"]/.test(c) ? 5 : 7.5), 0);
}

/**
 * A step number on its label's tail side (the end its line comes from), 16 clear of the label, the label centred at
 * (mx, my): before it on a line running right (`dir` 1) or down, after it on one running left (`dir` -1).
 */
function stepBefore(mx, my, label, n, { dir = 1, ...opts } = {}) {
  return badge(Math.round(mx - dir * (labelWidth(label) / 2 + 16 + badgeWidth(n) / 2)), my, n, opts);
}

/** A legend: a plain section titled 图例 with one row (a sample, then its words) every 28, as wide as its longest words need. */
function legend(x, y, rows) {
  const w = 2 * Math.ceil((92 + Math.max(...rows.map((row) => labelWidth(row.label))) + 24) / 2);
  const h = 28 + rows.length * 28;
  add({ type: 'container', x, y, w, h, color: 'white', text: '图例' });
  rows.forEach((row, i) => {
    const cy = y + 24 + i * 28 + 10;
    row.sample(x + 24, cy);
    text(x + 92, cy - 10, row.label, { size: 14, color: '#334155' });
  });
  return { bottom: y + h, right: x + w };
}
const lineSample = (opts) => (x, cy) => add({ type: 'arrow', from: [x, cy], to: [x + 52, cy], head: opts.head ?? 'end', dash: Boolean(opts.dash), ...(opts.flow ? { flow: true } : {}), color: hex(opts.color), weight: opts.weight ?? 1.5 });
const panelSample = (edge) => (x, cy) => add({ type: 'container', x, y: cy - 10, w: 52, h: 20, color: hex(edge), text: '' });
const boxSample = (opts) => (x, cy) => add({ type: 'shape', kind: opts.kind ?? 'rect', x, y: cy - 10, w: 52, h: 20, color: hex(opts.fill ?? 'white'), ...(opts.fill ? {} : { hollow: true }), stroke: hex(opts.edge), ...(opts.solid ? { solid: true } : {}), text: '' });

// ---------------------------------------------------------------------------------------------------------------
// p1 「AWS 三层 Web 应用」: cloud style, nested layout. AWS Cloud ⊃ region ⊃ VPC ⊃ two AZs (columns) ⊃ public,
// application and data subnets (rows), so the standby database sits level with the primary.

startPage('p1', 'AWS 三层 Web 应用');
{
  const C = { ink: '#232f3e', line: '#545b64', teal: '#00a4a6', tealText: '#00787a', vpc: '#8c4fff', pub: '#7aa116', pubText: '#4d6b0a', asg: '#ed7100', asgText: '#b45309' };
  heading(-340, 0, 'AWS 三层 Web 应用', '一个网页请求怎样穿过 AWS：DNS、CDN 与 WAF、负载均衡、两个可用区里的应用服务器、缓存和数据库。', '示例：虚构的系统，用来演示「云厂商」样式和「嵌套边界」布局。');

  // Boundaries, outside in: each starts 56 below its parent's top (the name's row) and 24 inside its other edges. Each
  // AWS boundary has its badge (a tile in the boundary's own colour) before its name; availability zones and the
  // scaling group have none.
  frame(144, 150, 1360, 1072, { edge: C.ink, label: '**AWS Cloud**', iconId: 'aws-cloud' });
  frame(344, 206, 1136, 992, { edge: C.teal, labelColor: C.tealText, label: '**区域** ap-northeast-1', iconId: 'aws-region', dash: true });
  frame(528, 262, 928, 912, { edge: C.vpc, label: '**VPC** 10.0.0.0/16', iconId: 'aws-vpc' });
  const azA = { x: 552, y: 444, w: 384, h: 706 };
  const azB = { x: 1048, y: 444, w: 384, h: 706 }; // a 112 lane between the zones: an arrow, its label and number run down it
  frame(azA.x, azA.y, azA.w, azA.h, { edge: C.teal, labelColor: C.tealText, label: '**可用区 A**', dash: true, weight: 1.5 });
  frame(azB.x, azB.y, azB.w, azB.h, { edge: C.teal, labelColor: C.tealText, label: '**可用区 B**', dash: true, weight: 1.5 });
  const rows = { pub: { y: 500, h: 156 }, app: { y: 680, h: 235 }, data: { y: 971, h: 155 } }; // the 56 between app and data holds two labels
  for (const az of [azA, azB]) {
    panel(az.x + 24, rows.pub.y, 336, rows.pub.h, { edge: C.pub, labelColor: C.pubText, iconId: 'aws-subnet-public', label: '**公有子网**' });
    panel(az.x + 24, rows.app.y, 336, rows.app.h, { edge: C.teal, labelColor: C.tealText, iconId: 'aws-subnet-private', label: '**应用子网**' });
    panel(az.x + 24, rows.data.y, 336, rows.data.h, { edge: C.teal, labelColor: C.tealText, iconId: 'aws-subnet-private', label: '**数据子网**' });
  }
  const col = (az, n) => az.x + 24 + (n === 1 ? 76 : 260); // two tile columns a subnet: captions keep 16 from its sides
  const asg = { x: 788, y: 736, w: 408, h: 155 };
  frame(asg.x, asg.y, asg.w, asg.h, { edge: C.asg, labelColor: C.asgText, label: '**Auto Scaling**', dash: true, weight: 1.5 });

  // Components: people outside, global services in the cloud's edge column, S3 in the region, the rest in subnets.
  const users = (() => {
    const g = newGroup();
    const id = add({ type: 'shape', kind: 'person', x: -224, y: 314, w: 48, h: 56, color: C.line, text: '', groups: [g] });
    text(-260, 378, '用户', { size: 14, wrap: 120, textAlign: 'center', color: C.ink, groups: [g] });
    return id;
  })();
  const r53 = tile(236, 214, 'aws-route53', 'Amazon Route 53');
  const edge = (() => { // two tiles under one caption: requests pass AWS WAF on their way into CloudFront
    const g = newGroup();
    const waf = icon('aws-waf', 184, 318, { groups: [g], alt: 'AWS WAF 图标' });
    const cf = icon('aws-cloudfront', 240, 318, { groups: [g], alt: 'Amazon CloudFront 图标' });
    const caption = text(168, 374, 'AWS WAF +\nAmazon CloudFront', { size: 14, wrap: 136, textAlign: 'center', color: C.ink, groups: [g] });
    return { waf, cf, caption };
  })();
  const s3 = tile(428, 792, 'aws-s3', 'Amazon S3');
  const alb = tile(1012, 318, 'aws-elb', 'Application Load Balancer');
  tile(col(azA, 1), 556, 'aws-nat-gateway', 'NAT 网关');
  tile(col(azB, 2), 556, 'aws-nat-gateway', 'NAT 网关');
  const ec2a = tile(col(azA, 2), 792, 'aws-ec2', 'EC2 实例');
  tile(col(azB, 1), 792, 'aws-ec2', 'EC2 实例');
  const cache = tile(col(azA, 1), 1027, 'aws-elasticache', 'ElastiCache');
  const rdsA = tile(col(azA, 2), 1027, 'aws-rds', 'RDS 主库');
  const rdsB = tile(col(azB, 1), 1027, 'aws-rds', 'RDS 备库');

  // Arrows, then each step's number just before its label: on a level line, on the line; on an upright one, at its left.
  arrow(users, r53.tile, { fromSide: 'top', toSide: 'left', label: 'DNS 查询', color: C.line });
  arrow(users, edge.waf, { fromSide: 'right', toSide: 'left', label: 'HTTPS', color: C.line });
  arrow(edge.caption, s3.tile, { fromSide: 'bottom', toSide: 'left', label: '静态文件', at: [236, 614], color: C.line });
  arrow(edge.cf, alb.tile, { fromSide: 'right', toSide: 'left', label: '动态请求', color: C.line });
  arrow(alb.caption, [1012, asg.y], { fromSide: 'bottom', label: 'HTTP', at: [1012, 574], color: C.line });
  arrow(ec2a.tile, cache.tile, { fromSide: 'left', toSide: 'right', label: '读缓存', at: [744, 934], color: C.line });
  arrow(ec2a.caption, rdsA.tile, { fromSide: 'bottom', toSide: 'top', label: 'SQL', at: [836, 947], color: C.line });
  arrow(rdsA.tile, rdsB.tile, { fromSide: 'right', toSide: 'left', label: '复制', dash: true, color: C.line });
  // Each label sits at the middle of its line (of the longest leg of an elbow): the number goes just before it. On an
  // upright stretch the label is a text on the line (`at`), at the same point.
  const step = (mx, my, label, n) => stepBefore(mx, my, label, n, { fill: C.line }); // the arrows' colour reads on both boards
  step(6, 238, 'DNS 查询', 1);
  step(4, 342, 'HTTPS', 2);
  step(236, 614, '静态文件', 3);
  step(638, 342, '动态请求', 4);
  step(1012, 574, 'HTTP', 5);
  step(744, 934, '读缓存', 6);
  step(836, 947, 'SQL', 7);

  // Outside every boundary: the legend and the steps.
  const end = legend(-340, 452, [
    { sample: lineSample({ color: C.line }), label: '同步请求' },
    { sample: lineSample({ color: C.line, dash: true }), label: '后台复制' },
    { sample: lineSample({ color: C.ink, head: 'none', weight: 2 }), label: 'AWS Cloud（账号）' },
    { sample: lineSample({ color: C.teal, dash: true, head: 'none', weight: 2 }), label: '区域 / 可用区' },
    { sample: lineSample({ color: C.vpc, head: 'none', weight: 2 }), label: 'VPC' },
    { sample: panelSample(C.pub), label: '公有子网' },
    { sample: panelSample(C.teal), label: '私有子网' },
    { sample: lineSample({ color: C.asg, dash: true, head: 'none', weight: 1.5 }), label: 'Auto Scaling 组' },
  ]);
  text(-340, end.bottom + 40, '**一个请求怎么走**\n**1** 浏览器向 Route 53 查询域名\n**2** 请求先经 AWS WAF 过滤，再到 CloudFront\n**3** 静态文件由 CloudFront 从 S3 取回\n**4** 动态请求转给负载均衡器\n**5** 负载均衡器分给两个可用区的 EC2\n**6** 先读 ElastiCache 缓存\n**7** 未命中再读写 RDS 主库\n\n主库把数据复制到可用区 B 的备库，出故障时自动切换。第 6、7 步只沿可用区 A 画出。', { size: 14, wrap: 360, color: '#334155' });
}

// ---------------------------------------------------------------------------------------------------------------
// p2 「事件驱动的订单系统」: clean style, event layout. Producers on top, the Kafka band across the middle with its
// topics, consumers below with their own stores. Calls are solid, events dashed.

startPage('p2', '事件驱动的订单系统');
{
  const K = {
    client: { fill: '#eff6ff', edge: '#3b82f6' },
    edge: { fill: '#f5f3ff', edge: '#8b5cf6' },
    compute: { fill: '#fff7ed', edge: '#f97316' },
    data: { fill: '#ecfdf5', edge: '#10b981' },
    messaging: { fill: '#fdf2f8', edge: '#ec4899', text: '#be185d' },
  };
  const LINE = '#475569';
  heading(0, 0, '事件驱动的订单系统', '下单是一次同步调用，之后的扣款、锁库存、发货和通知都由 Kafka 上的事件推动。', '示例：虚构的系统，用来演示「清爽」样式和「事件驱动」布局。');

  // Four columns 412 apart (cards 220 wide, 192 between: room for a number and a label on the line).
  const x = (i) => i * 412;
  const cx = (i) => x(i) + 110;
  const W = 220;
  const row1 = 200; // producers
  const bus = { x: -24, y: 376, w: 1504, h: 120 };
  const row2 = 600; // consumers
  const row3 = 768; // their stores

  const client = card(x(0), row1, { w: W, name: '客户端', detail: 'Web · iOS · Android', glyph: 'browser', ...K.client });
  const gateway = card(x(1), row1, { w: W, name: 'API 网关', detail: 'Kong', glyph: 'api-gateway', ...K.edge });
  const orders = card(x(2), row1, { w: W, name: '订单服务', detail: 'Go · gRPC', glyph: 'server', ...K.compute });
  const orderDb = card(x(3), row1, { w: W, name: '订单库', detail: 'PostgreSQL 16', glyph: 'database', ...K.data });

  // The bus: a section in the messaging colour, its topics as pills on it.
  panel(bus.x, bus.y, bus.w, bus.h, { edge: K.messaging.edge, labelColor: K.messaging.text, iconId: 'stream', label: '**Kafka** 事件总线' });
  const pill = (pcx, words) => add({ type: 'shape', kind: 'rounded', x: pcx - 100, y: bus.y + 56, w: 200, h: 40, color: K.messaging.fill, stroke: K.messaging.edge, solid: true, ink: K.messaging.text, size: 14, text: words });
  const paid = pill(306, 'payment.succeeded'); // over the gap right of the payment service, which publishes it
  const created = pill(cx(2), 'order.created');

  const pay = card(x(0), row2, { w: W, name: '支付服务', detail: 'Java', glyph: 'payment', ...K.compute });
  const stock = card(x(1), row2, { w: W, name: '库存服务', detail: 'Go', glyph: 'container', ...K.compute });
  const ship = card(x(2), row2, { w: W, name: '物流服务', detail: 'Python', glyph: 'workload', ...K.compute });
  const notify = card(x(3), row2, { w: W, name: '通知服务', detail: 'Node.js', glyph: 'notification', ...K.compute });
  const stores = [
    card(x(0), row3, { w: W, name: '支付库', detail: 'PostgreSQL', glyph: 'database', ...K.data }),
    card(x(1), row3, { w: W, name: '库存库', detail: 'MySQL 8', glyph: 'database', ...K.data }),
    card(x(2), row3, { w: W, name: '物流库', detail: 'MongoDB', glyph: 'nosql', ...K.data }),
    card(x(3), row3, { w: W, name: '通知记录', detail: 'Redis', glyph: 'key-value', ...K.data }),
  ];

  // Calls (solid) along the top row, numbered before their labels.
  const mid = row1 + 36;
  const hop = (from, to, i, label, n) => {
    arrow(from, to, { fromSide: 'right', toSide: 'left', label, color: LINE });
    stepBefore(x(i) + W + 96, mid, label, n);
  };
  hop(client, gateway, 0, 'HTTPS', 1);
  hop(gateway, orders, 1, 'gRPC', 2);
  hop(orders, orderDb, 2, 'SQL', 3);

  // Events (dashed): into the bus onto their topic's pill, out of it from the band's edge straight down, each labelled
  // with its topic.
  const busTop = bus.y;
  const busBottom = bus.y + bus.h;
  const into = (row1 + 72 + bus.y + 56) / 2;
  arrow(orders, created, { fromSide: 'bottom', toSide: 'top', label: 'order.created', at: [cx(2), into], dash: true, color: LINE });
  stepBefore(cx(2), into, 'order.created', 4);
  const down = (i, to, label, n) => {
    arrow([cx(i), busBottom], to, { toSide: 'top', label, at: [cx(i), (busBottom + row2) / 2], dash: true, color: LINE });
    if (n) stepBefore(cx(i), (busBottom + row2) / 2, label, n);
  };
  down(0, pay, 'order.created', '5a');
  down(1, stock, 'order.created', '5b');
  down(2, ship, 'payment.succeeded', 7);
  down(3, notify, '订单与支付事件', 8);
  // The payment service publishes its result: out of its right side and up into its topic, clear of the arrow above.
  const up = (bus.y + 96 + row2 + 36) / 2; // the middle of the upright leg, from the pay card's side to the pill
  arrow(pay, paid, { fromSide: 'right', toSide: 'bottom', label: 'payment.succeeded', at: [306, up], dash: true, color: LINE });
  stepBefore(306, up, 'payment.succeeded', 6);

  // Each consumer writes its own store.
  [pay, stock, ship, notify].forEach((svc, i) => arrow(svc, stores[i], { fromSide: 'bottom', toSide: 'top', label: ['SQL', 'SQL', '写运单', '写发送记录'][i], at: [cx(i), (row2 + 72 + row3) / 2], color: LINE }));

  // The notes band, 64 under the lowest cards (y0 904): the legend (its title at y0, its box 24 lower), then the step
  // list and the note, 48 apart, wrap 360.
  const y0 = row3 + 72 + 64;
  const end = legend(0, y0 + 24, [
    { sample: lineSample({ color: LINE }), label: '同步调用' },
    { sample: lineSample({ color: LINE, dash: true }), label: '异步事件' },
    { sample: boxSample({ kind: 'rounded', fill: K.client.fill, edge: K.client.edge, solid: true }), label: '客户端' },
    { sample: boxSample({ kind: 'rounded', fill: K.edge.fill, edge: K.edge.edge, solid: true }), label: '入口' },
    { sample: boxSample({ kind: 'rounded', fill: K.compute.fill, edge: K.compute.edge, solid: true }), label: '服务' },
    { sample: boxSample({ kind: 'rounded', fill: K.data.fill, edge: K.data.edge, solid: true }), label: '数据' },
    { sample: panelSample(K.messaging.edge), label: '消息' },
  ]);
  text(end.right + 48, y0, '**一笔订单怎么走**\n**1** 客户端提交订单\n**2** 网关转给订单服务\n**3** 订单服务写入订单库\n**4** 订单服务发布 order.created\n**5a** 支付服务收到后扣款\n**5b** 库存服务同时锁定库存\n**6** 支付成功，发布 payment.succeeded\n**7** 物流服务收到后创建运单\n**8** 通知服务订阅两类事件，给用户发消息', { size: 14, wrap: 360, color: '#334155' });
  text(end.right + 48 + 360 + 48, y0, '实线：调用方等待结果。\n虚线：发布后不等待，消费者各自处理，各自的库只有自己读写。', { size: 14, wrap: 360, color: '#64748b' });
}

// ---------------------------------------------------------------------------------------------------------------
// p3 「办公网络拓扑」: mono style, network layout. A tree from the Internet down to the floors, the DMZ and the server
// zone off to the right, the branch office by a VPN tunnel on the left. Links have no heads; trunks are thick.

startPage('p3', '办公网络拓扑');
{
  const INK = '#111827';
  const MUTED = '#4b5563';
  const ZONE = '#6b7280'; // a section in this grey is tinted about #F0F1F2: mono's paler fill
  const device = { fill: '#f3f4f6', edge: INK, ink: INK, muted: MUTED, kind: 'rect' }; // network gear: the darker grey
  const host = { fill: '#ffffff', edge: INK, ink: INK, muted: MUTED, kind: 'rect' }; // what plugs into it: white
  heading(0, 0, '办公网络拓扑', '一家 120 人公司的办公网：运营商光纤进来，经边界路由器、主备防火墙到核心交换机，再分到各楼层、服务器区和 DMZ。', '示例：虚构的网络，用来演示「黑白」样式和「网络拓扑」布局。');

  const W = 200;
  const link = (from, to, label, { fromSide, toSide, at, trunk = false, dash = false } = {}) =>
    arrow(from, to, { fromSide, toSide, label, at, head: 'none', dash, color: INK, weight: trunk ? 3 : 1.5 });

  // The trunk of the tree: one column centred on x 640; cards are 72 tall, rows 78 or more apart.
  const internet = card(540, 180, { w: W, name: '互联网', detail: 'ISP 光纤 1 Gbps', glyph: 'internet', ...host });
  const router = card(540, 330, { w: W, name: '边界路由器', detail: '公网 203.0.113.2', glyph: 'network-router', ...device });
  const branch = card(100, 330, { w: W, name: '分支机构', detail: '上海 · 10.1.0.0/16', glyph: 'network-vpn-gateway', ...host });
  const fwMain = card(540, 480, { w: W, name: '防火墙（主）', detail: '内网网关 10.0.0.1', glyph: 'firewall', ...device });
  const fwSpare = card(220, 480, { w: W, name: '防火墙（备）', detail: '主机故障时接管', glyph: 'firewall', ...device });
  const core = card(540, 660, { w: W, name: '核心交换机', detail: '三层 · VLAN 间路由', glyph: 'network-l3-switch', ...device });
  const sw1 = card(292, 850, { w: W, name: '1F 接入交换机', detail: '48 口 PoE', glyph: 'network-switch', ...device });
  const sw2 = card(788, 850, { w: W, name: '2F 接入交换机', detail: '24 口 PoE', glyph: 'network-switch', ...device });

  // Zones are tinted panels; a link into a zone ends on its edge, because it reaches everything in it.
  const zone = (x, y, w, h, label, iconId) => panel(x, y, w, h, { edge: ZONE, labelColor: INK, iconId, label });
  zone(884, 424, 504, 152, '**DMZ** 10.0.10.0/24', 'shield');
  card(908, 480, { w: W, name: '官网服务器', detail: '10.0.10.10', glyph: 'server', ...host });
  card(1164, 480, { w: W, name: '邮件网关', detail: '10.0.10.20', glyph: 'email', ...host });
  zone(884, 604, 504, 152, '**服务器区** VLAN 40 · 10.0.40.0/24', 'network-server-rack');
  card(908, 660, { w: W, name: '文件服务器', detail: 'NAS · 10.0.40.10', glyph: 'network-nas', ...host });
  card(1164, 660, { w: W, name: '域控 / DNS', detail: '10.0.40.20', glyph: 'server', ...host });
  zone(156, 1002, 472, 152, '**员工 VLAN 20** 10.0.20.0/24', 'network-workstation');
  card(180, 1058, { w: W, name: '工位电脑', detail: '48 台', glyph: 'network-workstation', ...host });
  card(404, 1058, { w: W, name: '员工 Wi-Fi', detail: 'AP × 4', glyph: 'network-wireless-ap', ...host });
  zone(652, 1002, 472, 152, '**访客 VLAN 30** 10.0.30.0/24', 'network-wireless-ap');
  card(676, 1058, { w: W, name: '访客 Wi-Fi', detail: 'AP × 2 · 只通互联网', glyph: 'network-wireless-ap', ...host });
  card(900, 1058, { w: W, name: '会议室投屏', detail: '3 台', glyph: 'network-iot', ...host });

  // Links, top to bottom. Each says what matters on it: the medium, the port, the speed or the VLAN.
  link(internet, router, '光纤 1 Gbps', { fromSide: 'bottom', toSide: 'top', at: [640, 291] });
  link(router, fwMain, '外网口 1G', { fromSide: 'bottom', toSide: 'top', at: [640, 441] });
  link(fwSpare, fwMain, '主备心跳', { fromSide: 'right', toSide: 'left', dash: true });
  link(fwMain, [884, 516], 'DMZ 口', { fromSide: 'right' });
  link(fwMain, core, 'Trunk 10G', { fromSide: 'bottom', toSide: 'top', at: [640, 606], trunk: true });
  link(core, [884, 696], 'VLAN 40', { fromSide: 'right', trunk: true });
  link(core, sw1, 'Trunk 1G', { fromSide: 'bottom', toSide: 'top', trunk: true });
  link(core, sw2, 'Trunk 1G', { fromSide: 'bottom', toSide: 'top', trunk: true });
  link(sw1, [392, 1002], 'VLAN 20', { fromSide: 'bottom', at: [392, 962] });
  link(sw2, [888, 1002], 'VLAN 30', { fromSide: 'bottom', at: [888, 962] });
  // The tunnel to the branch: dashed, with a lock on its label's tail side (placed like a step number: the line runs left).
  link(router, branch, 'IPsec VPN', { fromSide: 'left', toSide: 'right', dash: true });
  icon('lock', Math.round(420 + labelWidth('IPsec VPN') / 2 + 16), 356, { size: 20, color: INK, alt: '加密隧道' });

  legend(1164, 1002, [
    { sample: lineSample({ color: INK, head: 'none', weight: 1.5 }), label: '链路' },
    { sample: lineSample({ color: INK, head: 'none', weight: 3 }), label: '主干 Trunk' },
    { sample: lineSample({ color: INK, head: 'none', weight: 1.5, dash: true }), label: 'VPN / 心跳' },
    { sample: panelSample(ZONE), label: '区域 / VLAN' },
    { sample: boxSample({ fill: '#f3f4f6', edge: INK, solid: true }), label: '网络设备' },
  ]);
  text(0, 1186, '访客 VLAN 30 只能访问互联网：防火墙禁止它连到 10.0.0.0/8。服务器区和 DMZ 之间也只开放 25、443 两个端口。', { size: 14, wrap: 1100, color: MUTED });
}

// ---------------------------------------------------------------------------------------------------------------
// p4 「RAG 知识库问答」: dark style, pipeline layout in two rows. The offline row builds the index (dashed, lettered
// A–D); the online row answers a question (the accent, numbered 1–6) and reads the index the row above wrote.
// Dark style on a board: dark cards with bright edges on the board's own paper, not a dark backdrop (arrow labels
// keep the paper's halo, which would show as white rims on a dark panel).

startPage('p4', 'RAG 知识库问答');
{
  // Dark-style category fills: the style's translucent fill laid over its #0F172A under-layer, as one opaque colour.
  const D = {
    external: { fill: '#162033', edge: '#94a3b8' },
    compute: { fill: '#0b2d31', edge: '#34d399' },
    ai: { fill: '#311844', edge: '#e879f9' },
    data: { fill: '#271955', edge: '#a78bfa' },
  };
  const dark = (k) => ({ ...D[k], ink: '#e2e8f0', muted: '#94a3b8' });
  const LINE = '#64748b';
  const ACCENT = '#0e7490'; // the style's cyan, darkened until it reads on a light board too (the board lightens it on a dark one)
  heading(0, 0, 'RAG 知识库问答', '员工用自然语言提问，系统先从公司文档里找出最相关的几段，再交给大模型写出带出处的回答。', '示例：虚构的系统，用来演示「暗色」样式和「流水线」布局。');

  const cx = (i) => 100 + 376 * i; // five columns: cards 200 wide, 176 between
  const W = 200;
  const top = 216; // offline row
  const mid = 384; // what the offline row stores
  const low = 616; // online row: far enough down that the label between 问答服务 and 原文库 clears both frames' lines

  frame(-24, 160, 1376, 320, { edge: '#94a3b8', labelColor: '#64748b', label: '**离线建索引** · 每晚运行', dash: true, weight: 1 });
  frame(-24, 560, 1752, 208, { edge: '#94a3b8', labelColor: '#64748b', label: '**在线问答** · 每次提问', dash: true, weight: 1 });

  const docs = card(cx(0) - 100, top, { w: W, name: '知识库文档', detail: 'Confluence · PDF', glyph: 'document', ...dark('external') });
  const chunk = card(cx(1) - 100, top, { w: W, name: '解析与切块', detail: '每块约 500 字', glyph: 'pipeline', ...dark('compute') });
  const embed = card(cx(2) - 100, top, { w: W, name: '向量化模型', detail: 'bge-m3', glyph: 'embeddings', ...dark('ai') });
  const vectors = card(cx(3) - 100, top, { w: W, name: '向量库', detail: 'Milvus', glyph: 'vector-db', ...dark('data') });
  const sources = card(cx(1) - 100, mid, { w: W, name: '原文库', detail: 'S3 · 原文与出处', glyph: 'object-storage', ...dark('data') });

  const user = (() => {
    const g = newGroup();
    const id = add({ type: 'shape', kind: 'person', x: cx(0) - 24, y: low + 8, w: 48, h: 56, color: '#0c2234', stroke: '#22d3ee', solid: true, text: '', groups: [g] });
    const caption = text(cx(0) - 60, low + 72, '员工', { size: 14, wrap: 120, textAlign: 'center', color: '#334155', groups: [g] });
    return { id, caption };
  })();
  const api = card(cx(1) - 100, low, { w: W, name: '问答服务', detail: 'FastAPI', glyph: 'server', ...dark('compute') });
  const qembed = card(cx(2) - 100, low, { w: W, name: '查询向量化', detail: '同一个 bge-m3', glyph: 'embeddings', ...dark('ai') });
  const search = card(cx(3) - 100, low, { w: W, name: '检索与重排', detail: 'top 20 → top 5', glyph: 'search', ...dark('compute') });
  const llm = card(cx(4) - 100, low, { w: W, name: '大模型', detail: 'Claude API', glyph: 'llm', ...dark('ai') });

  // Offline: dashed, lettered, in the plain line colour.
  const rowMid = (y) => y + 36;
  const across = (from, to, i, label, n, { color, dash, y }) => {
    arrow(from, to, { fromSide: 'right', toSide: 'left', label, dash, color, ...(color === ACCENT ? { weight: 3 } : {}) });
    stepBefore(cx(i) + 100 + 88, rowMid(y), label, n, { fill: color });
  };
  across(docs, chunk, 0, '增量同步', 'A', { color: LINE, dash: true, y: top });
  across(chunk, embed, 1, '文本块', 'B', { color: LINE, dash: true, y: top });
  across(embed, vectors, 2, '向量', 'C', { color: LINE, dash: true, y: top });
  arrow(chunk, sources, { fromSide: 'bottom', toSide: 'top', label: '原文与出处', at: [cx(1), (top + 72 + mid) / 2], dash: true, color: LINE });
  stepBefore(cx(1), (top + 72 + mid) / 2, '原文与出处', 'D', { fill: LINE });

  // Online: the main path, in the accent and heavier.
  arrow(user.id, api, { fromSide: 'right', toSide: 'left', label: '提问', color: ACCENT, weight: 3 });
  stepBefore((cx(0) + 24 + cx(1) - 100) / 2, rowMid(low), '提问', 1, { fill: ACCENT });
  across(api, qembed, 1, '问题', 2, { color: ACCENT, y: low });
  across(qembed, search, 2, '查询向量', 3, { color: ACCENT, y: low });
  arrow(search, vectors, { fromSide: 'top', toSide: 'bottom', label: '相似度检索', at: [cx(3), (top + 72 + low) / 2], color: ACCENT, weight: 3 });
  stepBefore(cx(3), (top + 72 + low) / 2, '相似度检索', 4, { fill: ACCENT });
  across(search, llm, 3, '5 段原文', 5, { color: ACCENT, y: low });
  // The answer streams back under the row, dashed, to the person's caption from below. Its long leg runs left at y 730,
  // 23 under the caption, so its number goes after the label (the tail side), clear of the head.
  arrow(llm, user.caption, { fromSide: 'bottom', toSide: 'bottom', label: '流式回答与出处', dash: true, color: ACCENT, weight: 3 });
  stepBefore((cx(0) + cx(4)) / 2, 730, '流式回答与出处', 6, { fill: ACCENT, dir: -1 });
  // The service looks up where each passage came from (not a numbered step).
  arrow(api, sources, { fromSide: 'top', toSide: 'bottom', label: '查出处', at: [cx(1), (mid + 72 + low) / 2], color: LINE });

  legend(1428, 192, [
    { sample: lineSample({ color: LINE, dash: true }), label: '离线（建索引）' },
    { sample: lineSample({ color: ACCENT, weight: 3 }), label: '在线（回答）' },
    { sample: lineSample({ color: ACCENT, weight: 3, dash: true }), label: '流式返回' },
    { sample: boxSample({ kind: 'rounded', fill: D.external.fill, edge: D.external.edge, solid: true }), label: '数据源' },
    { sample: boxSample({ kind: 'rounded', fill: D.compute.fill, edge: D.compute.edge, solid: true }), label: '处理' },
    { sample: boxSample({ kind: 'rounded', fill: D.ai.fill, edge: D.ai.edge, solid: true }), label: '模型' },
    { sample: boxSample({ kind: 'rounded', fill: D.data.fill, edge: D.data.edge, solid: true }), label: '存储' },
  ]);
  text(0, 816, '**离线**\n**A** 每晚把新增和改过的文档拉过来\n**B** 解析成文字，按标题切成约 500 字一块\n**C** 每块算出向量，写进向量库\n**D** 原文和出处另存一份，回答时用来标注来源', { size: 14, wrap: 520, color: '#334155' });
  text(600, 816, '**在线**\n**1** 员工提问\n**2** 问答服务把问题交给向量化模型\n**3** 用问题的向量去检索\n**4** 向量库找出最像的 20 块，重排后留 5 块\n**5** 问题和这 5 块原文一起交给大模型\n**6** 回答边生成边返回，附上原文出处', { size: 14, wrap: 560, color: '#334155' });
}

// ---------------------------------------------------------------------------------------------------------------
// Pages 5 and 6: two boards an agent drew from the template's start prompts ("compare" in the sketch style and
// "redraw" from the picture of an old diagram), kept as they were drawn in whiteboard.pages/<name>.json. Their element
// ids and groups are renumbered after the generated pages'; an arrow's ends follow its cards.

for (const [file, pageId] of [['compare.json', 'p5'], ['redraw.json', 'p6']]) {
  const drawn = JSON.parse(readFileSync(join(repo, 'examples/architecture-diagram/whiteboard.pages', file), 'utf8'));
  startPage(pageId, drawn.name);
  const ids = new Map();
  const groups = new Map();
  for (const { id } of drawn.elements) ids.set(id, `e${elements.length + ids.size + 1}`);
  for (const { data } of drawn.elements) {
    const copy = { ...data };
    for (const end of ['from', 'to']) if (typeof copy[end] === 'string') copy[end] = ids.get(copy[end]);
    if (copy.groups) copy.groups = copy.groups.map((g) => { if (!groups.has(g)) groups.set(g, newGroup()); return groups.get(g); });
    add(copy);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Write the folder.

rmSync(join(out, 'db'), { recursive: true, force: true });
mkdirSync(join(out, 'db/board'), { recursive: true });
mkdirSync(join(out, 'db/elements'), { recursive: true });
const json = (value) => `${JSON.stringify(value)}\n`;
writeFileSync(join(out, 'db/board/meta.json'), json({ v: 1, title: '架构图示例', order: elements.map((e) => e.id) }));
writeFileSync(join(out, 'db/board/pages.json'), json({ pages }));
for (const { id, data } of elements) writeFileSync(join(out, `db/elements/${id}.json`), json(data));
console.log(`${elements.length} elements on ${Object.keys(pages).length} pages → ${out}`);
