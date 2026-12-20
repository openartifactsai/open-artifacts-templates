// The architecture-diagram template's element library: every icon, once. `elements.gen.mjs` (next to this file) turns
// it into the catalog the agent reads, the whiteboard's ready-made images, the design canvas's Elements artboard and
// the page starter's sprite.
//
// Every drawing here is original, made for this template: simple line glyphs on a 24 × 24 grid. The outer <svg> gives
// fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"; a glyph uses
// only path, rect, circle, ellipse, line, polyline and polygon, with small solid accents as fill="currentColor"
// stroke="none". Provider services (AWS, Google Cloud, Azure, Kubernetes) are not the vendors' icons: each is one of
// the glyphs below drawn white on a tile in the provider's family colour. Boundary badges (`badge: true`) are the
// small square marks at a boundary's top-left corner (AWS Cloud, VPC, subnet, project, VNet, cluster): a sharper
// square in the boundary's edge colour, never a component, so they all carry category `edge` only to have one.
// Product names are trademarks of their owners and only say which service a tile stands for.

/** Groups, in catalog order. `tile` is the badge every icon of the group is drawn on (none: a plain glyph). */
export const GROUPS = [
  { id: 'generic', name: 'Generic', zh: '通用', about: 'Line glyphs for component cards in any style.' },
  { id: 'network', name: 'Network', zh: '网络拓扑', about: 'Devices for network topology diagrams.' },
  { id: 'aws', name: 'AWS', zh: 'AWS', about: 'Rounded-square tiles in AWS family colours.', tile: { shape: 'square', radius: 8 } },
  { id: 'gcp', name: 'Google Cloud', zh: 'Google Cloud', about: 'Hexagon tiles in Google blue, green, yellow and red by service family.', tile: { shape: 'hexagon' } },
  { id: 'azure', name: 'Microsoft Azure', zh: 'Azure', about: 'Rounded-square tiles in Azure blue.', tile: { shape: 'square', radius: 12 } },
  { id: 'k8s', name: 'Kubernetes', zh: 'Kubernetes', about: 'Heptagon tiles in Kubernetes blue.', tile: { shape: 'heptagon' } },
];

/** Semantic categories: what a component is, which sets its colour in every style (clean colours below). */
export const CATEGORIES = {
  client: { name: 'Client', what: 'people and their devices', fill: '#EFF6FF', stroke: '#3B82F6' },
  edge: { name: 'Edge', what: 'gateways, load balancers, CDN, DNS, firewalls, network gear', fill: '#F5F3FF', stroke: '#8B5CF6' },
  compute: { name: 'Compute', what: 'services, functions, containers, jobs', fill: '#FFF7ED', stroke: '#F97316' },
  data: { name: 'Data', what: 'databases, caches, storage, analytics', fill: '#ECFDF5', stroke: '#10B981' },
  messaging: { name: 'Messaging', what: 'queues, streams, buses, notifications', fill: '#FDF2F8', stroke: '#EC4899' },
  ai: { name: 'AI', what: 'models, agents, vectors, GPUs', fill: '#F0FDFA', stroke: '#14B8A6' },
  security: { name: 'Security', what: 'identity, keys, secrets, protection', fill: '#FEF2F2', stroke: '#EF4444' },
  observability: { name: 'Observability', what: 'logs, metrics, traces, alerts', fill: '#FEFCE8', stroke: '#CA8A04' },
  external: { name: 'External', what: 'the internet, third parties, outside systems', fill: '#F1F5F9', stroke: '#64748B' },
};

// Tile colours by provider family.
const AWS = {
  compute: '#ED7100', // compute and containers
  media: '#ED7100', // media services
  storage: '#7AA116',
  database: '#C925D1',
  networking: '#8C4FFF', // networking and content delivery
  analytics: '#8C4FFF',
  security: '#DD344C',
  integration: '#E7157B', // application integration
  management: '#E7157B', // management and governance
  ai: '#01A88D',
};
const GCP = { compute: '#4285F4', data: '#34A853', analytics: '#FBBC04', networking: '#EA4335' };
const AZURE = '#0078D4';
const K8S = '#326CE5';
/** Glyph colour on a tile: white, or near-black on Google yellow, where white would not read. */
const DARK_INK = '#202124';

// ---------------------------------------------------------------------------------------------------------------
// Small geometry helpers for the few glyphs that are easier to compute than to write out.

const n = (v) => String(Math.round(v * 100) / 100);
const pt = ([x, y]) => `${n(x)} ${n(y)}`;
const dot = (cx, cy, r = 0.95) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="currentColor" stroke="none"/>`;

/** A gear: `teeth` trapezoid teeth between radius `inner` and `outer`, with a hole of radius `hole`. */
function gear(cx, cy, { teeth = 8, inner = 6.6, outer = 9.25, base = 0.3, top = 0.17, hole = 2.75 } = {}) {
  const points = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = -Math.PI / 2 + i * step;
    for (const [r, da] of [[inner, -base], [outer, -top], [outer, top], [inner, base]]) {
      points.push([cx + r * Math.cos(a + da * step * 1.5), cy + r * Math.sin(a + da * step * 1.5)]);
    }
  }
  return `<path d="M${points.map(pt).join('L')}Z"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(hole)}"/>`;
}

/** Circles (nodes) joined by straight lines that stop at their edges. */
function graph(nodes, edges, r) {
  const lines = edges.map(([a, b]) => {
    const [x1, y1] = nodes[a];
    const [x2, y2] = nodes[b];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;
    return `M${pt([x1 + ux * r, y1 + uy * r])}L${pt([x2 - ux * r, y2 - uy * r])}`;
  });
  return `${nodes.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`).join('')}<path d="${lines.join('')}"/>`;
}

/** An isometric cube of "radius" `s` around (cx, cy): its outline and the three edges that meet at the front corner. */
function cube(cx, cy, s) {
  const w = s * 0.866;
  const [t, ur, lr, b, ll, ul, c] = [[cx, cy - s], [cx + w, cy - s / 2], [cx + w, cy + s / 2], [cx, cy + s], [cx - w, cy + s / 2], [cx - w, cy - s / 2], [cx, cy]];
  return `<path d="M${pt(t)}L${pt(ur)}L${pt(lr)}L${pt(b)}L${pt(ll)}L${pt(ul)}ZM${pt(ul)}L${pt(c)}L${pt(ur)}M${pt(c)}L${pt(b)}"/>`;
}

/** A five-pointed star around (cx, cy): points at radius `outer`, notches at `inner`, the first point straight up. */
function star(cx, cy, outer, inner) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? inner : outer;
    points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return `<path d="M${points.map(pt).join('L')}Z"/>`;
}

/** A cloud outline, its flat bottom at y = 20.5 + dy, x 2.5–22.3. */
const cloudPath = (dy = 0) => `<path d="M7 ${n(20.5 + dy)}a4.25 4.25 0 0 1-.45-8.48 5.75 5.75 0 0 1 11.15-1.45A4.75 4.75 0 0 1 17 ${n(20.5 + dy)}z"/>`;

/** A regular polygon's outline: `sides` corners at radius `r` around (cx, cy), the first straight up. */
function ring(cx, cy, r, sides) {
  const points = [];
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
    points.push(pt([cx + r * Math.cos(a), cy + r * Math.sin(a)]));
  }
  return `<path d="M${points.join('L')}Z"/>`;
}

// The cylinder most data glyphs start from: top ellipse and body, x 4.5–19.5, y 2.5–21.5.
const cylinder = '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-13"/>';

// ---------------------------------------------------------------------------------------------------------------
// Generic glyphs (no prefix).

const generic = [
  // Client
  { id: 'user', name: 'User', category: 'client', keywords: ['person', 'customer', 'actor', '用户'],
    glyph: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-3.9 3.7-6.5 7.5-6.5s6.9 2.6 7.5 6.5"/>' },
  { id: 'users', name: 'Users', category: 'client', keywords: ['people', 'team', 'customers', '用户群'],
    glyph: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.5-3.4 3.2-5.75 6.5-5.75s6 2.35 6.5 5.75"/><path d="M15.25 5.1a3.5 3.5 0 0 1 0 6.8"/><path d="M17.5 14.6c2.2.8 3.6 2.8 4 5.4"/>' },
  { id: 'browser', name: 'Web browser', category: 'client', keywords: ['web app', 'SPA', 'frontend', '浏览器', '网页'],
    glyph: `<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M2.5 9h19"/>${dot(5.75, 6.5, 0.9)}${dot(8.5, 6.5, 0.9)}<path d="M6.5 13h7M6.5 16.25h11"/>` },
  { id: 'mobile', name: 'Mobile app', category: 'client', keywords: ['phone', 'iOS', 'Android', '手机', '移动端'],
    glyph: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>' },
  { id: 'desktop', name: 'Desktop app', category: 'client', keywords: ['PC', 'monitor', 'computer', '桌面端', '电脑'],
    glyph: '<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M12 16.5v4M8 20.5h8"/>' },
  { id: 'video-player', name: 'Video player', category: 'client', keywords: ['play', 'playback', 'streaming', 'VOD', 'HLS', 'DASH', '播放器', '播放', '视频播放'],
    glyph: `<rect x="2.5" y="3.5" width="19" height="13.5" rx="2"/><path d="M10.25 7v6.5l5.25-3.25z" fill="currentColor" stroke-width="1"/><path d="M2.5 20.5h19"/>${dot(9, 20.5, 1.6)}` },
  { id: 'window', name: 'Embedded window', category: 'client', keywords: ['iframe', 'embed', 'frame', 'browser window', 'widget', 'panel', '窗口', '内嵌页面', '嵌入'],
    glyph: '<rect x="2.5" y="3.5" width="19" height="17" rx="2"/><path d="M2.5 8h19"/><path d="M5 5.75h2.5"/><rect x="6" y="11" width="12" height="6.5" rx="1"/>' },

  // Compute
  { id: 'server', name: 'Server', category: 'compute', keywords: ['service', 'host', 'backend', 'app server', '服务器', '服务'],
    glyph: `<rect x="3" y="3.5" width="18" height="7" rx="1.75"/><rect x="3" y="13.5" width="18" height="7" rx="1.75"/>${dot(6.75, 7)}${dot(6.75, 17)}<path d="M11 7h6.5M11 17h6.5"/>` },
  { id: 'vm', name: 'Virtual machine', category: 'compute', keywords: ['VM', 'instance', 'EC2', '虚拟机', '云主机'],
    glyph: `<path d="M2.5 7V4.5c0-1.1.9-2 2-2H7M17 2.5h2.5c1.1 0 2 .9 2 2V7M21.5 17v2.5c0 1.1-.9 2-2 2H17M7 21.5H4.5c-1.1 0-2-.9-2-2V17"/><rect x="6.5" y="6.5" width="11" height="4.5" rx="1"/><rect x="6.5" y="13" width="11" height="4.5" rx="1"/>${dot(8.75, 8.75, 0.7)}${dot(8.75, 15.25, 0.7)}` },
  { id: 'container', name: 'Container', category: 'compute', keywords: ['Docker', 'image', 'task', '容器'],
    glyph: '<path d="M2.5 8.5h14v10h-14zM2.5 8.5 6.5 5h14l-4 3.5M20.5 5v10l-4 3.5"/><path d="M6 11v5M9.5 11v5M13 11v5"/>' },
  { id: 'function', name: 'Function', category: 'compute', keywords: ['serverless', 'lambda', 'FaaS', '函数', '无服务器'],
    glyph: '<path d="M7 4.5c-1.4 0-2 .7-2 2v3c0 1-.5 1.8-1.5 2.5 1 .7 1.5 1.5 1.5 2.5v3c0 1.3.6 2 2 2"/><path d="M17 4.5c1.4 0 2 .7 2 2v3c0 1 .5 1.8 1.5 2.5-1 .7-1.5 1.5-1.5 2.5v3c0 1.3-.6 2-2 2"/><path d="M14.4 7.3c-1.1-.5-2.3 0-2.55 1.15L10.3 15.6c-.25 1.15-1.45 1.65-2.55 1.15"/><path d="M9.4 10.75h4.6"/>' },
  { id: 'worker', name: 'Worker', category: 'compute', keywords: ['background job', 'consumer', 'daemon', '后台任务', '工作进程'],
    glyph: gear(12, 12) },
  { id: 'cron', name: 'Cron job', category: 'compute', keywords: ['scheduled job', 'timer', 'recurring', '定时任务'],
    glyph: '<path d="M20.5 12a8.5 8.5 0 1 1-2.49-6.01"/><path d="M18 2.5V6h-3.5"/><path d="M12 7.5V12l3 2"/>' },
  { id: 'batch', name: 'Batch job', category: 'compute', keywords: ['batch', 'jobs', 'bulk', '批处理'],
    glyph: '<rect x="3" y="9" width="12" height="12" rx="1.75"/><path d="M7 9V6.75c0-.69.56-1.25 1.25-1.25h9.25c.69 0 1.25.56 1.25 1.25V16c0 .69-.56 1.25-1.25 1.25H15"/><path d="M11 5.5V3.75c0-.69.56-1.25 1.25-1.25h7.5c.69 0 1.25.56 1.25 1.25v8.5c0 .69-.56 1.25-1.25 1.25h-1"/>' },
  { id: 'film', name: 'Video processing', category: 'compute', keywords: ['transcode', 'encode', 'film', 'frames', 'media pipeline', 'clapper', '转码', '视频处理', '剪辑'],
    glyph: `<rect x="2.5" y="4" width="19" height="16" rx="1.75"/><path d="M2.5 8h19M2.5 16h19M8.83 8v8M15.17 8v8"/>${[5, 8.5, 12, 15.5, 19].flatMap((x) => [6, 18].map((y) => `<rect x="${n(x - 0.7)}" y="${n(y - 0.7)}" width="1.4" height="1.4" rx=".3" fill="currentColor" stroke="none"/>`)).join('')}` },
  { id: 'workload', name: 'Workload', category: 'compute', keywords: ['pod', 'task', 'unit', 'package', '工作负载'],
    glyph: cube(12, 12, 9.25) },
  { id: 'rollout', name: 'Rolling deployment', category: 'compute', keywords: ['deployment', 'release', 'rollout', 'replicas', '部署', '滚动发布'],
    glyph: `${cube(12, 12, 4.75)}<path d="M3.99 7.38a9.25 9.25 0 0 1 16.02 0M20.01 16.62a9.25 9.25 0 0 1-16.02 0"/><path d="M17.1 6.6 20 7.4l.8-2.9M6.9 17.4 4 16.6l-.8 2.9"/>` },
  { id: 'stateful', name: 'Stateful workload', category: 'data', keywords: ['StatefulSet', 'stateful service', 'replica set', '有状态服务'],
    glyph: `${cube(7.5, 12, 5.4)}<ellipse cx="17.25" cy="7.5" rx="3.75" ry="1.6"/><path d="M13.5 7.5v9c0 .88 1.68 1.6 3.75 1.6s3.75-.72 3.75-1.6v-9M13.5 12c0 .88 1.68 1.6 3.75 1.6s3.75-.72 3.75-1.6"/>` },
  { id: 'cluster', name: 'Container cluster', category: 'compute', keywords: ['Kubernetes', 'orchestration', 'node pool', '集群'],
    glyph: `${cube(12, 6.9, 4.4)}${cube(7.2, 16.2, 4.4)}${cube(16.8, 16.2, 4.4)}` },
  { id: 'autoscale', name: 'Autoscaling', category: 'compute', keywords: ['scale out', 'HPA', 'auto scaling group', '弹性伸缩', '扩缩容'],
    glyph: '<rect x="8.75" y="8.75" width="6.5" height="6.5" rx="1.25"/><path d="M7 12H2.5M4.75 9.75 2.5 12l2.25 2.25M17 12h4.5M19.25 9.75 21.5 12l-2.25 2.25"/>' },
  { id: 'workflow', name: 'Workflow', category: 'compute', keywords: ['state machine', 'orchestration', 'saga', 'DAG', '工作流', '编排'],
    glyph: '<rect x="8.5" y="2.5" width="7" height="5" rx="1.25"/><rect x="2.5" y="16.5" width="7" height="5" rx="1.25"/><rect x="14.5" y="16.5" width="7" height="5" rx="1.25"/><path d="M12 7.5V12M6 16.5v-3c0-.83.67-1.5 1.5-1.5h9c.83 0 1.5.67 1.5 1.5v3"/>' },
  { id: 'scheduler', name: 'Scheduler', category: 'compute', keywords: ['calendar', 'planner', 'timetable', '调度', '日程'],
    glyph: `<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>${dot(8, 13.25)}${dot(12, 13.25)}${dot(16, 13.25)}${dot(8, 17)}${dot(12, 17)}` },
  { id: 'ci-cd', name: 'CI/CD pipeline', category: 'compute', keywords: ['build', 'deploy', 'DevOps', 'GitHub Actions', '持续集成', '持续交付'],
    glyph: '<path d="M12 12c-1.9-2.6-3.6-4-5.4-4a4 4 0 1 0 0 8c1.8 0 3.5-1.4 5.4-4s3.6-4 5.4-4a4 4 0 1 1 0 8c-1.8 0-3.5-1.4-5.4-4z"/>' },
  { id: 'iac', name: 'Infrastructure as code', category: 'compute', keywords: ['Terraform', 'CloudFormation', 'Pulumi', 'IaC', '基础设施即代码'],
    glyph: '<path d="M14 2.5H6.5c-.83 0-1.5.67-1.5 1.5v16c0 .83.67 1.5 1.5 1.5h11c.83 0 1.5-.67 1.5-1.5V7.5z"/><path d="M14 2.5v5h5"/><path d="M10 11.5 7.75 14 10 16.5M14 11.5l2.25 2.5L14 16.5"/>' },
  { id: 'feature-flag', name: 'Feature flag', category: 'compute', keywords: ['toggle', 'experiment', 'A/B test', '功能开关', '灰度'],
    glyph: '<path d="M5 21.5V3"/><path d="M5 4h13l-3 4 3 4H5"/>' },
  { id: 'plugin', name: 'Plugin', category: 'compute', keywords: ['extension', 'add-on', 'module', 'integration', 'marketplace', '插件', '扩展', '扩展程序'],
    glyph: '<path d="M3.5 7.5H8.5a2.25 2.25 0 1 1 3 0h5v4a2.25 2.25 0 1 1 0 3v6h-13z"/>' },
  { id: 'group', name: 'Logical group', category: 'compute', keywords: ['namespace', 'boundary', 'tenant', 'module', '命名空间', '分组'],
    glyph: '<rect x="2.75" y="2.75" width="18.5" height="18.5" rx="3" stroke-dasharray="2.25 3.25"/><rect x="7" y="7" width="4" height="4" rx=".75"/><rect x="13" y="7" width="4" height="4" rx=".75"/><rect x="7" y="13" width="4" height="4" rx=".75"/><rect x="13" y="13" width="4" height="4" rx=".75"/>' },

  // Edge
  { id: 'load-balancer', name: 'Load balancer', category: 'edge', keywords: ['LB', 'ALB', 'NLB', 'traffic distribution', '负载均衡'],
    glyph: '<rect x="2.5" y="9" width="6" height="6" rx="1.25"/><path d="M8.5 12H21M12.5 12V7.5c0-.83.67-1.5 1.5-1.5h7M12.5 12v4.5c0 .83.67 1.5 1.5 1.5h7"/><path d="M18.75 3.75 21 6l-2.25 2.25M18.75 9.75 21 12l-2.25 2.25M18.75 15.75 21 18l-2.25 2.25"/>' },
  { id: 'api-gateway', name: 'API gateway', category: 'edge', keywords: ['gateway', 'API', 'BFF', 'ingress', '网关'],
    glyph: '<path d="M4 20.5V5c0-.83.67-1.5 1.5-1.5h13c.83 0 1.5.67 1.5 1.5v15.5"/><path d="M10.25 9 7.25 12.5l3 3.5M13.75 9l3 3.5-3 3.5"/>' },
  { id: 'ingress', name: 'Ingress', category: 'edge', keywords: ['entry point', 'inbound traffic', 'route in', '入口', '流量入口'],
    glyph: '<path d="M13 3.5h6c.83 0 1.5.67 1.5 1.5v14c0 .83-.67 1.5-1.5 1.5h-6"/><path d="M3 12h12M11.5 8.5 15 12l-3.5 3.5"/>' },
  { id: 'cdn', name: 'CDN', category: 'edge', keywords: ['content delivery', 'edge cache', 'PoP', '内容分发'],
    glyph: '<path d="M12.39 18.88A8 8 0 1 1 18.88 12.39"/><ellipse cx="11" cy="11" rx="3.25" ry="8"/><path d="M3 11h16"/><path d="M19.5 13 15.25 18.25h3.5L17.5 22l4.25-5.25h-3.5z" fill="currentColor" stroke-width="1"/>' },
  { id: 'dns', name: 'DNS', category: 'edge', keywords: ['domain', 'name resolution', 'Route 53', '域名解析'],
    glyph: '<path d="M12 2.5v19M9 21.5h6"/><path d="M12 5h6.25l2.25 2.25-2.25 2.25H12"/><path d="M12 11.5H5.75L3.5 13.75 5.75 16H12"/>' },
  { id: 'firewall', name: 'Firewall', category: 'edge', keywords: ['network firewall', 'security group', 'ACL', '防火墙'],
    glyph: '<rect x="2.5" y="4" width="19" height="16" rx="1.5"/><path d="M2.5 9.33h19M2.5 14.67h19M9 4v5.33M15 4v5.33M6 9.33v5.34M12 9.33v5.34M18 9.33v5.34M9 14.67V20M15 14.67V20"/>' },
  { id: 'private-network', name: 'Private network', category: 'edge', keywords: ['VPC', 'VNet', 'private cloud', 'isolated network', '私有网络'],
    glyph: `${cloudPath(-0.75)}<rect x="8" y="12.25" width="8" height="6" rx="1.25" fill="currentColor" stroke="none"/><path d="M10 12.25v-1.25a2 2 0 0 1 4 0v1.25"/>` },
  { id: 'proxy', name: 'Proxy', category: 'edge', keywords: ['reverse proxy', 'Nginx', 'Envoy', 'sidecar', '代理', '反向代理'],
    glyph: '<rect x="8" y="6.5" width="8" height="11" rx="2"/><path d="M2.5 12H8M16 12h5.5M18.75 9.25 21.5 12l-2.75 2.75"/><path d="M5.25 9.25 8 12l-2.75 2.75"/>' },
  { id: 'service-discovery', name: 'Service discovery', category: 'edge', keywords: ['service registry', 'Consul', 'Eureka', 'etcd', 'Nacos', '服务注册', '服务发现'],
    glyph: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M9.6 10.2 6.6 7.5M14.4 10.2l3-2.7M9.6 13.8l-3 2.7M14.4 13.8l3 2.7"/>' },
  { id: 'rate-limiter', name: 'Rate limiter', category: 'edge', keywords: ['throttle', 'quota', 'token bucket', 'leaky bucket', '限流', '流控'],
    glyph: '<path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0"/><path d="M12 15.5l4.2-4.8"/><circle cx="12" cy="16" r="1.75"/><path d="M6.5 14h1.5M16 14h1.5M12 7v1.5"/>' },

  // Security
  { id: 'waf', name: 'Web application firewall', category: 'security', keywords: ['WAF', 'bot protection', 'OWASP', 'Web 防火墙'],
    glyph: '<path d="M12 2.5 19.5 5.25v6c0 4.6-3.1 8.4-7.5 10.25C7.6 19.65 4.5 15.85 4.5 11.25v-6z"/><path d="M4.5 9.5h15M5.1 14h13.8M12 5.25V9.5M8.5 9.5V14M15.5 9.5V14M12 14v4.5"/>' },
  { id: 'vpn', name: 'VPN', category: 'security', keywords: ['tunnel', 'private link', 'site-to-site', '专线', '隧道'],
    glyph: '<path d="M2.5 21V12a9.5 9.5 0 0 1 19 0v9"/><rect x="8" y="12.5" width="8" height="6.5" rx="1.25"/><path d="M9.75 12.5v-1.75a2.25 2.25 0 0 1 4.5 0v1.75"/>' },
  { id: 'identity', name: 'Identity provider', category: 'security', keywords: ['IdP', 'SSO', 'OAuth', 'OIDC', 'auth', '身份认证', '登录'],
    glyph: '<rect x="2.5" y="5" width="19" height="14.5" rx="2"/><rect x="5.5" y="9" width="5" height="6.5" rx="1"/><path d="M13.5 10h5M13.5 13h5M13.5 16h3"/><path d="M9.5 5V3.5h5V5"/>' },
  { id: 'key', name: 'Key', category: 'security', keywords: ['secret', 'KMS', 'API key', 'encryption key', '密钥'],
    glyph: '<circle cx="7.5" cy="16.5" r="4"/><path d="M10.33 13.67 20.5 3.5M17 7l2.5 2.5M14.5 9.5l2 2"/>' },
  { id: 'certificate', name: 'Certificate', category: 'security', keywords: ['TLS', 'SSL', 'PKI', 'mTLS', '证书'],
    glyph: '<path d="M13 16.5H4.25c-.97 0-1.75-.78-1.75-1.75v-9.5c0-.97.78-1.75 1.75-1.75h15.5c.97 0 1.75.78 1.75 1.75v9.5c0 .97-.78 1.75-1.75 1.75H19"/><path d="M6.5 7.5h11M6.5 10.5h5"/><circle cx="16" cy="13" r="2.75"/><path d="M14.5 15.3 13.75 20.5l2.25-1.25 2.25 1.25-.75-5.2"/>' },
  { id: 'shield', name: 'Shield', category: 'security', keywords: ['protection', 'DDoS', 'compliance', 'policy', '防护', '安全'],
    glyph: '<path d="M12 2.5 19.5 5.25v6c0 4.6-3.1 8.4-7.5 10.25C7.6 19.65 4.5 15.85 4.5 11.25v-6z"/><path d="M8.75 12 11 14.25l4.25-4.5"/>' },
  { id: 'lock', name: 'Lock', category: 'security', keywords: ['encryption', 'private', 'access control', 'auth', '加密', '权限'],
    glyph: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.75"/>' },

  // Data
  { id: 'database', name: 'Database', category: 'data', keywords: ['SQL', 'RDBMS', 'Postgres', 'MySQL', '数据库'],
    glyph: `${cylinder}<path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3"/>` },
  { id: 'nosql', name: 'Document database', category: 'data', keywords: ['NoSQL', 'MongoDB', 'document store', 'JSON', '文档数据库'],
    glyph: `${cylinder}<path d="M10 10.75c-.9 0-1.35.45-1.35 1.25v.75c0 .7-.35 1.15-1.15 1.25.8.1 1.15.55 1.15 1.25v.75c0 .8.45 1.25 1.35 1.25M14 10.75c.9 0 1.35.45 1.35 1.25v.75c0 .7.35 1.15 1.15 1.25-.8.1-1.15.55-1.15 1.25v.75c0 .8-.45 1.25-1.35 1.25"/>` },
  { id: 'key-value', name: 'Key-value store', category: 'data', keywords: ['KV', 'DynamoDB', 'wide column', '键值存储'],
    glyph: `<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9.5h18M3 14.5h18M9.5 4.5v15"/>${dot(6.25, 7, 1)}${dot(6.25, 12, 1)}${dot(6.25, 17, 1)}<path d="M12.5 7h5M12.5 12h3.5M12.5 17h5"/>` },
  { id: 'cache', name: 'Cache', category: 'data', keywords: ['Redis', 'Memcached', 'in-memory', '缓存'],
    glyph: '<rect x="2.5" y="5.5" width="19" height="11" rx="1.5"/><path d="M6 16.5v3M10 16.5v3M14 16.5v3M18 16.5v3"/><path d="M13.25 7.75 9.75 11.5h4.5L10.75 14.5"/>' },
  { id: 'object-storage', name: 'Object storage', category: 'data', keywords: ['bucket', 'blob', 'S3', '对象存储'],
    glyph: '<ellipse cx="12" cy="6" rx="8.5" ry="3"/><path d="M3.5 6 5.6 18.6c.25 1.6 3 2.9 6.4 2.9s6.15-1.3 6.4-2.9L20.5 6"/><path d="M4.55 12.3c1.4 1 4.2 1.7 7.45 1.7s6.05-.7 7.45-1.7"/>' },
  { id: 'file-storage', name: 'File storage', category: 'data', keywords: ['NFS', 'shared files', 'file system', '文件存储'],
    glyph: '<path d="M4 4.5h5.5l2 2.5H20c.83 0 1.5.67 1.5 1.5V18c0 .83-.67 1.5-1.5 1.5H4c-.83 0-1.5-.67-1.5-1.5V6c0-.83.67-1.5 1.5-1.5z"/><path d="M2.5 10.5h19"/>' },
  { id: 'volume', name: 'Block volume', category: 'data', keywords: ['disk', 'EBS', 'persistent volume', 'PVC', '磁盘', '存储卷'],
    glyph: `<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="12" cy="11" r="4.75"/>${dot(12, 11, 1.1)}${dot(7, 17.5, 0.9)}<path d="M14 17.5h4"/>` },
  { id: 'warehouse', name: 'Data warehouse', category: 'data', keywords: ['OLAP', 'BigQuery', 'Snowflake', 'Redshift', '数据仓库'],
    glyph: '<path d="M2.5 20.5V8.75L12 3.5l9.5 5.25V20.5M2.5 20.5h19"/><path d="M6.5 20.5V12h11v8.5M6.5 16.25h11"/>' },
  { id: 'data-lake', name: 'Data lake', category: 'data', keywords: ['lakehouse', 'raw data', 'Parquet', '数据湖'],
    glyph: `${cylinder}<path d="M7 12c1 0 1.5-.9 2.5-.9s1.5.9 2.5.9 1.5-.9 2.5-.9 1.5.9 2.5.9M7 16c1 0 1.5-.9 2.5-.9s1.5.9 2.5.9 1.5-.9 2.5-.9 1.5.9 2.5.9"/>` },
  { id: 'db-cluster', name: 'Database cluster', category: 'data', keywords: ['replicas', 'primary and replica', 'distributed SQL', 'Aurora', '数据库集群', '主从'],
    glyph: '<ellipse cx="7.25" cy="6" rx="4.75" ry="2"/><path d="M2.5 6v12c0 1.1 2.13 2 4.75 2S12 19.1 12 18V6"/><path d="M2.5 12c0 1.1 2.13 2 4.75 2S12 13.1 12 12"/><ellipse cx="16.75" cy="6" rx="4.75" ry="2"/><path d="M12 6v12c0 1.1 2.13 2 4.75 2s4.75-.9 4.75-2V6"/><path d="M12 12c0 1.1 2.13 2 4.75 2s4.75-.9 4.75-2"/>' },
  { id: 'search', name: 'Search index', category: 'data', keywords: ['search', 'Elasticsearch', 'OpenSearch', 'full-text', '搜索'],
    glyph: '<circle cx="10.5" cy="10.5" r="6.75"/><path d="M15.4 15.4 20.5 20.5"/>' },
  { id: 'query', name: 'Query engine', category: 'data', keywords: ['SQL', 'Athena', 'Presto', 'Trino', 'ad hoc query', '查询'],
    glyph: '<path d="M11 19.5H4.5c-.83 0-1.5-.67-1.5-1.5V5c0-.83.67-1.5 1.5-1.5h13c.83 0 1.5.67 1.5 1.5v5"/><path d="M3 8.5h16M9 8.5v11"/><circle cx="16.25" cy="16" r="3.25"/><path d="M18.6 18.35 21 20.75"/>' },
  { id: 'graph-db', name: 'Graph database', category: 'data', keywords: ['Neo4j', 'knowledge graph', 'relationships', '图数据库'],
    glyph: graph([[6, 5.5], [18.5, 7.5], [6.5, 18.5], [17.5, 18]], [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]], 2.4) },
  { id: 'time-series', name: 'Time-series database', category: 'data', keywords: ['TSDB', 'InfluxDB', 'Prometheus', '时序数据库'],
    glyph: `<path d="M3.5 3.5v17h17"/><path d="M7 15.5l3.5-4.5 3.5 2.5 5.5-7"/>${dot(7, 15.5, 1.1)}${dot(10.5, 11, 1.1)}${dot(14, 13.5, 1.1)}${dot(19.5, 6.5, 1.1)}` },
  { id: 'pipeline', name: 'Data pipeline', category: 'data', keywords: ['ETL', 'ELT', 'transform', 'Dataflow', 'Glue', '数据管道'],
    glyph: '<rect x="2.5" y="3" width="6.5" height="5" rx="1.25"/><rect x="8.75" y="9.5" width="6.5" height="5" rx="1.25"/><rect x="15" y="16" width="6.5" height="5" rx="1.25"/><path d="M5.75 8v4H8.75M12 14.5v4H15"/>' },
  { id: 'analytics', name: 'Analytics', category: 'data', keywords: ['BI', 'reporting', 'insights', '分析', '报表'],
    glyph: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M14.5 2.75v6.75h6.75a6.75 6.75 0 0 0-6.75-6.75z"/>' },
  { id: 'document', name: 'Document', category: 'data', keywords: ['file', 'report', 'PDF', 'content', '文档'],
    glyph: '<path d="M13.5 2.5h-7C5.67 2.5 5 3.17 5 4v16c0 .83.67 1.5 1.5 1.5h11c.83 0 1.5-.67 1.5-1.5V8z"/><path d="M13.5 2.5V8H19"/><path d="M8.5 12.5h7M8.5 16h7M8.5 9h2.5"/>' },
  { id: 'video', name: 'Video', category: 'data', keywords: ['video file', 'clip', 'recording', 'live video', 'media asset', 'camera', '视频', '录像', '视频文件'],
    glyph: `<rect x="2.5" y="6" width="13" height="12" rx="2.25"/><path d="M15.5 10.25 21.5 7v10l-6-3.25"/>${dot(6.25, 9.5, 1.1)}` },
  { id: 'registry', name: 'Artifact registry', category: 'data', keywords: ['container registry', 'packages', 'npm', 'Docker Hub', 'ECR', '镜像仓库', '制品库'],
    glyph: '<path d="M2.5 20.5h19"/><rect x="4" y="13.5" width="7" height="7" rx="1"/><rect x="13" y="13.5" width="7" height="7" rx="1"/><rect x="8.5" y="4.75" width="7" height="7" rx="1"/>' },
  { id: 'config', name: 'Configuration', category: 'data', keywords: ['settings', 'config store', 'parameters', 'ConfigMap', '配置'],
    glyph: '<path d="M3.5 6.5H8M12 6.5h8.5M3.5 12H14M18 12h2.5M3.5 17.5H5.5M9.5 17.5h11"/><circle cx="10" cy="6.5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="7.5" cy="17.5" r="2"/>' },
  { id: 'ledger', name: 'Ledger', category: 'data', keywords: ['accounting', 'double-entry', 'journal', 'audit log', '账本', '总账', '记账'],
    glyph: `<rect x="3.5" y="3" width="17" height="18" rx="2"/><path d="M8 3v18M11.5 8h6M11.5 12h6M11.5 16h4"/>${dot(5.75, 8, 0.75)}${dot(5.75, 12, 0.75)}${dot(5.75, 16, 0.75)}` },
  { id: 'wallet', name: 'Wallet', category: 'data', keywords: ['balance', 'account', 'funds', 'digital wallet', '钱包', '余额', '资金'],
    glyph: `<path d="M3.5 7V5.5A1.5 1.5 0 0 1 5 4h12.5a1.5 1.5 0 0 1 1.5 1.5V7"/><rect x="3.5" y="7" width="17" height="13" rx="2"/><path d="M15.5 11.5h5v4h-5a2 2 0 0 1 0-4z"/>${dot(16.75, 13.5, 0.8)}` },

  // Messaging
  { id: 'queue', name: 'Message queue', category: 'messaging', keywords: ['queue', 'SQS', 'RabbitMQ', 'jobs', '消息队列'],
    glyph: '<path d="M2.5 6.5h13M2.5 17.5h13"/><rect x="3.5" y="9" width="3" height="6" rx=".6" fill="currentColor" stroke="none"/><rect x="8" y="9" width="3" height="6" rx=".6" fill="currentColor" stroke="none"/><rect x="12.5" y="9" width="3" height="6" rx=".6" fill="currentColor" stroke="none"/><path d="M17.5 12h4M19.25 9.75 21.5 12l-2.25 2.25"/>' },
  { id: 'topic', name: 'Pub/sub topic', category: 'messaging', keywords: ['topic', 'pub/sub', 'channel', 'fan-out', 'SNS', '主题', '发布订阅'],
    glyph: '<path d="M9.5 3.5 7.5 20.5M16.5 3.5l-2 17M4 8.5h16.5M3.5 15.5H20"/>' },
  { id: 'stream', name: 'Event stream', category: 'messaging', keywords: ['Kafka', 'Kinesis', 'log', 'streaming', '流', '流处理'],
    glyph: '<path d="M3 6.5h11M11.5 4 14 6.5 11.5 9M6.5 12h14.5M18.5 9.5 21 12l-2.5 2.5M3 17.5h13M13.5 15l2.5 2.5-2.5 2.5"/>' },
  { id: 'event-bus', name: 'Event bus', category: 'messaging', keywords: ['events', 'EventBridge', 'broker', 'router', '事件总线'],
    glyph: '<rect x="2.5" y="10.25" width="19" height="3.5" rx="1.75"/><path d="M6.5 10.25V6M12 10.25V6M17.5 10.25V6M9.25 13.75V18M14.75 13.75V18"/><circle cx="6.5" cy="4.25" r="1.75"/><circle cx="12" cy="4.25" r="1.75"/><circle cx="17.5" cy="4.25" r="1.75"/><circle cx="9.25" cy="19.75" r="1.75"/><circle cx="14.75" cy="19.75" r="1.75"/>' },
  { id: 'webhook', name: 'Webhook', category: 'messaging', keywords: ['hook', 'callback', 'HTTP hook', 'event hook', 'integration', '回调', '钩子'],
    glyph: '<circle cx="15.5" cy="4.5" r="2"/><path d="M15.5 6.5v7a5 5 0 0 1-10 0v-3"/><path d="M3 13l2.5-2.5L8 13"/>' },
  { id: 'email', name: 'Email', category: 'messaging', keywords: ['mail', 'SMTP', 'SES', 'SendGrid', '邮件'],
    glyph: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/>' },
  { id: 'notification', name: 'Notification', category: 'messaging', keywords: ['push', 'alert', 'SMS', 'bell', '通知', '推送'],
    glyph: '<path d="M6 16.5v-5.75a6 6 0 0 1 12 0v5.75M4 16.5h16M12 3.25v1.5"/><path d="M10 19.5a2 2 0 0 0 4 0"/>' },
  { id: 'inbox', name: 'Inbox', category: 'messaging', keywords: ['mailbox', 'message box', 'notification inbox', 'unread', 'outbox', '收件箱', '消息箱', '站内信'],
    glyph: '<path d="M8.5 4.5H6.4c-.64 0-1.2.4-1.4 1L2.5 13v5c0 .83.67 1.5 1.5 1.5h16c.83 0 1.5-.67 1.5-1.5v-5L19 5.5c-.2-.6-.76-1-1.4-1h-2.1"/><path d="M2.5 13h5l1.5 2.5h6l1.5-2.5h5"/><path d="M12 3v7.5M9.25 7.75 12 10.5l2.75-2.75"/>' },

  // Observability
  { id: 'logs', name: 'Logs', category: 'observability', keywords: ['logging', 'log store', 'Loki', 'ELK', '日志'],
    glyph: `${dot(4.5, 5.5, 1)}${dot(4.5, 10, 1)}${dot(4.5, 14.5, 1)}${dot(4.5, 19, 1)}<path d="M8 5.5h12.5M8 10h9M8 14.5h12.5M8 19h7"/>` },
  { id: 'metrics', name: 'Metrics', category: 'observability', keywords: ['monitoring', 'Prometheus', 'CloudWatch', '指标', '监控'],
    glyph: '<path d="M3 20.5h18"/><rect x="5" y="12.5" width="3.5" height="8" rx=".75"/><rect x="10.25" y="7.5" width="3.5" height="13" rx=".75"/><rect x="15.5" y="3.5" width="3.5" height="17" rx=".75"/>' },
  { id: 'tracing', name: 'Tracing', category: 'observability', keywords: ['distributed tracing', 'spans', 'OpenTelemetry', 'Jaeger', '链路追踪'],
    glyph: '<rect x="3" y="3" width="12" height="3" rx="1.5"/><rect x="6" y="8" width="8" height="3" rx="1.5"/><rect x="9" y="13" width="12" height="3" rx="1.5"/><rect x="11" y="18" width="6" height="3" rx="1.5"/>' },
  { id: 'alert', name: 'Alert', category: 'observability', keywords: ['alarm', 'incident', 'on-call', 'PagerDuty', '告警'],
    glyph: `<path d="M10.3 4.2 2.9 17.5c-.75 1.33.21 3 1.74 3h14.72c1.53 0 2.49-1.67 1.74-3L13.7 4.2c-.76-1.35-2.64-1.35-3.4 0z"/><path d="M12 9.5v4.25"/>${dot(12, 16.9, 1)}` },
  { id: 'dashboard', name: 'Dashboard', category: 'observability', keywords: ['Grafana', 'panels', 'console', '仪表盘', '看板'],
    glyph: '<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/>' },

  // AI
  { id: 'llm', name: 'LLM', category: 'ai', keywords: ['large language model', 'GPT', 'Claude', 'generative AI', '大模型'],
    glyph: '<path d="M10 5.5c.6 4.4 2.6 6.4 7.5 7.5-4.9 1.1-6.9 3.1-7.5 7.5-.6-4.4-2.6-6.4-7.5-7.5 4.9-1.1 6.9-3.1 7.5-7.5z"/><path d="M18 2.5c.25 1.6.9 2.5 3 3-2.1.5-2.75 1.4-3 3-.25-1.6-.9-2.5-3-3 2.1-.5 2.75-1.4 3-3z"/>' },
  { id: 'agent', name: 'AI agent', category: 'ai', keywords: ['bot', 'assistant', 'orchestrator', 'copilot', '智能体', '机器人'],
    glyph: `<rect x="4" y="7.5" width="16" height="12" rx="3"/><path d="M12 7.5V5"/><circle cx="12" cy="3.5" r="1.4"/>${dot(9, 12.75, 1.4)}${dot(15, 12.75, 1.4)}<path d="M10 16.25h4M2 12v3.5M22 12v3.5"/>` },
  { id: 'tool', name: 'Tool', category: 'ai', keywords: ['function calling', 'MCP', 'plugin', 'integration', '工具'],
    glyph: '<path d="M13.28 12.98A5 5 0 0 0 19.98 6.28L16.98 9.28 14.72 7.02 17.72 4.02A5 5 0 0 0 11.02 10.72L5.18 16.56A1.6 1.6 0 0 0 7.44 18.82Z"/>' },
  { id: 'vector-db', name: 'Vector database', category: 'ai', keywords: ['embeddings store', 'pgvector', 'Pinecone', 'similarity search', '向量数据库'],
    glyph: `${cylinder}<path d="M8.75 17.75 15.25 11.25M11.25 11.25h4v4"/>` },
  { id: 'embeddings', name: 'Embeddings', category: 'ai', keywords: ['vectors', 'embedding model', 'semantic', '向量化', '嵌入'],
    glyph: `<path d="M6.5 3.5V15L2.75 18.75M6.5 15H21"/>${dot(11, 8, 1.3)}${dot(16, 10.5, 1.3)}${dot(18, 5, 1.3)}${dot(12.5, 12.5, 1.3)}` },
  { id: 'model', name: 'ML model', category: 'ai', keywords: ['neural network', 'inference', 'training', 'classifier', '模型', '机器学习'],
    glyph: graph([[4.5, 7.5], [4.5, 16.5], [12, 4.5], [12, 12], [12, 19.5], [19.5, 12]], [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]], 1.9) },
  { id: 'gpu', name: 'GPU', category: 'ai', keywords: ['accelerator', 'CUDA', 'training cluster', '显卡', '算力'],
    glyph: `<rect x="2.5" y="5" width="19" height="12" rx="1.5"/><circle cx="8.25" cy="11" r="3.25"/><circle cx="15.75" cy="11" r="3.25"/>${dot(8.25, 11, 0.8)}${dot(15.75, 11, 0.8)}<path d="M6.5 17v3h9v-3"/>` },
  { id: 'notebook', name: 'Notebook', category: 'ai', keywords: ['Jupyter', 'data science', 'experiment', '笔记本'],
    glyph: '<rect x="5" y="2.5" width="14.5" height="19" rx="2"/><path d="M3 7h4M3 12h4M3 17h4"/><path d="M10 8h6M10 11.5h6M10 15h3.5"/>' },
  { id: 'vision', name: 'Image recognition', category: 'ai', keywords: ['computer vision', 'image analysis', 'video analysis', 'content moderation', 'OCR', 'face detection', '图像识别', '内容审核', '视觉'],
    glyph: '<path d="M2.5 6.5V4c0-.83.67-1.5 1.5-1.5h2.5M17.5 2.5H20c.83 0 1.5.67 1.5 1.5v2.5M21.5 17.5V20c0 .83-.67 1.5-1.5 1.5h-2.5M6.5 21.5H4c-.83 0-1.5-.67-1.5-1.5v-2.5"/><path d="M5.5 12c1.6-2.9 3.9-4.5 6.5-4.5s4.9 1.6 6.5 4.5c-1.6 2.9-3.9 4.5-6.5 4.5S7.1 14.9 5.5 12z"/><circle cx="12" cy="12" r="2.25"/>' },
  { id: 'recommendation', name: 'Recommendations', category: 'ai', keywords: ['recommender', 'personalization', 'ranking', 'feed', 'for you', '推荐', '个性化', '推荐系统'],
    glyph: `${star(7.5, 8, 5.25, 2.3)}<path d="M15 5.5h6.5M15 9.5h4.5M3 15.5h18.5M3 20h12.5"/>` },

  // External
  { id: 'cloud', name: 'Cloud', category: 'external', keywords: ['cloud provider', 'hosted', 'public cloud', 'AWS Cloud', '云'],
    glyph: cloudPath(-1.75) },
  { id: 'building', name: 'Building', category: 'external', keywords: ['office', 'on-premises', 'data center', 'branch', 'site', '机房', '办公室'],
    glyph: `<path d="M4.5 21V4.5c0-.83.67-1.5 1.5-1.5h12c.83 0 1.5.67 1.5 1.5V21M2.5 21h19M10 21v-4h4v4"/>${[7.75, 11.25, 14.75].flatMap((x) => [6, 9.5, 13].map((y) => `<rect x="${x}" y="${y}" width="1.5" height="1.6" rx=".3" fill="currentColor" stroke="none"/>`)).join('')}` },
  { id: 'folder', name: 'Folder', category: 'external', keywords: ['project', 'account', 'workspace', 'organizational unit', '项目', '账号'],
    glyph: '<path d="M3 18.5v-13c0-.55.45-1 1-1h5l2 2.5h8c.55 0 1 .45 1 1V10"/><path d="M3 18.5 5.5 10.5H22l-2.5 8z"/>' },
  { id: 'internet', name: 'Internet', category: 'external', keywords: ['web', 'public network', 'WAN', '互联网', '公网'],
    glyph: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="3.75" ry="9"/><path d="M3 12h18M4.4 7.25h15.2M4.4 16.75h15.2"/>' },
  { id: 'third-party', name: 'Third-party service', category: 'external', keywords: ['SaaS', 'external API', 'vendor', '第三方服务'],
    glyph: '<path d="M19 13.5V19c0 .83-.67 1.5-1.5 1.5h-12c-.83 0-1.5-.67-1.5-1.5V7c0-.83.67-1.5 1.5-1.5H11"/><path d="M15 3.5h5.5V9M20.5 3.5l-9 9"/>' },
  { id: 'payment', name: 'Payment provider', category: 'external', keywords: ['Stripe', 'card', 'billing', 'checkout', '支付'],
    glyph: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>' },
  { id: 'git', name: 'Git repository', category: 'external', keywords: ['GitHub', 'GitLab', 'source code', 'repo', '代码仓库'],
    glyph: '<circle cx="6" cy="5.25" r="2.25"/><circle cx="6" cy="18.75" r="2.25"/><circle cx="18" cy="6.75" r="2.25"/><path d="M6 7.5v9M18 9c0 4.5-4.5 6.5-11.5 7.75"/>' },
];

// ---------------------------------------------------------------------------------------------------------------
// Network devices (prefix network-).

const network = [
  { id: 'network-router', name: 'Router', category: 'edge', keywords: ['routing', 'gateway', 'edge router', '路由器'],
    glyph: '<circle cx="12" cy="12" r="9"/><path d="M7 9.75h9.5M14.25 7.5l2.25 2.25-2.25 2.25M17 14.25H7.5M9.75 12 7.5 14.25l2.25 2.25"/>' },
  { id: 'network-switch', name: 'Switch', category: 'edge', keywords: ['L2 switch', 'access switch', 'Ethernet', '交换机'],
    glyph: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6.5 9.75h10M14.25 7.5l2.25 2.25-2.25 2.25M17.5 14.25h-10M9.75 12 7.5 14.25l2.25 2.25"/>' },
  { id: 'network-l3-switch', name: 'Layer 3 switch', category: 'edge', keywords: ['core switch', 'multilayer switch', '三层交换机', '核心交换机'],
    glyph: `<rect x="2.5" y="2.5" width="19" height="19" rx="2.5"/>${dot(12, 12, 1.4)}<path d="M12 9.25V6.25M9.75 8.25 12 6l2.25 2.25M12 14.75v3M9.75 15.75 12 18l2.25-2.25M9.25 12H6.25M8.25 9.75 6 12l2.25 2.25M14.75 12h3M15.75 9.75 18 12l-2.25 2.25"/>` },
  { id: 'network-wireless-ap', name: 'Wireless access point', category: 'edge', keywords: ['Wi-Fi', 'WLAN', 'AP', '无线接入点', '无线'],
    glyph: `<rect x="5" y="16.5" width="14" height="4.5" rx="2.25"/>${dot(12, 18.75, 0.8)}<path d="M10.06 12.06a2.75 2.75 0 0 1 3.88 0M7.76 9.76a6 6 0 0 1 8.48 0M5.46 7.46a9.25 9.25 0 0 1 13.08 0"/>` },
  { id: 'network-server-rack', name: 'Server rack', category: 'compute', keywords: ['rack', 'data center', 'cabinet', '机柜', '机房'],
    glyph: `<rect x="4.5" y="2.5" width="15" height="19" rx="1.75"/><path d="M4.5 7.25h15M4.5 12h15M4.5 16.75h15"/>${dot(7.5, 4.88, 0.8)}${dot(7.5, 9.63, 0.8)}${dot(7.5, 14.38, 0.8)}${dot(7.5, 19.13, 0.8)}<path d="M11 4.88h5.5M11 9.63h5.5M11 14.38h5.5M11 19.13h5.5"/>` },
  { id: 'network-workstation', name: 'Workstation', category: 'client', keywords: ['PC', 'desktop computer', 'terminal', '工作站', '台式机'],
    glyph: `<rect x="2.5" y="4" width="13" height="10" rx="1.5"/><path d="M9 14v6M5.5 20h7"/><rect x="17.5" y="4" width="4" height="16" rx="1"/>${dot(19.5, 7, 0.75)}` },
  { id: 'network-laptop', name: 'Laptop', category: 'client', keywords: ['notebook computer', 'employee device', '笔记本电脑'],
    glyph: '<rect x="4.5" y="4.5" width="15" height="10.5" rx="1.5"/><path d="M2.5 19.5 4.5 15h15l2 4.5z"/>' },
  { id: 'network-phone', name: 'IP phone', category: 'client', keywords: ['VoIP', 'desk phone', 'telephone', '电话', 'IP 电话'],
    glyph: `<path d="M3.5 9V7.75C3.5 5.4 7.3 3.5 12 3.5s8.5 1.9 8.5 4.25V9c0 .55-.45 1-1 1h-2.75c-.55 0-1-.45-1-1V7.75h-7.5V9c0 .55-.45 1-1 1H4.5c-.55 0-1-.45-1-1z"/><path d="M7 10 5.25 19.25c-.15.7.4 1.25 1.1 1.25h11.3c.7 0 1.25-.55 1.1-1.25L17 10"/>${dot(9.5, 13.75, 0.8)}${dot(12, 13.75, 0.8)}${dot(14.5, 13.75, 0.8)}${dot(9.5, 17, 0.8)}${dot(12, 17, 0.8)}${dot(14.5, 17, 0.8)}` },
  { id: 'network-printer', name: 'Printer', category: 'client', keywords: ['print server', 'MFP', '打印机'],
    glyph: `<path d="M7 8.5v-5h10v5"/><path d="M7 17H4.25c-.97 0-1.75-.78-1.75-1.75v-5c0-.97.78-1.75 1.75-1.75h15.5c.97 0 1.75.78 1.75 1.75v5c0 .97-.78 1.75-1.75 1.75H17"/><path d="M7 14h10v6.5H7z"/>${dot(18, 11.5, 0.85)}` },
  { id: 'network-nas', name: 'NAS', category: 'data', keywords: ['network storage', 'file server', 'SAN', '网络存储'],
    glyph: `<rect x="3.5" y="3" width="17" height="18" rx="2"/><path d="M7.5 6.5v8M10.5 6.5v8M13.5 6.5v8M16.5 6.5v8"/>${dot(7.5, 17.75, 0.85)}${dot(10.5, 17.75, 0.85)}` },
  { id: 'network-modem', name: 'Modem', category: 'edge', keywords: ['ONT', 'broadband', 'cable modem', 'ISP link', '光猫', '调制解调器'],
    glyph: `<rect x="2.5" y="11" width="19" height="8" rx="2"/>${dot(6.25, 15, 0.9)}${dot(9.25, 15, 0.9)}${dot(12.25, 15, 0.9)}<path d="M15.5 15h2.5M6 7c1.25 0 1.75-1.5 3-1.5s1.75 1.5 3 1.5 1.75-1.5 3-1.5 1.75 1.5 3 1.5"/>` },
  { id: 'network-iot', name: 'IoT device', category: 'client', keywords: ['sensor', 'embedded', 'edge device', '物联网', '传感器'],
    glyph: '<rect x="7" y="10" width="10" height="10" rx="1.5"/><circle cx="12" cy="15" r="1.75"/><path d="M4.5 13H7M4.5 17H7M17 13h2.5M17 17h2.5M9.88 6.88a3 3 0 0 1 4.24 0M7.76 4.76a6 6 0 0 1 8.48 0"/>' },
  { id: 'network-camera', name: 'IP camera', category: 'client', keywords: ['CCTV', 'surveillance', 'webcam', '摄像头', '监控摄像头'],
    glyph: `<path d="M3 5.5h12.5c.55 0 1 .45 1 1V11c0 .55-.45 1-1 1H3.5c-.55 0-1-.45-1-1V6c0-.28.22-.5.5-.5z"/><path d="M16.5 7l4-1.5v6l-4-1.5"/><path d="M9.5 12v3.5H5M5 13v5.5"/>${dot(6, 8.75, 0.8)}` },
  { id: 'network-vpn-gateway', name: 'VPN gateway', category: 'security', keywords: ['IPsec', 'site-to-site VPN', 'remote access', 'VPN 网关'],
    glyph: '<rect x="3" y="10" width="18" height="11" rx="2"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3"/><path d="M7 15.5h10M9 13.5l-2 2 2 2M15 13.5l2 2-2 2"/>' },
  { id: 'network-ids', name: 'Intrusion detection', category: 'security', keywords: ['IDS', 'IPS', 'threat detection', '入侵检测'],
    glyph: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6.36-6.36"/>${dot(12, 12, 1)}${dot(15.25, 15.25, 1.25)}` },
  { id: 'network-patch-panel', name: 'Patch panel', category: 'edge', keywords: ['cabling', 'ports', 'structured cabling', '配线架'],
    glyph: `<rect x="2" y="7" width="20" height="8" rx="1.25"/>${[3.8, 6.7, 9.6, 12.5, 15.4, 18.3].map((x) => `<rect x="${x}" y="9.7" width="1.9" height="2.6" rx=".3" fill="currentColor" stroke="none"/>`).join('')}<path d="M4.75 15v5.5M10.55 15v5.5M19.25 15v5.5"/>` },
  { id: 'network-satellite', name: 'Satellite link', category: 'external', keywords: ['satellite', 'dish', 'uplink', 'ground station', '卫星'],
    glyph: '<path d="M3.5 10.5A9.5 9.5 0 0 0 13.5 20.5Z"/><path d="M8.5 15.5 12.25 11.75M6.27 17.73V21.5M3.5 21.5h5.5"/><circle cx="13" cy="11" r="1.1" fill="currentColor" stroke="none"/><path d="M13.61 7.55a3.5 3.5 0 0 1 2.84 2.84M14.13 4.6a6.5 6.5 0 0 1 5.27 5.27"/>' },
];

// ---------------------------------------------------------------------------------------------------------------
// Provider tiles: each draws one glyph above (`uses`) white on the family colour.

const tile = (color, ink = '#FFFFFF') => ({ color, ink });
/** A boundary badge: a sharper square in the boundary's edge colour (category `edge`, for every badge). */
const badge = (id, name, color, look, keywords) => ({ id, name, category: 'edge', badge: true, tile: tile(color), keywords, ...look });

const aws = [
  { id: 'aws-ec2', name: 'Amazon EC2', category: 'compute', uses: 'vm', tile: tile(AWS.compute), keywords: ['virtual server', 'instance', '云服务器'] },
  { id: 'aws-lambda', name: 'AWS Lambda', category: 'compute', uses: 'function', tile: tile(AWS.compute), keywords: ['serverless function', '函数计算'] },
  { id: 'aws-ecs', name: 'Amazon ECS', category: 'compute', uses: 'container', tile: tile(AWS.compute), keywords: ['containers', 'tasks', '容器服务'] },
  { id: 'aws-eks', name: 'Amazon EKS', category: 'compute', uses: 'cluster', tile: tile(AWS.compute), keywords: ['Kubernetes', 'k8s cluster'] },
  { id: 'aws-fargate', name: 'AWS Fargate', category: 'compute', uses: 'workload', tile: tile(AWS.compute), keywords: ['serverless containers'] },
  { id: 'aws-mediaconvert', name: 'AWS Elemental MediaConvert', category: 'compute', uses: 'film', tile: tile(AWS.media), keywords: ['transcoding', 'video encoding', 'VOD', 'media services', '转码'] },
  { id: 'aws-mediapackage', name: 'AWS Elemental MediaPackage', category: 'compute', uses: 'video-player', tile: tile(AWS.media), keywords: ['HLS', 'DASH', 'packaging', 'origin', 'media services', '视频打包'] },
  { id: 'aws-ivs', name: 'Amazon IVS', category: 'compute', uses: 'video', tile: tile(AWS.media), keywords: ['Interactive Video Service', 'live streaming', 'low latency', 'RTMP', 'media services', '直播'] },
  { id: 'aws-s3', name: 'Amazon S3', category: 'data', uses: 'object-storage', tile: tile(AWS.storage), keywords: ['bucket', 'object storage', '对象存储'] },
  { id: 'aws-efs', name: 'Amazon EFS', category: 'data', uses: 'file-storage', tile: tile(AWS.storage), keywords: ['NFS', 'file system'] },
  { id: 'aws-rds', name: 'Amazon RDS', category: 'data', uses: 'database', tile: tile(AWS.database), keywords: ['Postgres', 'MySQL', 'relational'] },
  { id: 'aws-aurora', name: 'Amazon Aurora', category: 'data', uses: 'db-cluster', tile: tile(AWS.database), keywords: ['Postgres', 'MySQL', 'cluster'] },
  { id: 'aws-dynamodb', name: 'Amazon DynamoDB', category: 'data', uses: 'key-value', tile: tile(AWS.database), keywords: ['NoSQL', 'key-value'] },
  { id: 'aws-elasticache', name: 'Amazon ElastiCache', category: 'data', uses: 'cache', tile: tile(AWS.database), keywords: ['Redis', 'Valkey', 'Memcached', '缓存'] },
  { id: 'aws-redshift', name: 'Amazon Redshift', category: 'data', uses: 'warehouse', tile: tile(AWS.analytics), keywords: ['data warehouse', '数仓'] },
  { id: 'aws-sqs', name: 'Amazon SQS', category: 'messaging', uses: 'queue', tile: tile(AWS.integration), keywords: ['queue', '消息队列'] },
  { id: 'aws-sns', name: 'Amazon SNS', category: 'messaging', uses: 'notification', tile: tile(AWS.integration), keywords: ['pub/sub', 'fan-out', 'push'] },
  { id: 'aws-eventbridge', name: 'Amazon EventBridge', category: 'messaging', uses: 'event-bus', tile: tile(AWS.integration), keywords: ['event bus', 'scheduler'] },
  { id: 'aws-kinesis', name: 'Amazon Kinesis', category: 'messaging', uses: 'stream', tile: tile(AWS.analytics), keywords: ['data streams', 'Firehose'] },
  { id: 'aws-step-functions', name: 'AWS Step Functions', category: 'compute', uses: 'workflow', tile: tile(AWS.integration), keywords: ['state machine', 'workflow'] },
  { id: 'aws-api-gateway', name: 'Amazon API Gateway', category: 'edge', uses: 'api-gateway', tile: tile(AWS.integration), keywords: ['REST API', 'HTTP API', 'WebSocket'] },
  { id: 'aws-cloudfront', name: 'Amazon CloudFront', category: 'edge', uses: 'cdn', tile: tile(AWS.networking), keywords: ['CDN', 'edge'] },
  { id: 'aws-route53', name: 'Amazon Route 53', category: 'edge', uses: 'dns', tile: tile(AWS.networking), keywords: ['DNS', 'domain'] },
  { id: 'aws-elb', name: 'Elastic Load Balancing', category: 'edge', uses: 'load-balancer', tile: tile(AWS.networking), keywords: ['ALB', 'NLB', 'load balancer'] },
  { id: 'aws-nat-gateway', name: 'NAT gateway', category: 'edge', uses: 'network-router', tile: tile(AWS.networking), keywords: ['VPC', 'outbound', 'NAT'] },
  { id: 'aws-igw', name: 'Internet gateway', category: 'edge', uses: 'internet', tile: tile(AWS.networking), keywords: ['IGW', 'VPC', 'public internet', '互联网网关'] },
  { id: 'aws-transit-gateway', name: 'AWS Transit Gateway', category: 'edge', uses: 'network-l3-switch', tile: tile(AWS.networking), keywords: ['TGW', 'hub', 'multi-VPC', '中转网关'] },
  { id: 'aws-vpc-endpoint', name: 'VPC Endpoint / PrivateLink', category: 'edge', uses: 'ingress', tile: tile(AWS.networking), keywords: ['PrivateLink', 'gateway endpoint', 'interface endpoint', '私网端点'] },
  { id: 'aws-direct-connect', name: 'AWS Direct Connect', category: 'edge', uses: 'proxy', tile: tile(AWS.networking), keywords: ['DX', 'dedicated link', 'on-premises', '专线'] },
  { id: 'aws-vpn', name: 'AWS VPN', category: 'edge', uses: 'vpn', tile: tile(AWS.networking), keywords: ['VGW', 'virtual private gateway', 'site-to-site VPN', 'client VPN', 'VPN 网关'] },
  { id: 'aws-vpc-peering', name: 'VPC Peering', category: 'edge', uses: 'network-switch', tile: tile(AWS.networking), keywords: ['peering', 'VPC interconnect', '对等连接'] },
  { id: 'aws-iam', name: 'AWS IAM', category: 'security', uses: 'identity', tile: tile(AWS.security), keywords: ['roles', 'policies', 'permissions', '权限'] },
  { id: 'aws-cognito', name: 'Amazon Cognito', category: 'security', uses: 'lock', tile: tile(AWS.security), keywords: ['user pool', 'sign-in', 'OAuth'] },
  { id: 'aws-waf', name: 'AWS WAF', category: 'security', uses: 'waf', tile: tile(AWS.security), keywords: ['web application firewall'] },
  { id: 'aws-kms', name: 'AWS KMS', category: 'security', uses: 'key', tile: tile(AWS.security), keywords: ['encryption keys', '密钥管理'] },
  { id: 'aws-cloudwatch', name: 'Amazon CloudWatch', category: 'observability', uses: 'metrics', tile: tile(AWS.management), keywords: ['monitoring', 'logs', 'alarms', '监控'] },
  { id: 'aws-bedrock', name: 'Amazon Bedrock', category: 'ai', uses: 'llm', tile: tile(AWS.ai), keywords: ['foundation models', 'LLM', '大模型'] },
  { id: 'aws-sagemaker', name: 'Amazon SageMaker', category: 'ai', uses: 'model', tile: tile(AWS.ai), keywords: ['ML', 'training', 'inference'] },
  { id: 'aws-rekognition', name: 'Amazon Rekognition', category: 'ai', uses: 'vision', tile: tile(AWS.ai), keywords: ['image analysis', 'video analysis', 'content moderation', 'face detection', '图像识别', '内容审核'] },
  { id: 'aws-personalize', name: 'Amazon Personalize', category: 'ai', uses: 'recommendation', tile: tile(AWS.ai), keywords: ['recommendations', 'personalization', 'ranking', '推荐', '个性化推荐'] },
  { id: 'aws-glue', name: 'AWS Glue', category: 'data', uses: 'pipeline', tile: tile(AWS.analytics), keywords: ['ETL', 'data catalog'] },
  { id: 'aws-athena', name: 'Amazon Athena', category: 'data', uses: 'query', tile: tile(AWS.analytics), keywords: ['SQL on S3', 'query'] },
  { id: 'aws-opensearch', name: 'Amazon OpenSearch Service', category: 'data', uses: 'search', tile: tile(AWS.analytics), keywords: ['Elasticsearch', 'search', 'logs'] },
  badge('aws-cloud', 'AWS Cloud', '#232F3E', { uses: 'cloud' }, ['cloud account boundary', 'AWS 云']),
  badge('aws-account', 'AWS account', '#E7157B', { uses: 'folder' }, ['account boundary', 'organization', '账号']),
  badge('aws-region', 'Region', '#00A4A6', { uses: 'feature-flag' }, ['AWS Region', 'us-east-1', '区域', '地域']),
  badge('aws-vpc', 'VPC', '#8C4FFF', { uses: 'private-network' }, ['Amazon VPC', 'virtual private cloud', '私有网络']),
  badge('aws-subnet-public', 'Public subnet', '#7AA116', { uses: 'internet' }, ['public subnet', 'DMZ', '公有子网']),
  badge('aws-subnet-private', 'Private subnet', '#00A4A6', { uses: 'lock' }, ['private subnet', '私有子网']),
  badge('aws-datacenter', 'Corporate data center', '#7D8998', { uses: 'building' }, ['on-premises', 'data center', '本地机房', '自建机房']),
];

const gcp = [
  { id: 'gcp-compute-engine', name: 'Compute Engine', category: 'compute', uses: 'vm', tile: tile(GCP.compute), keywords: ['GCE', 'VM'] },
  { id: 'gcp-cloud-run', name: 'Cloud Run', category: 'compute', uses: 'container', tile: tile(GCP.compute), keywords: ['serverless containers'] },
  { id: 'gcp-gke', name: 'Google Kubernetes Engine', category: 'compute', uses: 'cluster', tile: tile(GCP.compute), keywords: ['GKE', 'Kubernetes'] },
  { id: 'gcp-cloud-functions', name: 'Cloud Functions', category: 'compute', uses: 'function', tile: tile(GCP.compute), keywords: ['serverless', 'Cloud Run functions'] },
  { id: 'gcp-cloud-storage', name: 'Cloud Storage', category: 'data', uses: 'object-storage', tile: tile(GCP.data), keywords: ['GCS', 'bucket'] },
  { id: 'gcp-cloud-sql', name: 'Cloud SQL', category: 'data', uses: 'database', tile: tile(GCP.data), keywords: ['Postgres', 'MySQL'] },
  { id: 'gcp-spanner', name: 'Spanner', category: 'data', uses: 'db-cluster', tile: tile(GCP.data), keywords: ['distributed SQL', 'global database'] },
  { id: 'gcp-firestore', name: 'Firestore', category: 'data', uses: 'nosql', tile: tile(GCP.data), keywords: ['document database', 'NoSQL'] },
  { id: 'gcp-bigquery', name: 'BigQuery', category: 'data', uses: 'warehouse', tile: tile(GCP.analytics, DARK_INK), keywords: ['data warehouse', 'analytics'] },
  { id: 'gcp-pubsub', name: 'Pub/Sub', category: 'messaging', uses: 'topic', tile: tile(GCP.analytics, DARK_INK), keywords: ['messaging', 'topics'] },
  { id: 'gcp-dataflow', name: 'Dataflow', category: 'data', uses: 'pipeline', tile: tile(GCP.analytics, DARK_INK), keywords: ['Apache Beam', 'stream processing', 'ETL'] },
  { id: 'gcp-vertex-ai', name: 'Vertex AI', category: 'ai', uses: 'model', tile: tile(GCP.compute), keywords: ['ML platform', 'Gemini', 'training'] },
  { id: 'gcp-load-balancing', name: 'Cloud Load Balancing', category: 'edge', uses: 'load-balancer', tile: tile(GCP.networking), keywords: ['load balancer', 'GCLB'] },
  { id: 'gcp-cloud-cdn', name: 'Cloud CDN', category: 'edge', uses: 'cdn', tile: tile(GCP.networking), keywords: ['CDN', 'edge cache'] },
  { id: 'gcp-memorystore', name: 'Memorystore', category: 'data', uses: 'cache', tile: tile(GCP.data), keywords: ['Redis', 'Valkey', 'cache'] },
  badge('gcp-project', 'Google Cloud project', '#5F6368', { uses: 'folder' }, ['project boundary', '项目']),
];

const azure = [
  { id: 'azure-vm', name: 'Azure Virtual Machines', category: 'compute', uses: 'vm', tile: tile(AZURE), keywords: ['VM', 'virtual machine'] },
  { id: 'azure-app-service', name: 'Azure App Service', category: 'compute', uses: 'browser', tile: tile(AZURE), keywords: ['web apps', 'PaaS'] },
  { id: 'azure-functions', name: 'Azure Functions', category: 'compute', uses: 'function', tile: tile(AZURE), keywords: ['serverless'] },
  { id: 'azure-aks', name: 'Azure Kubernetes Service', category: 'compute', uses: 'cluster', tile: tile(AZURE), keywords: ['AKS', 'Kubernetes'] },
  { id: 'azure-container-apps', name: 'Azure Container Apps', category: 'compute', uses: 'container', tile: tile(AZURE), keywords: ['serverless containers'] },
  { id: 'azure-blob-storage', name: 'Azure Blob Storage', category: 'data', uses: 'object-storage', tile: tile(AZURE), keywords: ['blob', 'object storage'] },
  { id: 'azure-sql-database', name: 'Azure SQL Database', category: 'data', uses: 'database', tile: tile(AZURE), keywords: ['SQL Server', 'relational'] },
  { id: 'azure-cosmos-db', name: 'Azure Cosmos DB', category: 'data', uses: 'nosql', tile: tile(AZURE), keywords: ['NoSQL', 'multi-region'] },
  { id: 'azure-cache-redis', name: 'Azure Cache for Redis', category: 'data', uses: 'cache', tile: tile(AZURE), keywords: ['Redis', 'cache'] },
  { id: 'azure-service-bus', name: 'Azure Service Bus', category: 'messaging', uses: 'queue', tile: tile(AZURE), keywords: ['queues', 'topics'] },
  { id: 'azure-event-hubs', name: 'Azure Event Hubs', category: 'messaging', uses: 'stream', tile: tile(AZURE), keywords: ['event streaming', 'Kafka'] },
  { id: 'azure-front-door', name: 'Azure Front Door', category: 'edge', uses: 'cdn', tile: tile(AZURE), keywords: ['CDN', 'global load balancer'] },
  { id: 'azure-api-management', name: 'Azure API Management', category: 'edge', uses: 'api-gateway', tile: tile(AZURE), keywords: ['APIM', 'API gateway'] },
  { id: 'azure-entra-id', name: 'Microsoft Entra ID', category: 'security', uses: 'identity', tile: tile(AZURE), keywords: ['Azure AD', 'SSO', 'identity'] },
  { id: 'azure-key-vault', name: 'Azure Key Vault', category: 'security', uses: 'key', tile: tile(AZURE), keywords: ['secrets', 'keys', 'certificates'] },
  { id: 'azure-monitor', name: 'Azure Monitor', category: 'observability', uses: 'metrics', tile: tile(AZURE), keywords: ['Application Insights', 'Log Analytics'] },
  { id: 'azure-openai', name: 'Azure OpenAI', category: 'ai', uses: 'llm', tile: tile(AZURE), keywords: ['GPT', 'LLM', 'AI Foundry'] },
  badge('azure-subscription', 'Azure subscription', AZURE, {
    glyph: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M10.5 12h8M16 12v2.5M18.5 12v2"/>',
  }, ['subscription boundary', 'billing', '订阅']),
  badge('azure-resource-group', 'Resource group', AZURE, {
    glyph: `<path d="M6.5 3.5h-3v17h3M17.5 3.5h3v17h-3"/>${cube(12, 12, 5.75)}`,
  }, ['resource group', '资源组']),
  badge('azure-vnet', 'Virtual network', AZURE, {
    glyph: `<path d="M7.5 7 2.5 12l5 5M16.5 7l5 5-5 5"/>${dot(8.5, 12, 1.3)}${dot(12, 12, 1.3)}${dot(15.5, 12, 1.3)}`,
  }, ['VNet', 'virtual network', '虚拟网络']),
];

const k8s = [
  { id: 'k8s-node', name: 'Node', category: 'compute', uses: 'server', tile: tile(K8S), keywords: ['worker node', 'machine', '节点'] },
  { id: 'k8s-pod', name: 'Pod', category: 'compute', uses: 'workload', tile: tile(K8S), keywords: ['containers', '容器组'] },
  { id: 'k8s-deployment', name: 'Deployment', category: 'compute', uses: 'rollout', tile: tile(K8S), keywords: ['ReplicaSet', 'rollout', '部署'] },
  { id: 'k8s-statefulset', name: 'StatefulSet', category: 'data', uses: 'stateful', tile: tile(K8S), keywords: ['stateful pods', '有状态'] },
  { id: 'k8s-service', name: 'Service', category: 'edge', uses: 'load-balancer', tile: tile(K8S), keywords: ['ClusterIP', 'load balancing', '服务'] },
  { id: 'k8s-ingress', name: 'Ingress', category: 'edge', uses: 'ingress', tile: tile(K8S), keywords: ['Gateway API', 'ingress controller', '入口'] },
  { id: 'k8s-configmap', name: 'ConfigMap', category: 'data', uses: 'config', tile: tile(K8S), keywords: ['configuration', '配置'] },
  { id: 'k8s-secret', name: 'Secret', category: 'security', uses: 'key', tile: tile(K8S), keywords: ['credentials', '密钥'] },
  { id: 'k8s-pvc', name: 'PersistentVolumeClaim', category: 'data', uses: 'volume', tile: tile(K8S), keywords: ['PVC', 'persistent volume', '持久卷'] },
  { id: 'k8s-hpa', name: 'HorizontalPodAutoscaler', category: 'compute', uses: 'autoscale', tile: tile(K8S), keywords: ['HPA', 'autoscaling', '自动扩缩'] },
  { id: 'k8s-job', name: 'Job', category: 'compute', uses: 'batch', tile: tile(K8S), keywords: ['CronJob', 'batch', '任务'] },
  { id: 'k8s-namespace', name: 'Namespace', category: 'compute', uses: 'group', tile: tile(K8S), keywords: ['tenant', 'isolation', '命名空间'] },
  badge('k8s-cluster', 'Kubernetes cluster', K8S, {
    glyph: `${ring(12, 12.6, 9.75, 7)}${graph([[12, 8.25], [8.25, 14.75], [15.75, 14.75]], [[0, 1], [0, 2], [1, 2]], 1.9)}`,
  }, ['cluster boundary', '集群']),
];

/** Every icon, in catalog order, each with its `group`. */
export const ICONS = [
  ...generic.map((icon) => ({ ...icon, group: 'generic' })),
  ...network.map((icon) => ({ ...icon, group: 'network' })),
  ...aws.map((icon) => ({ ...icon, group: 'aws' })),
  ...gcp.map((icon) => ({ ...icon, group: 'gcp' })),
  ...azure.map((icon) => ({ ...icon, group: 'azure' })),
  ...k8s.map((icon) => ({ ...icon, group: 'k8s' })),
];

/** Icons the whiteboard never gets: it draws no people (a block of `"kind": "person"` stands for one instead). */
export const NOT_ON_WHITEBOARD = new Set(['user', 'users']);
