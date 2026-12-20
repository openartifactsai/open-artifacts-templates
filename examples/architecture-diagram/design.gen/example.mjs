// The example canvas's own diagrams: a real-time chat system (clean) and a SaaS app on Kubernetes (dark, nested).
import { Board, titles, stepList, legend, CAT_NAMES, S, esc, glyph } from './lib.mjs';

const GRID_DARK = 'background-color: #020617; background-image: linear-gradient(#1E293B 1px, transparent 1px), linear-gradient(90deg, #1E293B 1px, transparent 1px); background-size: 40px 40px';

function footnote(b, text, { x = 1136, y = 60, w = 400, color } = {}) {
  b.block('front', { x, y, w, h: 18, css: `font-size: 12px; line-height: 18px; text-align: right; color: ${color ?? b.st.muted}`, html: esc(text), what: 'footnote' });
}

export function chatBoard() {
  const b = new Board({ w: 1600, h: 1000, style: 'clean', title: 'Real-time chat system' });
  const st = S.clean;
  titles(b, { title: 'Real-time chat system', subtitle: 'How a message gets from User A to User B in well under a second, whether User B is online or not.', w: 1060 });
  footnote(b, 'Example: a made-up system');
  // where it runs
  b.group({ x: 96, y: 268, w: 1149, h: 456, fill: st.panel.fill, edge: st.panel.edge, radius: 14, name: 'Chat backend · one region', nameSize: 13, nameWeight: 600 });
  b.surface(96, 268, 1149, 456, st.panel.fill);
  const C = [128, 427, 726, 1025], EXT = 1360, W = 188, H = 64;
  const RU = 168, RP = 308, RA = 468, RB = 628;
  const card = (id, x, y, cat, icon, name, sub, o = {}) => b.card({ id, x, y, w: x === EXT ? 176 : W, h: H, cat, icon, name, sub, ...o });
  card('a', C[0], RU, 'client', 'mobile', 'User A', 'Sender, on mobile');
  card('presence', C[1], RP, 'compute', 'key-value', 'Presence', 'Who is where');
  card('media', C[3], RP, 'data', 'object-storage', 'Object storage', 'Images, files');
  card('gwa', C[0], RA, 'edge', 'api-gateway', 'Gateway', 'WebSocket, node 1');
  card('chat', C[1], RA, 'compute', 'server', 'Chat service', 'IDs, routing');
  card('mq', C[2], RA, 'messaging', 'stream', 'Message queue', 'Kafka topics');
  card('gwb', C[3], RA, 'edge', 'api-gateway', 'Gateway', 'WebSocket, node 2');
  card('store', C[1], RB, 'data', 'nosql', 'Message store', 'Cassandra');
  card('push', C[2], RB, 'compute', 'notification', 'Push service', 'Offline users');
  card('cdn', EXT, RU, 'edge', 'cdn', 'CDN', 'Media delivery');
  card('b', EXT, RA, 'client', 'mobile', 'User B', 'Recipient');
  card('apns', EXT, RB, 'external', 'third-party', 'APNs / FCM', 'Push providers');

  b.arrow({ from: ['a', 'b', 290], to: ['gwa', 't', 290], both: true, main: true, label: { step: 1, text: 'WebSocket', side: 'right', t: 0.45 } });
  b.arrow({ from: ['gwa', 'r'], to: ['chat', 'l'], main: true, label: { step: 2, text: 'gRPC' } });
  b.arrow({ from: ['chat', 'b'], to: ['store', 't'], label: { step: 3, text: 'write', side: 'right' } });
  b.arrow({ from: ['chat', 't'], to: ['presence', 'b'], label: { step: 4, text: 'where is B?', side: 'right' } });
  b.arrow({ from: ['chat', 'r'], to: ['mq', 'l'], main: true, dashed: true, label: { step: 5, text: 'publish' } });
  b.arrow({ from: ['mq', 'r'], to: ['gwb', 'l'], main: true, dashed: true, label: { step: 6, text: 'consume' } });
  b.arrow({ from: ['gwb', 'r'], to: ['b', 'l'], both: true, main: true, label: { text: 'WebSocket', t: 0.66 } });
  b.arrow({ from: ['mq', 'b'], to: ['push', 't'], dashed: true, label: { step: 7, text: 'B offline', side: 'right' } });
  b.arrow({ from: ['push', 'r'], to: ['apns', 'l'], label: { text: 'notify', t: 0.44 } });
  b.arrow({ from: ['apns', 't'], to: ['b', 'b'], label: { text: 'notification', side: 'left' } });
  b.arrow({ from: ['a', 'r'], to: ['media', 't'], label: { text: 'upload with a pre-signed URL', seg: 0 } });
  b.arrow({ from: ['media', 'r'], to: ['cdn', 'b', 1400], label: { text: 'origin', seg: 0, t: 0.5 } });
  b.arrow({ from: ['cdn', 'b', 1484], to: ['b', 't', 1484], label: { text: 'download', side: 'left', t: 0.6 } });

  stepList(b, {
    x: 64, y: 762, w: 960, cols: 2, gap: 6,
    steps: [
      [1, 'User A sends the message over its open WebSocket.'],
      [2, 'The gateway node passes it to the chat service.'],
      [3, 'The chat service gives it an ID and stores it.'],
      [4, 'Presence says which gateway node holds User B.'],
      [5, 'The message goes on that node’s queue topic.'],
      [6, 'Node 2 takes it and pushes it down User B’s socket.'],
      [7, 'If User B is offline, a push notification goes instead.'],
    ],
  });
  b.block('front', { x: 556, y: 900, w: 468, h: 36, css: 'font-size: 13px; line-height: 18px; color: #64748B', html: 'Images skip the chat path: User A uploads to object storage and User B downloads through the CDN.', what: 'media note' });
  const cats = ['client', 'edge', 'compute', 'messaging', 'data', 'external'];
  legend(b, {
    x: 1064, y: 762, w: 472, h: 174, cols: 3,
    items: [
      ...cats.map((c) => ({ swatch: { fill: st.cat[c][0], edge: st.cat[c][1] }, text: CAT_NAMES[c] })),
      { line: { color: st.accent, width: 2.5 }, text: 'Message path' },
      { line: { color: st.arrow, width: 1.5 }, text: 'Sync call' },
      { line: { color: st.arrow, width: 1.5, dash: '4 4' }, text: 'Async' },
      { badge: 1, text: 'Step' },
    ],
  });
  return b;
}

export function k8sBoard() {
  const b = new Board({ w: 1600, h: 1000, style: 'dark', title: 'SaaS app on Kubernetes', bg: GRID_DARK });
  const st = S.dark;
  titles(b, { title: 'SaaS app on Kubernetes', subtitle: 'Where each part runs, and how a request reaches it.', w: 1000, size: 28, subSize: 15 });
  footnote(b, 'Example: a made-up system');
  // boundaries: region ⊃ cluster ⊃ namespace
  b.group({ x: 64, y: 248, w: 916, h: 660, fill: 'rgba(251,191,36,.04)', edge: '#FBBF24', dash: 'dashed', width: 1.5, radius: 8, name: 'Cloud region · eu-west-1', nameColor: '#FBBF24', nameSize: 12 });
  b.surface(64, 248, 916, 660, '#05070F');
  b.group({ x: 88, y: 408, w: 868, h: 344, fill: 'rgba(50,108,229,.08)', edge: '#326CE5', width: 1.5, radius: 8, name: 'Kubernetes cluster', nameColor: '#93B4F5', nameSize: 12, icon: { html: glyph('cluster', 16, '#93B4F5'), size: 16 } });
  b.surface(88, 408, 868, 344, '#0A1022');
  b.group({ x: 112, y: 564, w: 820, h: 156, edge: '#94A3B8', dash: 'dashed', width: 1, radius: 6, name: 'namespace: prod', nameColor: '#94A3B8', nameSize: 12, nameAt: [808, 572] });
  const cw = 184, ch = 64;
  const X = [136, 426, 716, 760];
  const cx = (i) => X[i] + cw / 2;
  const card = (id, i, y, cat, icon, name, sub, o = {}) => b.card({ id, x: X[i], y, w: cw, h: ch, cat, icon, name, sub, ...o });
  card('dns', 0, 160, 'edge', 'dns', 'DNS', 'app.example.com');
  card('users', 1, 160, 'client', 'users', 'Users', 'Browsers, apps');
  card('ci', 3, 160, 'external', 'ci-cd', 'CI/CD', 'Builds on merge');
  card('lb', 1, 300, 'edge', 'load-balancer', 'Load balancer', 'Cloud L7');
  card('reg', 3, 300, 'data', 'registry', 'Image registry', 'Managed');
  card('ing', 1, 460, 'edge', 'k8s-ingress', 'Ingress', 'ingress-nginx');
  card('web', 0, 624, 'compute', 'k8s-deployment', 'web', 'Deployment × 3', { stack: true });
  card('api', 1, 624, 'compute', 'k8s-deployment', 'api', 'Deployment × 4', { stack: true });
  card('worker', 2, 624, 'compute', 'k8s-deployment', 'worker', 'Deployment × 2', { stack: true });
  card('redis', 0, 812, 'data', 'cache', 'Redis', 'Managed cache');
  card('pg', 1, 812, 'data', 'database', 'PostgreSQL', 'Managed, HA');
  card('s3', 2, 812, 'data', 'object-storage', 'Object storage', 'Uploads, exports');

  b.arrow({ from: ['users', 'l'], to: ['dns', 'r'], label: { text: 'resolve' } });
  b.arrow({ from: ['users', 'b'], to: ['lb', 't'], main: true, label: { step: 1, text: 'HTTPS', side: 'right', t: 0.66 } });
  b.arrow({ from: ['ci', 'b'], to: ['reg', 't'], label: { step: 6, text: 'push image', side: 'left', t: 0.66 } });
  b.arrow({ from: ['reg', 'b'], to: [cx(3), 407], dashed: true, aria: ['Image registry', 'the cluster', 'From Image registry to the cluster: nodes pull images'], label: { text: 'pull images', side: 'right' } });
  b.arrow({ from: ['lb', 'b'], to: ['ing', 't'], main: true, label: { step: 2, text: 'HTTP', side: 'right', at: [cx(1) + 46, 434] } });
  b.arrow({ from: ['ing', 'l'], to: ['web', 't'], label: { step: 3, text: '/', seg: 0 } });
  b.arrow({ from: ['ing', 'b'], to: ['api', 't'], main: true, label: { step: 3, text: '/api', side: 'right', at: [cx(1) + 42, 594] } });
  b.arrow({ from: ['web', 'r'], to: ['api', 'l'], label: { text: 'REST' } });
  b.arrow({ from: ['api', 'r'], to: ['worker', 'l'], dashed: true, label: { step: 5, text: 'jobs', at: [675, 636] } });
  b.arrow({ from: ['web', 'b'], to: ['redis', 't'], label: { text: 'sessions', side: 'right', at: [cx(0) + 44, 782] } });
  b.arrow({ from: ['api', 'b'], to: ['pg', 't'], main: true, label: { step: 4, text: 'SQL', side: 'right', at: [cx(1) + 40, 782] } });
  b.arrow({ from: ['worker', 'b'], to: ['s3', 't'], label: { text: 'files', side: 'right', at: [cx(2) + 34, 782] } });

  stepList(b, {
    x: 1032, y: 248, w: 504, h: 244, cols: 1, gap: 10, rowH: 20, size: 13.5,
    steps: [
      [1, 'Users resolve the name, then call the cloud load balancer over HTTPS.'],
      [2, 'It forwards to the ingress controller in the cluster.'],
      [3, 'Ingress routes / to web and /api to api.'],
      [4, 'api reads and writes the managed PostgreSQL.'],
      [5, 'Slow work goes to the workers as jobs.'],
      [6, 'CI builds an image on merge and pushes it; nodes pull it on rollout.'],
    ],
  });
  const row = (k, v) => `<div style="display: grid; grid-template-columns: 132px 1fr; column-gap: 12px"><span style="color: #94A3B8">${esc(k)}</span><span>${esc(v)}</span></div>`;
  b.block('front', { x: 1032, y: 548, w: 504, h: 160, css: 'padding: 14px 16px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; background: #0F172A; border: 1px solid #1E293B; border-radius: 10px; font-size: 13px; line-height: 18px; color: #CBD5E1', html: `<div style="font-size: 12px; font-weight: 700; line-height: 14px; letter-spacing: 0.08em; text-transform: uppercase; color: #94A3B8">Where it runs</div>${row('In the cluster', 'web, api and worker, in namespace prod')}${row('Managed', 'load balancer, PostgreSQL, Redis, object storage, image registry')}${row('Outside', 'DNS, CI/CD')}`, what: 'where it runs' });
  legend(b, {
    x: 1032, y: 732, w: 504, h: 176, cols: 3, bg: '#0F172A', border: '1px solid #1E293B', headColor: '#94A3B8', color: '#CBD5E1',
    items: [
      ...['client', 'edge', 'compute', 'data', 'external'].map((c) => ({ swatch: { fill: `linear-gradient(${st.cat[c][0]}, ${st.cat[c][0]}), #0F172A`, edge: st.cat[c][1] }, text: CAT_NAMES[c] })),
      { swatch: { fill: 'rgba(251,191,36,.04)', edge: '#FBBF24', dash: 'dashed', radius: 3 }, text: 'Region' },
      { swatch: { fill: 'rgba(50,108,229,.08)', edge: '#326CE5', radius: 3 }, text: 'Cluster' },
      { swatch: { fill: 'none', edge: '#94A3B8', dash: 'dashed', width: 1, radius: 3 }, text: 'Namespace' },
      { badge: 1, text: 'Step' },
      { line: { color: st.accent, width: 2.5 }, text: 'Request' },
      { line: { color: st.arrow, width: 1.5 }, text: 'Call' },
      { line: { color: st.arrow, width: 1.5, dash: '4 4' }, text: 'Async' },
    ],
  });
  return b;
}
