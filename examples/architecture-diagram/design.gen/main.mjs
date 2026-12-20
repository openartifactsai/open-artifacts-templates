// The starter's Main.dc.html: a layered scaffold in the clean style.
import { Board, titles, stepList, legend, CAT_NAMES, S } from './lib.mjs';

export function mainBoard() {
  const b = new Board({ w: 1600, h: 1000, style: 'clean', title: 'System architecture' });
  const st = S.clean;
  titles(b, { title: 'System architecture', subtitle: 'Replace with the one question this diagram answers, e.g. how a request travels from the apps to the data.' });

  // Bands: Clients, Edge, Services, Data. Cards sit on each band's centre line; the band's name is in the left rail.
  const bands = [['Clients', 152], ['Edge', 310], ['Services', 468], ['Data', 626]];
  for (const [name, top] of bands) {
    b.group({ x: 64, y: top, w: 1472, h: 144, fill: st.panel.fill, edge: st.panel.edge, radius: 12, name, upper: true, nameSize: 12, nameWeight: 700, nameAt: [88, top + 64], band: true });
    b.surface(64, top, 1472, 144, st.panel.fill);
  }
  // Columns 284 apart: an 88 px gap between cards fits a 72 px label with 8 px on each side.
  const X = [180, 464, 748, 1032, 1316], Y = [192, 350, 508, 666];
  const W = 196, H = 64;
  const cx = (col) => X[col] + W / 2;
  const card = (id, col, row, cat, icon, name, sub, extra = {}) => b.card({ id, x: X[col], y: Y[row], w: W, h: H, cat, icon, name, sub, ...extra });

  card('web', 1, 0, 'client', 'browser', 'Web app', 'Browser');
  card('mobile', 2, 0, 'client', 'mobile', 'Mobile app', 'iOS and Android');
  card('cdn', 0, 1, 'edge', 'cdn', 'CDN', 'Static files');
  b.card({ id: 'gw', x: X[1], y: Y[1], w: 440, h: H, cat: 'edge', icon: 'api-gateway', name: 'API gateway', sub: 'Routing, rate limits' });
  card('idp', 3, 1, 'security', 'identity', 'Identity provider', 'Sign-in, tokens');
  card('svcA', 1, 2, 'compute', 'server', 'Service A', 'Core API');
  card('svcB', 2, 2, 'compute', 'server', 'Service B', 'Domain service');
  card('worker', 3, 2, 'compute', 'worker', 'Worker', 'Background jobs');
  card('cache', 0, 3, 'data', 'cache', 'Cache', 'Key-value');
  card('db', 1, 3, 'data', 'database', 'Database', 'Relational');
  card('queue', 3, 3, 'messaging', 'queue', 'Queue', 'Job queue');
  card('store', 4, 3, 'data', 'object-storage', 'Object storage', 'Files, uploads');

  b.arrow({ from: ['web', 'b'], to: ['gw', 't', cx(1)], main: true, label: { text: 'HTTPS', step: 1 } });
  b.arrow({ from: ['mobile', 'b'], to: ['gw', 't', cx(2)], label: { text: 'HTTPS' } });
  b.arrow({ from: ['web', 'l'], to: ['cdn', 't'], label: { text: 'static files', seg: 0 } });
  b.arrow({ from: ['gw', 'r'], to: ['idp', 'l'], label: { text: 'verify JWT', step: 2 } });
  b.arrow({ from: ['gw', 'b', cx(1)], to: ['svcA', 't'], main: true, label: { text: 'REST', step: 3 } });
  b.arrow({ from: ['svcA', 'l'], to: ['cache', 't'], label: { text: 'read', step: 4, seg: 0 } });
  b.arrow({ from: ['svcA', 'b'], to: ['db', 't'], main: true, label: { text: 'SQL', step: 5 } });
  b.arrow({ from: ['svcA', 'r'], to: ['svcB', 'l'], label: { text: 'gRPC', step: 6 } });
  b.arrow({ from: ['svcB', 'b'], to: ['queue', 'l'], dashed: true, label: { text: 'enqueue job', step: 7, seg: 1 } });
  b.arrow({ from: ['queue', 't'], to: ['worker', 'b'], dashed: true, label: { text: 'consume' } });
  b.arrow({ from: ['worker', 'r'], to: ['store', 't'], label: { text: 'write files', seg: 0 } });

  stepList(b, {
    x: 64, y: 802, w: 1000, cols: 2,
    steps: [
      [1, 'The web and mobile apps call the API gateway over HTTPS.'],
      [2, 'The gateway checks the token with the identity provider.'],
      [3, 'It routes the request to Service A.'],
      [4, 'Service A reads from the cache first,'],
      [5, 'and from the database on a miss.'],
      [6, 'Service A calls Service B over gRPC.'],
      [7, 'Service B queues a job; the worker writes the files.'],
    ],
  });
  const cats = ['client', 'edge', 'security', 'compute', 'data', 'messaging'];
  legend(b, {
    x: 1096, y: 802, w: 440, h: 134, cols: 3,
    items: [
      ...cats.map((c) => ({ swatch: { fill: st.cat[c][0], edge: st.cat[c][1] }, text: CAT_NAMES[c] })),
      { line: { color: st.accent, width: 2.5 }, text: 'Main path' },
      { line: { color: st.arrow, width: 1.5 }, text: 'Sync call' },
      { line: { color: st.arrow, width: 1.5, dash: '4 4' }, text: 'Async' },
    ],
  });
  return b;
}
