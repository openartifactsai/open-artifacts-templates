/*
 * arch.js: draws and runs the architecture diagrams written in index.html.
 *
 * Write the diagram in index.html only (see the comments there): nodes on a grid, groups over grid areas, links
 * between node ids. This file places the cards, routes every link as right-angled lines through the gaps between
 * them, puts each label where it reads, builds the legend, and runs the hover tracing, the step player and the style
 * switcher. It needs no network: icons come from icons.svg beside the page.
 */
(() => {
  'use strict';

  const STYLES = ['clean', 'dark', 'cloud', 'c4', 'sketch', 'mono'];
  const CATEGORIES = ['client', 'edge', 'compute', 'data', 'messaging', 'ai', 'security', 'observability', 'external'];
  const LINK_KINDS = ['sync', 'async', 'stream'];
  const CHANGES = ['added', 'changed', 'removed'];

  const WORDS = {
    en: {
      style: 'Style',
      styles: { clean: 'Clean', dark: 'Dark', cloud: 'Cloud', c4: 'C4', sketch: 'Sketch', mono: 'Mono' },
      cats: {
        client: 'Client', edge: 'Edge', compute: 'Compute', data: 'Data', messaging: 'Messaging', ai: 'AI',
        security: 'Security', observability: 'Observability', external: 'External',
      },
      c4: { person: 'Person', system: 'Software system', container: 'Container', component: 'Component', external: 'External system' },
      lines: { sync: 'Call', async: 'Async / event', stream: 'Stream', main: 'Main path', both: 'Two-way', assumed: 'Inferred link' },
      change: { added: 'Added', changed: 'Changed', removed: 'Removed' }, gone: ' (removed)', assumed: 'inferred',
      prev: 'Previous step', next: 'Next step', play: 'Play', pause: 'Pause', all: 'Show all',
      step: 'Step', of: 'of',
      hint: 'Hover or tab to a part to trace its connections, or step through the flow.',
      connections: 'Connections', legend: 'Legend', to: 'to', from: 'from',
      swipe: 'Scroll sideways to see the whole diagram',
    },
    zh: {
      style: '样式',
      styles: { clean: '清爽', dark: '暗色', cloud: '云厂商', c4: 'C4', sketch: '手绘', mono: '黑白' },
      cats: {
        client: '客户端', edge: '接入', compute: '计算', data: '数据', messaging: '消息', ai: 'AI',
        security: '安全', observability: '可观测', external: '外部',
      },
      c4: { person: '人', system: '软件系统', container: '容器', component: '组件', external: '外部系统' },
      lines: { sync: '同步调用', async: '异步 / 事件', stream: '数据流', main: '主路径', both: '双向', assumed: '推断的连线' },
      change: { added: '新增', changed: '有改动', removed: '已移除' }, gone: '（已移除）', assumed: '推断',
      prev: '上一步', next: '下一步', play: '播放', pause: '暂停', all: '看全图',
      step: '第', of: '/',
      hint: '把鼠标移到（或用 Tab 选中）一个组件，看它连着谁；或者一步步播放流程。',
      connections: '连线', legend: '图例', to: '到', from: '来自',
      swipe: '左右滑动查看全图',
    },
  };
  const LANG = /^zh/i.test(document.documentElement.lang || '') ? 'zh' : 'en';
  const T = WORDS[LANG];
  const stepLabel = (key, n, total) => (LANG === 'zh' ? `第 ${key} 步 · ${n}/${total}` : `Step ${key} · ${n} of ${total}`);
  const stepName = (key) => (LANG === 'zh' ? `第 ${key} 步` : `Step ${key}`);
  /** An aside after a name: " (HTTPS)", or full-width "（HTTPS）" in Chinese. */
  const paren = (text) => (LANG === 'zh' ? `（${text}）` : ` (${text})`);

  const fail = (msg) => console.error(`arch: ${msg}`);

  // ---------------------------------------------------------------- style

  const html = document.documentElement;
  const DEFAULT_STYLE = STYLES.includes(html.dataset.style) ? html.dataset.style : 'clean';
  const STORE = `arch-style:${location.pathname}`;
  const hot = window.openArtifacts?.hot;

  function storedStyle() {
    try {
      const [forDefault, chosen] = String(localStorage.getItem(STORE) || '').split('>');
      // A choice made when the page had another default is dropped: the author has changed the page since.
      return forDefault === DEFAULT_STYLE && STYLES.includes(chosen) ? chosen : null;
    } catch {
      return null;
    }
  }
  function storeStyle(name) {
    try {
      if (name === DEFAULT_STYLE) localStorage.removeItem(STORE);
      else localStorage.setItem(STORE, `${DEFAULT_STYLE}>${name}`);
    } catch {}
  }

  let style = DEFAULT_STYLE;
  function setStyle(name, { save = true } = {}) {
    if (!STYLES.includes(name)) return;
    style = name;
    html.dataset.style = name;
    if (save) storeStyle(name);
    for (const b of document.querySelectorAll('[data-arch-styles] button')) b.setAttribute('aria-pressed', String(b.dataset.style === name));
    for (const d of diagrams) d.layout();
  }

  function buildStyleSwitch(box) {
    const only = (box.dataset.styles || '').split(/[\s,]+/).filter((s) => STYLES.includes(s));
    const list = only.length ? only : STYLES;
    box.replaceChildren();
    box.setAttribute('role', 'group');
    if (!box.hasAttribute('aria-label')) box.setAttribute('aria-label', T.style);
    for (const name of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.style = name;
      b.textContent = T.styles[name];
      b.setAttribute('aria-pressed', String(name === style));
      b.addEventListener('click', () => setStyle(name));
      box.append(b);
    }
  }

  // ---------------------------------------------------------------- icons

  const icons = new Map(); // id -> { tile: boolean }
  let iconsReady = false;

  async function loadIcons() {
    try {
      const res = await fetch('icons.svg');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
      const sprite = doc.documentElement;
      if (sprite.nodeName !== 'svg') throw new Error('not an SVG file');
      const holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      holder.setAttribute('aria-hidden', 'true');
      holder.setAttribute('class', 'arch-sprite');
      holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      for (const symbol of sprite.querySelectorAll('symbol[id]')) {
        const box = (symbol.getAttribute('viewBox') || '0 0 24 24').split(/[\s,]+/).map(Number);
        icons.set(symbol.id, { tile: (box[2] || 24) > 32 });
        holder.append(document.importNode(symbol, true));
      }
      const defs = sprite.querySelector('defs');
      if (defs) holder.prepend(document.importNode(defs, true));
      document.body.prepend(holder);
    } catch (error) {
      fail(`icons.svg could not be read (${error.message}): cards show without icons.`);
    }
    iconsReady = true;
    for (const d of diagrams) d.refreshIcons();
  }

  function iconSvg(id, cls) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${id}`);
    svg.append(use);
    return svg;
  }

  // ---------------------------------------------------------------- small helpers

  const nums = (v) => String(v ?? '').split(/[\s,/]+/).filter(Boolean).map(Number);
  const overlaps = (a, b, pad = 0) => a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad;
  const grow = (r, d) => ({ l: r.l - d, t: r.t - d, r: r.r + d, b: r.b + d });
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const svgEl = (tag, attrs = {}) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };
  const cssNum = (cs, name, fallback) => {
    const v = parseFloat(cs.getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };
  const naturalKey = (k) => String(k).replace(/\d+/g, (d) => d.padStart(4, '0'));

  /** A binary heap of [cost, id] pairs. */
  class Heap {
    constructor() { this.a = []; }
    get size() { return this.a.length; }
    push(c, id) {
      const a = this.a;
      a.push([c, id]);
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[p][0] <= a[i][0]) break;
        [a[p], a[i]] = [a[i], a[p]];
        i = p;
      }
    }
    pop() {
      const a = this.a;
      const top = a[0];
      const last = a.pop();
      if (a.length) {
        a[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1;
          let m = i;
          if (l < a.length && a[l][0] < a[m][0]) m = l;
          if (r < a.length && a[r][0] < a[m][0]) m = r;
          if (m === i) break;
          [a[m], a[i]] = [a[i], a[m]];
          i = m;
        }
      }
      return top;
    }
  }

  // ---------------------------------------------------------------- routing

  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // right, down, left, up
  const SIDE_DIR = { right: 0, bottom: 1, left: 2, top: 3 };
  const BEND = 34;
  const CLEAR = 12; // how far a line keeps from a card
  const PILL_SIDE = 5; // how far a label set beside its line keeps from it

  function uniqSorted(values) {
    const out = [];
    for (const v of values.filter(Number.isFinite).sort((a, b) => a - b)) if (!out.length || v - out[out.length - 1] > 1.5) out.push(v);
    return out;
  }

  function buildLattice(xs, ys, obstacles) {
    const nx = xs.length, ny = ys.length;
    const pt = new Uint8Array(nx * ny), h = new Uint8Array(nx * ny), v = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const x = xs[i], y = ys[j], k = j * nx + i;
        for (const o of obstacles) {
          if (x > o.l && x < o.r && y > o.t && y < o.b) pt[k] = 1;
          if (i + 1 < nx && y > o.t && y < o.b && xs[i + 1] > o.l && x < o.r) h[k] = 1;
          if (j + 1 < ny && x > o.l && x < o.r && ys[j + 1] > o.t && y < o.b) v[k] = 1;
        }
      }
    }
    const index = (list, value) => {
      for (let i = 0; i < list.length; i++) if (Math.abs(list[i] - value) < 1.6) return i;
      return -1;
    };
    return { xs, ys, nx, ny, pt, h, v, obstacles, ix: (x) => index(xs, x), iy: (y) => index(ys, y) };
  }

  /** The ways a link can leave (or reach) a card or group: a side, a point on it, and the first lattice point outside it. */
  function ports(L, node, other, sides, inward) {
    // Lines meet the card's own edge; in the cloud style, the tile's sides rather than the caption's, while the
    // outside lattice point clears the whole card's obstacle box so a tile's left/right port is never blocked by its own caption.
    const r = node.portBox || node.box, outer = node.box, out = [];
    for (const side of sides) {
      const vertical = side === 'top' || side === 'bottom';
      const centre = vertical ? node.cx : node.cy;
      const lo = vertical ? r.l + 14 : r.t + 12, hi = vertical ? r.r - 14 : r.b - 12;
      const proj = vertical ? other.cx : other.cy;
      const at = [centre];
      if (proj > lo && proj < hi && Math.abs(proj - centre) > 2) at.unshift(proj);
      for (const c of at) {
        let i, j, p;
        if (vertical) {
          i = L.ix(c);
          if (i < 0) continue;
          if (side === 'bottom') {
            j = L.ys.findIndex((y) => y >= outer.b + CLEAR - 0.5);
            p = { x: c, y: r.b };
          } else {
            j = -1;
            for (let k = L.ny - 1; k >= 0; k--) if (L.ys[k] <= outer.t - CLEAR + 0.5) { j = k; break; }
            p = { x: c, y: r.t };
          }
        } else {
          j = L.iy(c);
          if (j < 0) continue;
          if (side === 'right') {
            i = L.xs.findIndex((x) => x >= outer.r + CLEAR - 0.5);
            p = { x: r.r, y: c };
          } else {
            i = -1;
            for (let k = L.nx - 1; k >= 0; k--) if (L.xs[k] <= outer.l - CLEAR + 0.5) { i = k; break; }
            p = { x: r.l, y: c };
          }
        }
        if (i < 0 || j < 0 || L.pt[j * L.nx + i]) continue;
        const q = { x: L.xs[i], y: L.ys[j] };
        const stub = { l: Math.min(p.x, q.x), r: Math.max(p.x, q.x), t: Math.min(p.y, q.y), b: Math.max(p.y, q.y) };
        if (L.obstacles.some((o) => o.node !== node && !(node.isGroup && node.members?.includes(o.node)) && o.l < stub.r && o.r > stub.l && o.t < stub.b && o.b > stub.t)) continue;
        const dir = inward ? (SIDE_DIR[side] + 2) % 4 : SIDE_DIR[side];
        const len = Math.abs(p.x - q.x) + Math.abs(p.y - q.y);
        out.push({ side, i, j, p, dir, len, proj: c !== centre });
      }
    }
    return out;
  }

  function sidePenalty(side, a, b, prefer) {
    const dx = b.cx - a.cx, dy = b.cy - a.cy;
    const normal = { right: [1, 0], left: [-1, 0], bottom: [0, 1], top: [0, -1] }[side];
    let p = 0;
    if (normal[0] * dx + normal[1] * dy < -1) p += 90; // facing away from the other card
    const vertical = side === 'top' || side === 'bottom';
    if (prefer === 'v' && !vertical) p += 26;
    if (prefer === 'h' && vertical) p += 26;
    return p;
  }

  function route(L, link, usage) {
    const a = link.a, b = link.b;
    const prefer = link.prefer;
    const allSides = ['top', 'right', 'bottom', 'left'];
    const exits = ports(L, a, b, link.exit ? [link.exit] : allSides, false);
    const enters = ports(L, b, a, link.enter ? [link.enter] : allSides, true);
    if (!exits.length || !enters.length) return null;

    const N = L.nx * L.ny * 4;
    const dist = new Float64Array(N + enters.length).fill(Infinity);
    const prev = new Int32Array(N + enters.length).fill(-1);
    const startOf = new Map();
    const heap = new Heap();
    for (const s of exits) {
      const id = ((s.j * L.nx + s.i) << 2) | s.dir;
      const c = s.len + sidePenalty(s.side, a, b, prefer) + (s.proj ? -4 : 0);
      if (c < dist[id]) {
        dist[id] = c;
        startOf.set(id, s);
        heap.push(c, id);
      }
    }
    const goals = new Map();
    enters.forEach((g, n) => {
      const key = g.j * L.nx + g.i;
      if (!goals.has(key)) goals.set(key, []);
      goals.get(key).push({ g, n, extra: g.len + sidePenalty(g.side, b, a, prefer) + (g.proj ? -4 : 0) });
    });

    let found = -1;
    while (heap.size) {
      const [c, id] = heap.pop();
      if (c > dist[id]) continue;
      if (id >= N) {
        found = id;
        break;
      }
      const cell = id >> 2, d = id & 3;
      const i = cell % L.nx, j = (cell / L.nx) | 0;
      const here = goals.get(cell);
      if (here) {
        for (const { g, n, extra } of here) {
          if (d === (g.dir + 2) % 4) continue;
          const total = c + extra + (d !== g.dir ? BEND : 0);
          if (total < dist[N + n]) {
            dist[N + n] = total;
            prev[N + n] = id;
            heap.push(total, N + n);
          }
        }
      }
      for (let nd = 0; nd < 4; nd++) {
        if (nd === (d + 2) % 4) continue;
        const ni = i + DIRS[nd][0], nj = j + DIRS[nd][1];
        if (ni < 0 || nj < 0 || ni >= L.nx || nj >= L.ny) continue;
        let blocked;
        if (nd === 0) blocked = L.h[j * L.nx + i];
        else if (nd === 2) blocked = L.h[j * L.nx + ni];
        else if (nd === 1) blocked = L.v[j * L.nx + i];
        else blocked = L.v[nj * L.nx + i];
        if (blocked || L.pt[nj * L.nx + ni]) continue;
        const len = Math.abs(L.xs[ni] - L.xs[i]) + Math.abs(L.ys[nj] - L.ys[j]);
        const edgeKey = nd % 2 ? `v${i},${Math.min(j, nj)}` : `h${Math.min(i, ni)},${j}`;
        const used = usage.get(edgeKey) || 0;
        // Crossing a line already drawn costs a little, so lines cross only where that saves a detour.
        const crossed = usage.get(`${nd % 2 ? 'h' : 'v'}@${ni},${nj}`) || 0;
        const nc = c + len + (nd !== d ? BEND : 0) + used * 16 + crossed * 28;
        const nid = ((nj * L.nx + ni) << 2) | nd;
        if (nc < dist[nid]) {
          dist[nid] = nc;
          prev[nid] = id;
          heap.push(nc, nid);
        }
      }
    }
    if (found < 0) return null;

    const goal = enters[found - N];
    const cells = [];
    let id = prev[found];
    while (id >= 0) {
      cells.push(id);
      if (startOf.has(id) && prev[id] < 0) break;
      id = prev[id];
    }
    cells.reverse();
    const start = startOf.get(cells[0]);
    const pts = [start.p];
    for (let k = 0; k < cells.length; k++) {
      const cell = cells[k] >> 2;
      const i = cell % L.nx, j = (cell / L.nx) | 0;
      pts.push({ x: L.xs[i], y: L.ys[j] });
      if (k > 0) {
        const pc = cells[k - 1] >> 2;
        const pi = pc % L.nx, pj = (pc / L.nx) | 0;
        const key = pi !== i ? `h${Math.min(pi, i)},${j}` : `v${i},${Math.min(pj, j)}`;
        usage.set(key, (usage.get(key) || 0) + 1);
        for (const [x, y] of [[pi, pj], [i, j]]) {
          const at = `${pi !== i ? 'h' : 'v'}@${x},${y}`;
          usage.set(at, (usage.get(at) || 0) + 1);
        }
      }
    }
    pts.push(goal.p);
    return { pts: simplify(pts), exit: start.side, enter: goal.side };
  }

  function simplify(pts) {
    const out = [];
    for (const p of pts) {
      if (out.length && Math.abs(out[out.length - 1].x - p.x) < 0.5 && Math.abs(out[out.length - 1].y - p.y) < 0.5) continue;
      out.push({ x: p.x, y: p.y });
      while (out.length >= 3) {
        const [p0, p1, p2] = out.slice(-3);
        const collinear = (Math.abs(p0.x - p1.x) < 0.5 && Math.abs(p1.x - p2.x) < 0.5) || (Math.abs(p0.y - p1.y) < 0.5 && Math.abs(p1.y - p2.y) < 0.5);
        if (!collinear) break;
        out.splice(out.length - 2, 1);
      }
    }
    return out;
  }

  /**
   * Spreads links that share a stretch of the same channel side by side, so each stays a line of its own. `room(ri, k)`
   * gives, for a stretch that ends on a card, how far across it may move and still meet that card ({ lo, hi }).
   */
  function nudge(routes, spacing, pairOf, room = () => null) {
    const groups = new Map();
    routes.forEach((r, ri) => {
      if (!r) return;
      for (let k = 0; k < r.pts.length - 1; k++) {
        const a = r.pts[k], b = r.pts[k + 1];
        const vert = Math.abs(a.x - b.x) < 0.5;
        const c = vert ? a.x : a.y;
        const lo = vert ? Math.min(a.y, b.y) : Math.min(a.x, b.x);
        const hi = vert ? Math.max(a.y, b.y) : Math.max(a.x, b.x);
        const key = `${vert ? 'v' : 'h'}${Math.round(c)}`;
        if (!groups.has(key)) groups.set(key, []);
        // Where the line comes from and goes to, for ordering the tracks so they do not cross.
        const before = k > 0 ? r.pts[k - 1] : null, after = k + 2 < r.pts.length ? r.pts[k + 2] : null;
        groups.get(key).push({ ri, k, vert, lo, hi, before, after });
      }
    });
    const moves = [];
    for (const segs of groups.values()) {
      if (segs.length < 2) continue;
      segs.sort((s, t) => s.lo - t.lo);
      // Clusters of segments that overlap, from different links.
      let cluster = [], end = -Infinity;
      const flush = () => {
        if (new Set(cluster.map((s) => s.ri)).size > 1) assign(cluster);
        cluster = [];
      };
      for (const s of segs) {
        if (s.lo >= end - 1) {
          flush();
          end = s.hi;
        } else end = Math.max(end, s.hi);
        cluster.push(s);
      }
      flush();
    }
    function sideOf(s) {
      // -1 when the segment's ends lead to the low side of the channel, +1 to the high side.
      const coord = (p) => (s.vert ? p.x : p.y);
      const base = coord(routes[s.ri].pts[s.k]);
      const ends = [s.before, s.after].filter(Boolean).map((p) => Math.sign(coord(p) - base));
      return ends.reduce((a, b) => a + b, 0);
    }
    function assign(cluster) {
      cluster.sort((s, t) => sideOf(s) - sideOf(t) || s.lo - t.lo);
      const tracks = [];
      for (const s of cluster) {
        let t = 0;
        while (tracks[t] && tracks[t].some((o) => o.lo < s.hi - 1 && o.hi > s.lo + 1)) t++;
        (tracks[t] ||= []).push(s);
        s.track = t;
      }
      const n = tracks.length;
      // Two links between the same two cards (a request and its reply) sit far enough apart for a label each.
      const pairs = cluster.map((s) => pairOf(s.ri));
      const twins = pairs.some((p, i) => pairs.indexOf(p) !== i && cluster[pairs.indexOf(p)].ri !== cluster[i].ri);
      let gap = twins ? Math.max(spacing, 24) : spacing;
      // Lines that meet a card spread no wider than its side: past it they would end in the air.
      for (const s of cluster) {
        const r = room(s.ri, s.k), t = s.track - (n - 1) / 2;
        if (!r || !t) continue;
        const c = s.vert ? routes[s.ri].pts[s.k].x : routes[s.ri].pts[s.k].y;
        gap = Math.min(gap, Math.max(5, (t > 0 ? r.hi - c : c - r.lo) / Math.abs(t)));
      }
      for (const s of cluster) moves.push({ s, off: (s.track - (n - 1) / 2) * gap });
    }
    for (const { s, off } of moves) {
      const pts = routes[s.ri].pts;
      for (const p of [pts[s.k], pts[s.k + 1]]) {
        if (s.vert) p.x += off;
        else p.y += off;
      }
    }
  }

  function pathData(pts, radius) {
    if (pts.length < 2) return '';
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let k = 1; k < pts.length - 1; k++) {
      const p0 = pts[k - 1], p1 = pts[k], p2 = pts[k + 1];
      const l1 = Math.hypot(p1.x - p0.x, p1.y - p0.y), l2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const r = Math.min(radius, l1 / 2, l2 / 2);
      if (r < 1) {
        d += `L${p1.x},${p1.y}`;
        continue;
      }
      const a = { x: p1.x - ((p1.x - p0.x) / l1) * r, y: p1.y - ((p1.y - p0.y) / l1) * r };
      const b = { x: p1.x + ((p2.x - p1.x) / l2) * r, y: p1.y + ((p2.y - p1.y) / l2) * r };
      d += `L${a.x},${a.y}Q${p1.x},${p1.y} ${b.x},${b.y}`;
    }
    const last = pts[pts.length - 1];
    return `${d}L${last.x},${last.y}`;
  }

  function segmentsOf(pts) {
    const out = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1];
      out.push({ k, a, b, vert: Math.abs(a.x - b.x) < 0.5, len: Math.abs(a.x - b.x) + Math.abs(a.y - b.y) });
    }
    return out;
  }

  function crossesRect(seg, r) {
    const l = Math.min(seg.a.x, seg.b.x), rr = Math.max(seg.a.x, seg.b.x);
    const t = Math.min(seg.a.y, seg.b.y), b = Math.max(seg.a.y, seg.b.y);
    return l < r.r && rr > r.l && t < r.b && b > r.t;
  }

  // ---------------------------------------------------------------- the diagram

  const diagrams = [];
  const reported = new Set(); // layout problems already said in the console
  let uid = 0;

  class Diagram {
    constructor(root) {
      this.root = root;
      this.id = root.id || `arch-${++uid}`;
      if (!root.id) root.id = this.id;
      this.n = ++uid;
      this.sequence = root.dataset.layout === 'sequence';
      this.state = { trace: null, step: -1, playing: false };
      this.parse();
      this.build();
      this.bind();
      Object.defineProperty(root, 'arch', { value: this }); // for checking the drawing from the console
    }

    // Read what the author wrote.
    parse() {
      const root = this.root;
      this.nodes = [];
      this.byId = new Map();
      for (const e of root.querySelectorAll('.node')) {
        if (!e.id) {
          fail(`a node has no id: ${e.textContent.trim().slice(0, 40)}`);
          continue;
        }
        const [col = 1, row = 1] = nums(e.dataset.at);
        const [spanC = 1, spanR = 1] = nums(e.dataset.span);
        const cat = CATEGORIES.includes(e.dataset.cat) ? e.dataset.cat : 'compute';
        if (e.dataset.cat && !CATEGORIES.includes(e.dataset.cat)) fail(`node "${e.id}": data-cat="${e.dataset.cat}" is not one of ${CATEGORIES.join(', ')}.`);
        const change = e.dataset.change || '';
        if (change && !CHANGES.includes(change)) fail(`node "${e.id}": data-change="${change}" is not one of ${CHANGES.join(', ')}.`);
        const node = {
          el: e, id: e.id, col, row, spanC, spanR, cat, icon: e.dataset.icon || '',
          change: CHANGES.includes(change) ? change : '',
          step: e.dataset.step || '',
          chipSteps: [...e.querySelectorAll('.chip[data-step]')].map((c) => ({ el: c, step: c.dataset.step })),
          links: [],
        };
        this.nodes.push(node);
        this.byId.set(e.id, node);
      }
      this.groups = [...root.querySelectorAll('.group')].map((e) => {
        const [c1 = 1, r1 = 1, c2 = c1, r2 = r1] = nums(e.dataset.area);
        // A removed part that others replace in place: a grey dashed frame round them, its name at the bottom left.
        if (e.dataset.change && e.dataset.change !== 'removed') fail(`group "${e.dataset.label || ''}": data-change on a group can only be "removed".`);
        const removed = e.dataset.change === 'removed';
        const g = {
          el: e, id: e.id || '', isGroup: true, links: [],
          kind: removed ? 'group' : e.dataset.kind || 'boundary', label: e.dataset.label || '', icon: e.dataset.icon || '',
          removed, c1: Math.min(c1, c2), r1: Math.min(r1, r2), c2: Math.max(c1, c2), r2: Math.max(r1, r2),
        };
        g.col = g.c1; g.row = g.r1; g.spanC = g.c2 - g.c1 + 1; g.spanR = g.r2 - g.r1 + 1;
        g.members = this.nodes.filter((n) => n.col >= g.c1 && n.col + n.spanC - 1 <= g.c2 && n.row >= g.r1 && n.row + n.spanR - 1 <= g.r2);
        if (g.id) {
          if (this.byId.has(g.id)) fail(`duplicate id "${g.id}" on a group.`);
          else this.byId.set(g.id, g);
        }
        return g;
      });
      // A diagram that marks changes (compare) colours its cards by what happened to them, not by category.
      this.compare = this.nodes.some((n) => n.change) || this.groups.some((g) => g.removed);
      this.lanes = [...root.querySelectorAll('.lane')].map((e) => ({ el: e, row: +e.dataset.row || 0, col: +e.dataset.col || 0, label: e.dataset.label || '' }));
      this.links = [];
      for (const e of root.querySelectorAll('.link')) {
        const a = this.byId.get(e.dataset.from), b = this.byId.get(e.dataset.to);
        if (!a || !b) {
          fail(`link ${e.dataset.from} → ${e.dataset.to}: ${!a ? `no node or group with id "${e.dataset.from}"` : `no node or group with id "${e.dataset.to}"`}.`);
          continue;
        }
        const kind = LINK_KINDS.includes(e.dataset.kind) ? e.dataset.kind : 'sync';
        const side = (s) => (['top', 'right', 'bottom', 'left'].includes(s) ? s : null);
        const link = {
          el: e, a, b, kind, n: this.links.length,
          label: e.dataset.label || '',
          step: e.dataset.step || '',
          main: e.hasAttribute('data-main'),
          both: e.hasAttribute('data-both'),
          thick: e.hasAttribute('data-thick'),
          assumed: e.hasAttribute('data-assumed'),
          exit: side(e.dataset.exit), enter: side(e.dataset.enter),
          phase: e.dataset.phase || '',
        };
        this.links.push(link);
        a.links.push(link);
        if (b !== a) b.links.push(link);
      }
      this.cols = Math.max(+root.dataset.cols || 0, ...this.nodes.map((n) => n.col + n.spanC - 1), ...this.groups.map((g) => g.c2), 1);
      this.rows = Math.max(+root.dataset.rows || 0, ...this.nodes.map((n) => n.row + n.spanR - 1), ...this.groups.map((g) => g.r2), 1);
      // Two cards in one cell.
      const seen = new Map();
      for (const n of this.nodes) {
        for (let c = n.col; c < n.col + n.spanC; c++) {
          for (let r = n.row; r < n.row + n.spanR; r++) {
            const key = `${c},${r}`;
            if (seen.has(key) && !this.sequence) fail(`nodes "${seen.get(key)}" and "${n.id}" are both in cell ${key}.`);
            seen.set(key, n.id);
          }
        }
      }
      // Nesting depth of each group: how many other groups hold it.
      for (const g of this.groups) {
        g.depth = this.groups.filter((o) => o !== g && o.c1 <= g.c1 && o.r1 <= g.r1 && o.c2 >= g.c2 && o.r2 >= g.r2 && !(o.c1 === g.c1 && o.r1 === g.r1 && o.c2 === g.c2 && o.r2 === g.r2 && this.groups.indexOf(o) > this.groups.indexOf(g))).length;
      }
      // Steps, in the order of the step lists (or of the links when there is no list).
      const lists = [...document.querySelectorAll(`.steps[data-for="${this.id}"]`)];
      this.stepItems = new Map();
      const keys = [];
      for (const list of lists) {
        for (const li of list.querySelectorAll('li[data-step]')) {
          const key = li.dataset.step;
          if (!keys.includes(key)) keys.push(key);
          if (!this.stepItems.has(key)) this.stepItems.set(key, []);
          this.stepItems.get(key).push(li);
        }
      }
      if (!keys.length) {
        const fromParts = [
          ...this.links.map((l) => l.step),
          ...this.nodes.map((n) => n.step),
          ...this.nodes.flatMap((n) => n.chipSteps.map((c) => c.step)),
        ].filter(Boolean);
        keys.push(...[...new Set(fromParts)].sort((x, y) => naturalKey(x).localeCompare(naturalKey(y))));
      }
      for (const l of this.links) if (l.step && !keys.includes(l.step)) fail(`link ${l.a.id} → ${l.b.id} has step "${l.step}", which no step list item has.`);
      for (const n of this.nodes) {
        if (n.step && !keys.includes(n.step)) fail(`node "${n.id}" has step "${n.step}", which no step list item has.`);
        for (const c of n.chipSteps) if (!keys.includes(c.step)) fail(`chip on node "${n.id}" has step "${c.step}", which no step list item has.`);
      }
      this.steps = keys;
    }

    // Turn the author's elements into the drawing's layers, once.
    build() {
      const root = this.root;
      root.classList.add('arch');
      if (this.sequence) root.classList.add('is-sequence');
      if (this.compare) root.classList.add('is-compare');
      const scroll = el('div', 'arch-scroll');
      // On a narrow screen the drawing scrolls sideways, and says so: a fade on each edge with more beyond it, and a
      // line under the drawing (shown only while it scrolls).
      scroll.addEventListener('scroll', () => this.edges(), { passive: true });
      this.swipe = el('p', 'arch-swipe', T.swipe);
      this.swipe.setAttribute('aria-hidden', 'true');
      const stage = el('div', 'arch-stage');
      const canvas = el('div', 'arch-canvas');
      this.under = svgEl('svg', { class: 'arch-under', 'aria-hidden': 'true' });
      this.lines = svgEl('svg', { class: 'arch-lines', 'aria-hidden': 'true' });
      const defs = svgEl('defs');
      const mk = (name) => {
        const m = svgEl('marker', { id: `arch${this.n}-${name}`, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '9', markerHeight: '9', markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
        m.append(svgEl('path', { d: 'M0,0.8 L10,5 L0,9.2 Z', class: `tip tip-${name}` }));
        defs.append(m);
      };
      mk('n');
      mk('m');
      const rough = svgEl('filter', { id: `arch${this.n}-rough`, x: '-5%', y: '-5%', width: '110%', height: '110%' });
      rough.append(svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.035', numOctaves: '2', seed: String(3 + this.n), result: 'n' }));
      rough.append(svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '3.2', xChannelSelector: 'R', yChannelSelector: 'G' }));
      defs.append(rough);
      this.lines.append(defs);
      root.style.setProperty('--arch-rough', `url(#arch${this.n}-rough)`);
      this.labelsLayer = el('div', 'arch-labels');
      this.pillsLayer = el('div', 'arch-pills');
      this.nodesLayer = el('div', 'arch-nodes');
      canvas.append(this.under, this.lines, this.labelsLayer, this.nodesLayer, this.pillsLayer);
      stage.append(canvas);
      scroll.append(stage);
      this.scroll = scroll;
      this.stage = stage;
      this.canvas = canvas;

      for (const n of this.nodes) this.buildNode(n);
      for (const g of this.groups) {
        g.labelEl = el('span', `glabel kind-${g.kind}${g.removed ? ' is-removed' : ''}`);
        if (g.icon) g.labelEl.append(iconSvg(g.icon, 'gicon'));
        g.labelEl.append(el('span', 'gname', g.removed ? `${g.label}${T.gone}` : g.label));
        if (g.el.dataset.c4) g.labelEl.append(el('span', 'gc4', `[${g.el.dataset.c4}]`));
        g.labelEl.title = g.label;
        this.labelsLayer.append(g.labelEl);
      }
      for (const lane of this.lanes) {
        lane.labelEl = el('span', `lane-label ${lane.col ? 'is-col' : 'is-row'}`, lane.label);
        this.labelsLayer.append(lane.labelEl);
      }
      for (const l of this.links) {
        l.path = svgEl('path', { class: `wire k-${l.kind}${l.main ? ' main' : ''}${l.thick ? ' thick' : ''}${l.assumed ? ' assumed' : ''}` });
        l.flow = svgEl('path', { class: 'wire-flow' });
        this.lines.append(l.path, l.flow);
        if (l.label || l.step) {
          l.pill = el('span', `pill k-${l.kind}${l.main ? ' main' : ''}${l.assumed ? ' assumed' : ''}`);
          if (l.step) l.pill.append(el('b', 'badge', l.step));
          // An inferred link says so after its label, as an inferred card does after its name.
          if (l.label) l.pill.append(el('span', 'ptext', l.assumed ? `${l.label}?` : l.label));
          l.pill.addEventListener('pointerenter', () => this.traceLink(l));
          l.pill.addEventListener('pointerleave', () => this.trace(null));
          l.pill.addEventListener('click', () => l.step && this.go(this.steps.indexOf(l.step)));
          this.pillsLayer.append(l.pill);
        }
      }
      // The author's group, lane and link elements stay as data; only the drawing shows.
      for (const e of [...this.groups, ...this.lanes, ...this.links].map((x) => x.el)) e.hidden = true;

      // A text list of the connections, for screen readers.
      const sr = el('ul', 'arch-sr');
      sr.setAttribute('aria-label', T.connections);
      for (const l of this.links) sr.append(el('li', null, `${this.nameOf(l.a)} → ${this.nameOf(l.b)}${l.label ? `: ${l.label}` : ''}${l.step ? paren(stepName(l.step)) : ''}${l.assumed ? paren(T.assumed) : ''}`));
      root.append(scroll, sr);

      // The player and the legend: in the elements the page names, or right after the diagram.
      const after = root.closest('figure') || root;
      this.legendBox = document.querySelector(`[data-arch-legend="${this.id}"]`) || document.querySelector(`[data-arch-legend=""]`);
      if (!this.legendBox) {
        this.legendBox = el('div', 'arch-legend');
        after.after(this.legendBox);
      }
      this.legendBox.classList.add('arch-legend');
      this.legendBox.setAttribute('aria-label', T.legend);
      this.playerBox = document.querySelector(`[data-arch-player="${this.id}"]`) || (this.steps.length ? document.querySelector(`[data-arch-player=""]`) : null);
      if (this.steps.length) {
        if (!this.playerBox) {
          this.playerBox = el('div');
          this.legendBox.before(this.playerBox);
        }
        this.buildPlayer();
      } else if (this.playerBox) this.playerBox.hidden = true;
      this.swipe.hidden = true;
      root.after(this.swipe);
      for (const [key, items] of this.stepItems) {
        for (const li of items) {
          li.tabIndex = 0;
          li.classList.add('step-item');
          li.addEventListener('click', () => {
            this.go(this.steps.indexOf(key));
            this.reveal();
          });
          li.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              this.go(this.steps.indexOf(key));
              this.reveal();
            }
          });
          li.addEventListener('pointerenter', () => this.traceStep(key));
          li.addEventListener('pointerleave', () => this.trace(null));
        }
      }
    }

    nameOf(node) {
      if (node.isGroup) return node.label || node.id;
      return node.el.querySelector('b')?.textContent.trim() || node.id;
    }

    buildNode(n) {
      const e = n.el;
      const name = e.querySelector('b');
      if (!name) fail(`node "${n.id}" has no <b>name</b>.`);
      const small = e.querySelector('small');
      const desc = e.querySelector('p');
      const txt = el('span', 'txt');
      txt.append(...[...e.childNodes]);
      // The C4 type line: [Container: Go], from data-c4 or the role and the second line.
      const role = this.c4Role(n);
      n.c4role = role;
      e.dataset.c4role = role;
      const typeText = e.dataset.c4 ? e.dataset.c4 : role === 'person' ? T.c4.person : `${T.c4[role]}${small ? `${LANG === 'zh' ? '：' : ': '}${small.textContent.trim()}` : ''}`;
      const c4 = el('span', 'c4type', `[${typeText}]`);
      if (name) name.after(c4);
      else txt.prepend(c4);
      n.ico = el('span', 'ico');
      n.ico.setAttribute('aria-hidden', 'true');
      e.replaceChildren(n.ico, txt);
      // A removed part says so after its name; a part also marked assumed keeps its "?" before that.
      if (n.change === 'removed' && name) name.append(el('span', 'gone', `${e.hasAttribute('data-assumed') ? ' ?' : ''}${T.gone}`));
      if (e.dataset.count) e.append(el('span', 'count', `×${e.dataset.count}`));
      if (n.step) {
        n.stepBadge = el('b', 'step-badge', n.step);
        n.stepBadge.addEventListener('click', (ev) => { ev.stopPropagation(); this.go(this.steps.indexOf(n.step)); });
        e.append(n.stepBadge);
      }
      for (const c of n.chipSteps) {
        c.badge = el('b', 'step-badge', c.step);
        c.el.prepend(c.badge);
        c.el.addEventListener('click', (ev) => { ev.stopPropagation(); this.go(this.steps.indexOf(c.step)); });
        c.el.addEventListener('pointerenter', () => this.traceStep(c.step));
        c.el.addEventListener('pointerleave', () => this.trace(null));
      }
      e.tabIndex = 0;
      e.setAttribute('role', 'button');
      const label = [this.nameOf(n), n.change && n.change !== 'removed' ? T.change[n.change] : '', small?.textContent.trim(), desc?.textContent.trim()].filter(Boolean).join('. ');
      e.setAttribute('aria-label', label);
      e.dataset.cat = n.cat;
      this.nodesLayer.append(e);
      this.paintIcon(n);
    }

    c4Role(n) {
      // The type line's first word, in English or Chinese, with or without a colon after it: "Container: Go",
      // "外部系统：Stripe", "人".
      const v = (n.el.dataset.c4 || '').trim().toLowerCase();
      if (/^(person|user|actor|人|用户|使用者)/.test(v)) return 'person';
      if (/^(external|外部)/.test(v)) return 'external';
      if (/^(component|组件)/.test(v)) return 'component';
      if (/^((software )?system|(软件)?系统)/.test(v)) return 'system';
      if (/^(container|容器)/.test(v)) return 'container';
      if (n.cat === 'external') return 'external';
      if (/^users?$|person/.test(n.icon)) return 'person';
      return 'container';
    }

    paintIcon(n) {
      const id = n.icon;
      n.ico.replaceChildren();
      n.el.classList.remove('has-tile', 'no-icon');
      if (!id) {
        n.el.classList.add('no-icon');
        return;
      }
      if (iconsReady && !icons.has(id)) {
        fail(`icon "${id}" (node "${n.id}") is not in icons.svg: pick an id from reference/icon-catalog.md.`);
        n.el.classList.add('no-icon');
        return;
      }
      if (icons.get(id)?.tile) n.el.classList.add('has-tile');
      n.ico.append(iconSvg(id, 'glyph'));
    }

    refreshIcons() {
      for (const n of this.nodes) this.paintIcon(n);
      for (const g of this.groups) {
        const icon = g.labelEl.querySelector('.gicon');
        if (icon && !icons.has(g.icon)) {
          fail(`icon "${g.icon}" (group "${g.label}") is not in icons.svg.`);
          icon.remove();
        }
      }
      this.layout();
    }

    buildPlayer() {
      const box = this.playerBox;
      box.classList.add('arch-player');
      box.replaceChildren();
      const btn = (act, text, glyph) => {
        const b = el('button', `pbtn pbtn-${act}`);
        b.type = 'button';
        b.dataset.act = act;
        b.setAttribute('aria-label', text);
        b.title = text;
        b.innerHTML = glyph;
        b.addEventListener('click', () => this.act(act));
        return b;
      };
      const controls = el('div', 'pcontrols');
      this.playBtn = btn('play', T.play, '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z"/></svg>');
      controls.append(
        btn('prev', T.prev, '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 3.5 5.5 8l5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
        this.playBtn,
        btn('next', T.next, '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5 10.5 8l-5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
      );
      this.allBtn = el('button', 'pall', T.all);
      this.allBtn.type = 'button';
      this.allBtn.addEventListener('click', () => this.act('all'));
      this.counter = el('span', 'pcount');
      this.info = el('div', 'pinfo');
      this.info.setAttribute('aria-live', 'polite');
      const head = el('div', 'phead');
      head.append(controls, this.counter, this.allBtn);
      box.append(head, this.info);
      this.showInfo();
    }

    bind() {
      for (const n of this.nodes) {
        n.el.addEventListener('pointerenter', () => this.trace(n));
        n.el.addEventListener('pointerleave', () => this.trace(null));
        n.el.addEventListener('focus', () => this.trace(n));
        n.el.addEventListener('blur', () => this.trace(null));
      }
      let frame = 0;
      new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const w = this.root.clientWidth;
          if (Math.abs(w - (this.lastWidth || 0)) < 1) return;
          this.lastWidth = w;
          this.fit();
        });
      }).observe(this.root);
    }

    // ------------------------------------------------------------ layout

    metrics() {
      const cs = getComputedStyle(this.root);
      const [gx, gy] = nums(this.root.dataset.gap);
      return {
        card: +this.root.dataset.card || cssNum(cs, '--arch-card-w', 156),
        gapX: gx || cssNum(cs, '--arch-gap-x', 64),
        gapY: gy || cssNum(cs, '--arch-gap-y', 60),
        pad: cssNum(cs, '--arch-pad', 16),
        labelH: cssNum(cs, '--arch-group-label', 26),
        margin: cssNum(cs, '--arch-margin', 28),
        rail: cssNum(cs, '--arch-rail', 112),
        head: cssNum(cs, '--arch-head', 34),
        radius: cssNum(cs, '--arch-bend', 7),
        anchorIcon: cs.getPropertyValue('--arch-anchor').trim() === 'icon',
        labelAtBottom: cs.getPropertyValue('--arch-group-label-at').trim() === 'bottom',
        seqGap: cssNum(cs, '--arch-seq-gap', 46),
        groupRadius: cssNum(cs, '--arch-group-radius', 10),
      };
    }

    layout() {
      if (!this.root.isConnected) return;
      const M = this.metrics();
      this.M = M;
      let extraX = new Array(this.cols + 1).fill(0), extraY = new Array(this.rows + 1).fill(0);
      this.softUsed = new Set();
      let result;
      for (let pass = 0; pass < 8; pass++) {
        result = this.sequence ? this.layoutSequence(M) : this.layoutGrid(M, extraX, extraY, pass === 7);
        if (!result.widen) break;
        extraX = result.widen.x;
        extraY = result.widen.y;
      }
      this.extra = { x: extraX, y: extraY };
      // A label on another label or on a card is an error the author must fix; said once per style, and only once the
      // icons are in (until then a card may not have its final size).
      if (iconsReady) {
        for (const clash of this.labelClashes(result.W, result.H)) {
          const msg = `${clash} in the ${style} style: there is no room for it. Shorten the label, move a card so the line runs longer, or give the link data-exit / data-enter.`;
          if (!reported.has(msg)) {
            reported.add(msg);
            fail(msg);
          }
        }
      }
      this.W = Math.ceil(result.W);
      this.H = Math.ceil(result.H);
      this.paint();
      this.fit();
      this.legend();
      this.apply();
      this.root.classList.add('is-ready');
    }

    measureNodes(M) {
      for (const n of this.nodes) {
        n.el.style.width = `${n.w}px`;
        n.el.classList.toggle('is-bar', Boolean(M.anchorIcon && (n.spanC > 1 || n.spanR > 1)));
      }
      for (const n of this.nodes) {
        n.h = n.el.offsetHeight;
        // Cloud style: a tile with its caption under it. Lines meet the tile; labels may use the space beside it.
        const tile = M.anchorIcon && n.spanC === 1 && n.spanR === 1 && n.ico.offsetHeight;
        n.anchor = tile ? n.ico.offsetTop + n.ico.offsetHeight / 2 : n.h / 2;
        n.iconW = tile ? n.ico.offsetWidth : 0;
        const txt = n.el.querySelector('.txt');
        n.solidRel = tile
          ? [{ l: n.ico.offsetLeft, t: n.ico.offsetTop, r: n.ico.offsetLeft + n.ico.offsetWidth, b: n.ico.offsetTop + n.ico.offsetHeight },
             { l: txt.offsetLeft, t: txt.offsetTop, r: txt.offsetLeft + txt.offsetWidth, b: txt.offsetTop + txt.offsetHeight }]
          : null;
      }
    }

    layoutGrid(M, extraX, extraY, last = false) {
      const { cols, rows } = this;
      const pads = (axis) => {
        // For each grid line between cells, the space the groups that start or end there need.
        const lead = Array.from({ length: (axis === 'x' ? cols : rows) + 2 }, () => []);
        const trail = Array.from({ length: (axis === 'x' ? cols : rows) + 2 }, () => []);
        for (const g of this.groups) {
          const s = axis === 'x' ? g.c1 : g.r1, e = axis === 'x' ? g.c2 : g.r2;
          const top = axis === 'y';
          const bottom = M.labelAtBottom || g.removed;
          lead[s].push({ g, size: top && !bottom ? M.pad + M.labelH : M.pad });
          trail[e].push({ g, size: top && bottom ? M.pad + M.labelH : M.pad });
        }
        for (const list of [...lead, ...trail]) list.sort((a, b) => a.g.depth - b.g.depth);
        return { lead, trail };
      };
      const px = pads('x'), py = pads('y');
      const rowLanes = this.lanes.filter((l) => l.row), colLanes = this.lanes.filter((l) => l.col);

      // Columns: equal widths, gaps that grow with the group edges in them.
      for (const n of this.nodes) n.w = M.card;
      const colX = [], colEnd = [], chanX = [];
      let x = M.margin + (rowLanes.length ? M.rail : 0);
      chanX[0] = M.margin / 2 + (rowLanes.length ? M.rail - 6 : 0);
      for (let c = 1; c <= cols; c++) {
        if (c > 1) {
          const trailW = px.trail[c - 1].reduce((s, p) => s + p.size, 0);
          const leadW = px.lead[c].reduce((s, p) => s + p.size, 0);
          const base = M.gapX + extraX[c - 1];
          chanX[c - 1] = x + trailW + base / 2;
          x += trailW + base + leadW;
        } else x += px.lead[1].reduce((s, p) => s + p.size, 0);
        colX[c] = x;
        x += M.card;
        colEnd[c] = x;
      }
      x += px.trail[cols].reduce((s, p) => s + p.size, 0);
      chanX[cols] = x + M.margin / 2;
      const W = x + M.margin;

      // Spanned cards fill their columns; then every card's height is known.
      for (const n of this.nodes) {
        const c2 = Math.min(cols, n.col + n.spanC - 1);
        n.w = n.spanC > 1 ? colEnd[c2] - colX[n.col] : M.card;
      }
      this.measureNodes(M);

      // Rows: as tall as their tallest card.
      const rowH = [];
      for (let r = 1; r <= rows; r++) rowH[r] = Math.max(44, ...this.nodes.filter((n) => n.row === r && n.spanR === 1).map((n) => n.h));
      const rowY = [], rowEnd = [], chanY = [];
      let y = M.margin + (colLanes.length ? M.head : 0);
      chanY[0] = M.margin / 2 + (colLanes.length ? M.head - 4 : 0);
      for (let r = 1; r <= rows; r++) {
        if (r > 1) {
          const trailH = py.trail[r - 1].reduce((s, p) => s + p.size, 0);
          const leadH = py.lead[r].reduce((s, p) => s + p.size, 0);
          const base = M.gapY + extraY[r - 1];
          chanY[r - 1] = y + trailH + base / 2;
          y += trailH + base + leadH;
        } else y += py.lead[1].reduce((s, p) => s + p.size, 0);
        rowY[r] = y;
        y += rowH[r];
        rowEnd[r] = y;
      }
      y += py.trail[rows].reduce((s, p) => s + p.size, 0);
      chanY[rows] = y + M.margin / 2;
      const H = y + M.margin;

      // Place the cards.
      const cloudTop = M.anchorIcon;
      for (const n of this.nodes) {
        const c2 = Math.min(cols, n.col + n.spanC - 1), r2 = Math.min(rows, n.row + n.spanR - 1);
        const left = colX[n.col], right = colEnd[c2];
        const top = rowY[n.row], bottom = rowEnd[r2];
        n.x = left + (right - left - n.w) / 2;
        n.y = cloudTop ? top : top + (bottom - top - n.h) / 2;
        n.box = { l: n.x, t: n.y, r: n.x + n.w, b: n.y + n.h };
        n.cx = n.x + n.w / 2;
        n.cy = n.y + n.anchor;
        n.portBox = n.iconW ? { l: n.cx - n.iconW / 2, r: n.cx + n.iconW / 2, t: n.box.t, b: n.box.b } : null;
        n.solids = n.solidRel ? n.solidRel.map((r) => ({ l: n.x + r.l, t: n.y + r.t, r: n.x + r.r, b: n.y + r.b })) : [n.box];
      }

      // Groups: their edges sit in the pads of the lines they start and end on.
      const edge = (list, g) => list.filter((p) => p.g.depth >= g.depth).reduce((s, p) => s + p.size, 0);
      for (const g of this.groups) {
        g.box = {
          l: colX[g.c1] - edge(px.lead[g.c1], g),
          r: colEnd[g.c2] + edge(px.trail[g.c2], g),
          t: rowY[g.r1] - edge(py.lead[g.r1], g),
          b: rowEnd[g.r2] + edge(py.trail[g.r2], g),
        };
        g.cx = (g.box.l + g.box.r) / 2;
        g.cy = (g.box.t + g.box.b) / 2;
        g.anchor = (g.box.b - g.box.t) / 2;
      }
      // Lanes: bands across the whole grid, their names in a rail on the left (rows) or a head on top (columns).
      for (const lane of rowLanes) {
        const r = Math.min(rows, Math.max(1, lane.row));
        lane.box = { l: M.margin / 2, r: W - M.margin / 2, t: chanY[r - 1] + 4, b: chanY[r] - 4 };
        lane.labelBox = { l: lane.box.l + 10, r: lane.box.l + M.rail - 10, t: (lane.box.t + lane.box.b) / 2 - 12, b: (lane.box.t + lane.box.b) / 2 + 12 };
      }
      for (const lane of colLanes) {
        const c = Math.min(cols, Math.max(1, lane.col));
        lane.box = { l: chanX[c - 1] + 4, r: chanX[c] - 4, t: M.margin / 2, b: H - M.margin / 2 };
        lane.labelBox = { l: lane.box.l + 6, r: lane.box.r - 6, t: lane.box.t + 4, b: lane.box.t + M.head - 6 };
      }

      // Route the links through the lattice of channels.
      const obstacles = this.nodes.map((n) => ({ ...grow(n.box, CLEAR), node: n }));
      for (const lane of this.lanes) obstacles.push({ ...lane.labelBox });
      const linkedGroups = this.groups.filter((g) => g.links.length && g.box);
      const xs = [...chanX, ...colX.slice(1).map((v, i) => v + M.card / 2), ...this.nodes.map((n) => n.cx), ...linkedGroups.map((g) => g.cx)];
      const ys = [...chanY, ...this.nodes.map((n) => n.cy), ...linkedGroups.map((g) => g.cy)];
      const L = buildLattice(uniqSorted(xs), uniqSorted(ys), obstacles);
      const usage = new Map();
      const order = [...this.links].sort((p, q) => (q.step ? 1 : 0) - (p.step ? 1 : 0) || (q.main ? 1 : 0) - (p.main ? 1 : 0));
      const flow = this.root.dataset.flow === 'right' ? 'h' : 'v';
      for (const l of order) {
        const dc = Math.max(0, l.b.col - (l.a.col + l.a.spanC - 1), l.a.col - (l.b.col + l.b.spanC - 1));
        const dr = Math.max(0, l.b.row - (l.a.row + l.a.spanR - 1), l.a.row - (l.b.row + l.b.spanR - 1));
        l.prefer = dr > dc ? 'v' : dc > dr ? 'h' : flow;
        if (l.a === l.b) {
          l.route = null;
          fail(`link from "${l.a.id}" to itself: draw it as a note instead.`);
          continue;
        }
        l.route = route(L, l, usage);
        if (!l.route) {
          fail(`link ${l.a.id} → ${l.b.id} found no way around the cards: give it data-exit / data-enter, or move a card.`);
          const a = l.a, b = l.b;
          l.route = { pts: [{ x: a.cx, y: a.box.b }, { x: b.cx, y: b.box.t }] };
        }
      }
      const routes = this.links.map((l) => l.route);
      const room = (ri, k) => {
        const pts = routes[ri].pts, vert = Math.abs(pts[k].x - pts[k + 1].x) < 0.5;
        const ends = [k === 0 && this.links[ri].a, k === pts.length - 2 && this.links[ri].b].filter(Boolean);
        if (!ends.length) return null;
        let lo = -Infinity, hi = Infinity;
        for (const n of ends) {
          // A line along x meets a card's left or right side (in cloud, the tile's), one along y its top or bottom.
          const r = vert ? n.portBox || n.box : (n.solids || [n.box])[0];
          lo = Math.max(lo, (vert ? r.l : r.t) + 5);
          hi = Math.min(hi, (vert ? r.r : r.b) - 5);
        }
        return { lo, hi };
      };
      nudge(routes, 9, (i) => [this.links[i].a.id, this.links[i].b.id].sort().join('|'), room);

      // Labels on the lines, then group names where no line runs.
      const fixed = this.lanes.map((lane) => lane.labelBox);
      const res = this.placePills(M, fixed, W, H);
      // The last pass keeps what it has: the drawing must come out, and layout() reports what still clashes.
      if (res.widen.length && !last) {
        const wx = [...extraX], wy = [...extraY];
        let changed = false;
        // The most each gap needs in this pass; a gap is widened for a crossing only once.
        const wants = new Map();
        for (const need of res.widen) {
          const b = need.vert
            ? chanY.findIndex((c, i) => i > 0 && i < rows && need.mid > rowEnd[i] && need.mid < rowY[i + 1])
            : chanX.findIndex((c, i) => i > 0 && i < cols && need.mid > colEnd[i] && need.mid < colX[i + 1]);
          if (b <= 0) continue;
          const key = `${need.vert ? 'y' : 'x'}${b}`;
          const w = wants.get(key) || { vert: need.vert, b, deficit: 0, hard: false };
          w.deficit = Math.max(w.deficit, need.deficit);
          w.hard ||= !need.soft;
          wants.set(key, w);
        }
        for (const [key, w] of wants) {
          const list = w.vert ? wy : wx, cap = w.vert ? 140 : 200;
          if (list[w.b] >= cap || (!w.hard && this.softUsed.has(key))) continue;
          if (!w.hard) this.softUsed.add(key);
          list[w.b] = Math.min(cap, list[w.b] + Math.ceil(w.deficit) + 6);
          changed = true;
        }
        if (changed) return { widen: { x: wx, y: wy } };
      }
      this.placeGroupLabels(M);
      return { W, H };
    }

    placePills(M, fixed, W, H) {
      const placed = [...fixed];
      const widen = [];
      const nodeBoxes = this.nodes.flatMap((n) => (n.solids || [n.box]).map((r) => grow(r, 3)));
      const routed = this.links.filter((l) => l.route);
      const allSegs = routed.flatMap((l) => segmentsOf(l.route.pts).map((s) => ({ ...s, l })));
      const order = [...routed].sort((p, q) => (q.step ? 1 : 0) - (p.step ? 1 : 0));
      // A label is easier to read off a boundary's edge and off its title.
      const edges = this.groups.filter((g) => g.box).flatMap(({ box: g }) => [
        { a: { x: g.l, y: g.t }, b: { x: g.r, y: g.t } }, { a: { x: g.l, y: g.b }, b: { x: g.r, y: g.b } },
        { a: { x: g.l, y: g.t }, b: { x: g.l, y: g.b } }, { a: { x: g.r, y: g.t }, b: { x: g.r, y: g.b } },
      ]);
      const groupHeaders = this.groups.filter((g) => g.box && g.labelEl).map((g) => {
        const gw = g.labelEl.offsetWidth || 80, gh = g.labelEl.offsetHeight || 18;
        const top = M.labelAtBottom || g.removed ? g.box.b - 6 - gh : g.box.t + 6;
        return { l: g.box.l + 8, r: g.box.l + 12 + gw, t: top - 2, b: top + gh + 2 };
      });
      for (const l of order) {
        if (!l.pill) continue;
        const w = l.pill.offsetWidth, h = l.pill.offsetHeight;
        const segs = segmentsOf(l.route.pts);
        let best = null, bestScore = Infinity, short = null;
        for (const s of segs) {
          const need = s.vert ? h + 28 : w + 34;
          if (s.len < need) {
            if (!short || need - s.len < short.deficit || s.len > short.len) short = { deficit: need - s.len, len: s.len, vert: s.vert, mid: s.vert ? (s.a.y + s.b.y) / 2 : (s.a.x + s.b.x) / 2 };
            continue;
          }
          const lo = s.vert ? Math.min(s.a.y, s.b.y) : Math.min(s.a.x, s.b.x);
          const span = s.len - need;
          for (const t of [0.5, 0.36, 0.64, 0.22, 0.78, 0.08, 0.92]) {
            const along = lo + need / 2 + span * t;
            // On the line, or just beside it on either side. A line with another running next to it (a call and its
            // reply, drawn as two links) takes its label on its own outer side, so the two labels never meet and
            // neither covers the other line.
            for (const side of [0, -1, 1]) {
              const cx = s.vert ? s.a.x + side * (w / 2 + PILL_SIDE) : along;
              const cy = s.vert ? along : s.a.y + side * (h / 2 + PILL_SIDE);
              const box = { l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 };
              let score = Math.abs(t - 0.5) * 30 + (side ? 20 : 0);
              if (nodeBoxes.some((n) => overlaps(n, box))) continue;
              if (placed.some((p) => overlaps(p, box, 3))) score += 600;
              if (box.l < 2 || box.t < 2 || box.r > W - 2 || box.b > H - 2) score += 300; // cut off at the drawing's edge
              const end = s.k === 0 || s.k === segs.length - 1;
              if (end && segs.length > 1) score += 40;
              if (s.vert) score += 8;
              score -= Math.min(s.len, 300) * 0.05;
              for (const o of allSegs) if (o.l !== l && crossesRect(o, side ? grow(box, 2) : box)) score += 70;
              for (const e of edges) if (crossesRect(e, grow(box, 3))) score += 95;
              for (const gh of groupHeaders) if (overlaps(gh, box, 3)) score += 120;

              if (score < bestScore) {
                bestScore = score;
                best = { cx, cy, box, s };
              }
            }
          }
        }
        if (best && bestScore >= 60 && bestScore < 600) {
          // It sits across or beside another line or boundary edge: find the stretch of this link left free, and ask
          // for a wider gap so that stretch can hold the label. Widening a gap moves the line in its middle by half.
          let ask = null;
          for (const s of segs) {
            const size = s.vert ? h : w;
            const at = s.vert ? s.a.x : s.a.y, half = (s.vert ? w : h) / 2 + 2;
            const lo = (s.vert ? Math.min(s.a.y, s.b.y) : Math.min(s.a.x, s.b.x)) + 17;
            const hi = (s.vert ? Math.max(s.a.y, s.b.y) : Math.max(s.a.x, s.b.x)) - 17;
            const cuts = [];
            for (const o of allSegs) {
              if (o.l === l) continue;
              const band = s.vert ? { l: at - half, r: at + half, t: lo, b: hi } : { l: lo, r: hi, t: at - half, b: at + half };
              if (!crossesRect(o, band)) continue;
              cuts.push(s.vert ? [Math.min(o.a.y, o.b.y) - 6, Math.max(o.a.y, o.b.y) + 6] : [Math.min(o.a.x, o.b.x) - 6, Math.max(o.a.x, o.b.x) + 6]);
            }
            for (const e of edges) {
              const band = s.vert ? { l: at - half, r: at + half, t: lo, b: hi } : { l: lo, r: hi, t: at - half, b: at + half };
              if (!crossesRect(e, band)) continue;
              cuts.push(s.vert ? [Math.min(e.a.y, e.b.y) - 6, Math.max(e.a.y, e.b.y) + 6] : [Math.min(e.a.x, e.b.x) - 6, Math.max(e.a.x, e.b.x) + 6]);
            }
            cuts.sort((p, q) => p[0] - q[0]);
            let free = 0, from = lo;
            for (const [c0, c1] of cuts) { free = Math.max(free, c0 - from); from = Math.max(from, c1); }
            free = Math.max(free, hi - from);
            if (free >= size) continue;
            const deficit = Math.max(size - free + 12, 16);
            if (!ask || deficit < ask.deficit) ask = { deficit: Math.min(deficit, s.vert ? 72 : 120), vert: s.vert, mid: s.vert ? (s.a.y + s.b.y) / 2 : (s.a.x + s.b.x) / 2, soft: true };
          }
          if (ask) widen.push(ask);
        }
        if (!best || bestScore >= 600) {
          const longest = segs.reduce((m, x) => (x.len > m.len ? x : m), segs[0]);
          if (short) widen.push(short);
          else {
            // Every place that fits is taken by another label: ask for a wider gap where this one wants to sit, so its
            // stretch of line grows long enough for both. Layout says so if the gap cannot grow enough.
            const s = best ? best.s : longest;
            const mid = best ? (s.vert ? best.cy : best.cx) : s.vert ? (s.a.y + s.b.y) / 2 : (s.a.x + s.b.x) / 2;
            widen.push({ deficit: (s.vert ? h : w) + 12, vert: s.vert, mid, soft: false });
          }
          if (!best) {
            // Nothing fits: sit on the middle of the longest stretch (layout reports it if it covers something).
            const cx = (longest.a.x + longest.b.x) / 2, cy = (longest.a.y + longest.b.y) / 2;
            best = { cx, cy, box: { l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 } };
          }
        }
        l.pillAt = best;
        placed.push(best.box);
      }
      this.pillBoxes = placed;
      return { widen };
    }

    /** What the reader would see wrong with the labels as placed: one on another, on a card, or cut off. */
    labelClashes(W, H) {
      const out = [];
      const pills = this.links.filter((l) => l.pill && l.route && l.pillAt?.box);
      const solids = this.nodes.filter((n) => n.box).flatMap((n) => (n.solids || [n.box]).map((r) => ({ n, r })));
      const name = (l) => `${l.a.id} → ${l.b.id}${l.label ? ` ("${l.label}")` : ''}`;
      for (let i = 0; i < pills.length; i++) {
        const p = pills[i].pillAt.box;
        for (let j = i + 1; j < pills.length; j++) {
          if (overlaps(p, pills[j].pillAt.box, -1)) out.push(`the labels of ${name(pills[i])} and ${name(pills[j])} overlap`);
        }
        const card = solids.find(({ r }) => overlaps(p, r, -1));
        if (card) out.push(`the label of ${name(pills[i])} covers the card "${card.n.id}"`);
        const lane = this.lanes.find((ln) => ln.labelBox && overlaps(p, ln.labelBox, -1));
        if (lane) out.push(`the label of ${name(pills[i])} covers the lane name "${lane.label}"`);
        const grp = this.groups.find((g) => g.labelAt && g.labelEl && overlaps(p, { l: g.labelAt.x, t: g.labelAt.y, r: g.labelAt.x + g.labelEl.offsetWidth, b: g.labelAt.y + g.labelEl.offsetHeight }, -1));
        if (grp) out.push(`the label of ${name(pills[i])} covers the group name "${grp.label}"`);
        if (p.l < -1 || p.t < -1 || p.r > W + 1 || p.b > H + 1) out.push(`the label of ${name(pills[i])} runs past the edge of the drawing`);
      }
      return out;
    }

    placeGroupLabels(M) {
      const blockers = [...this.pillBoxes, ...this.nodes.flatMap((n) => (n.solids || [n.box]).map((r) => grow(r, 2)))];
      for (const l of this.links) {
        if (!l.route) continue;
        for (const s of segmentsOf(l.route.pts)) {
          blockers.push({ l: Math.min(s.a.x, s.b.x) - 2, r: Math.max(s.a.x, s.b.x) + 2, t: Math.min(s.a.y, s.b.y) - 2, b: Math.max(s.a.y, s.b.y) + 2 });
        }
      }
      const sorted = [...this.groups].sort((a, b) => a.depth - b.depth);
      for (const g of sorted) {
        const w = g.labelEl.offsetWidth, h = g.labelEl.offsetHeight;
        const top = M.labelAtBottom || g.removed ? g.box.b - 6 - h : g.box.t + 6;
        const maxX = g.box.r - 10 - w;
        let x = g.box.l + 10;
        for (let guard = 0; guard < 60 && x <= maxX; guard++) {
          const box = { l: x, r: x + w, t: top, b: top + h };
          const hit = blockers.find((b) => overlaps(b, box, 3));
          if (!hit) break;
          x = hit.r + 5;
        }
        if (x > maxX) x = g.box.l + 10;
        g.labelAt = { x, y: top };
        blockers.push({ l: x, r: x + w, t: top, b: top + h });
      }
    }

    layoutSequence(M) {
      const parts = [...this.nodes].sort((a, b) => a.col - b.col || this.nodes.indexOf(a) - this.nodes.indexOf(b));
      for (const n of parts) n.w = M.card;
      this.measureNodes(M);
      const headH = Math.max(...parts.map((n) => n.h), 44);
      const msgs = this.links;
      const idx = new Map(parts.map((n, i) => [n, i]));
      // Room between neighbours for the longest label that spans them.
      const gaps = new Array(parts.length).fill(M.gapX);
      for (const l of msgs) {
        if (!l.pill) continue;
        const i = idx.get(l.a), j = idx.get(l.b);
        const span = Math.abs(i - j) || 1;
        const need = l.pill.offsetWidth + 28;
        const lo = Math.min(i, j);
        const have = span * M.card + (span - 1) * M.gapX;
        if (i !== j && need > have) {
          const per = (need - have) / span;
          for (let k = lo; k < lo + span; k++) gaps[k] = Math.max(gaps[k], M.gapX + per);
        }
      }
      let x = M.margin;
      parts.forEach((n, i) => {
        n.x = x;
        n.y = M.margin;
        n.box = { l: n.x, t: n.y, r: n.x + n.w, b: n.y + n.h };
        n.cx = n.x + n.w / 2;
        n.cy = n.y + n.h / 2;
        x += M.card + gaps[i];
      });
      let W = x - gaps[parts.length - 1] + M.margin;
      let y = M.margin + headH + 34;
      this.phases = [];
      let phase = null;
      for (const l of msgs) {
        if (l.phase) {
          if (phase) phase.b = y - M.seqGap + 18;
          y += phase ? 14 : 0;
          phase = { label: l.phase, t: y - 30 };
          this.phases.push(phase);
          y += 6;
        }
        const ph = l.pill ? l.pill.offsetHeight : 0;
        l.y = y;
        const a = l.a.cx, b = l.b.cx;
        if (l.a === l.b) {
          l.route = { pts: [{ x: a, y }, { x: a + 40, y }, { x: a + 40, y: y + 20 }, { x: a + 2, y: y + 20 }] };
          if (l.pill) {
            const w = l.pill.offsetWidth;
            l.pillAt = { cx: a + 48 + w / 2, cy: y + 10 };
            W = Math.max(W, a + 52 + w + M.margin);
          }
          y += M.seqGap + 20;
        } else {
          const dir = Math.sign(b - a);
          l.route = { pts: [{ x: a + dir * 1, y }, { x: b - dir * 2, y }] };
          if (l.pill) l.pillAt = { cx: (a + b) / 2, cy: y - ph / 2 - 5 };
          y += Math.max(M.seqGap, ph + 26);
        }
      }
      if (phase) phase.b = y - M.seqGap + 20;
      for (const p of this.phases) {
        p.box = { l: M.margin / 2, r: W - M.margin / 2, t: p.t, b: p.b };
      }
      const lifeEnd = y - M.seqGap + 36;
      this.lifelines = parts.map((n) => ({ x: n.cx, t: n.box.b, b: lifeEnd }));
      for (const l of msgs) {
        if (l.pill && l.pillAt) {
          const w = l.pill.offsetWidth, h = l.pill.offsetHeight;
          l.pillAt.box = { l: l.pillAt.cx - w / 2, r: l.pillAt.cx + w / 2, t: l.pillAt.cy - h / 2, b: l.pillAt.cy + h / 2 };
        }
      }
      return { W, H: lifeEnd + M.margin };
    }

    // ------------------------------------------------------------ paint

    paint() {
      const { W, H, M } = this;
      this.canvas.style.width = `${W}px`;
      this.canvas.style.height = `${H}px`;
      for (const svg of [this.under, this.lines]) {
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.setAttribute('width', W);
        svg.setAttribute('height', H);
      }
      // Under the cards: lanes, groups, lifelines, phases.
      this.under.replaceChildren();
      const rough = style === 'sketch' ? `url(#arch${this.n}-rough)` : null;
      const under = svgEl('g', rough ? { filter: rough } : {});
      this.under.append(under);
      for (const lane of this.lanes) {
        if (!lane.box) continue;
        const b = lane.box;
        under.append(svgEl('rect', { class: `lane ${lane.col ? 'is-col' : 'is-row'}`, x: b.l, y: b.t, width: b.r - b.l, height: b.b - b.t, rx: 8 }));
        Object.assign(lane.labelEl.style, { left: `${lane.labelBox.l}px`, top: `${lane.labelBox.t}px`, width: `${lane.labelBox.r - lane.labelBox.l}px`, height: `${lane.labelBox.b - lane.labelBox.t}px`, display: '' });
      }
      for (const g of [...this.groups].sort((a, b) => a.depth - b.depth)) {
        if (!g.box) {
          g.labelEl.style.display = 'none';
          continue;
        }
        const b = g.box;
        g.rectEl = svgEl('rect', { class: `grp kind-${g.kind} depth-${Math.min(g.depth, 3)}${g.removed ? ' is-removed' : ''}`, x: b.l, y: b.t, width: b.r - b.l, height: b.b - b.t, rx: M.groupRadius });
        under.append(g.rectEl);
        g.labelEl.style.display = '';
        g.labelEl.style.left = `${g.labelAt.x}px`;
        g.labelEl.style.top = `${g.labelAt.y}px`;
        g.labelEl.style.maxWidth = `${b.r - b.l - 20}px`;
      }
      if (this.sequence) {
        for (const p of this.phases) {
          under.append(svgEl('rect', { class: 'phase', x: p.box.l, y: p.box.t, width: p.box.r - p.box.l, height: p.box.b - p.box.t, rx: 6 }));
          const t = svgEl('text', { class: 'phase-label', x: p.box.l + 10, y: p.box.t + 15 });
          t.textContent = p.label;
          under.append(t);
        }
        for (const life of this.lifelines) under.append(svgEl('line', { class: 'lifeline', x1: life.x, y1: life.t, x2: life.x, y2: life.b }));
      }
      // Cards.
      for (const n of this.nodes) {
        if (!n.box) continue;
        n.el.style.left = `${n.x}px`;
        n.el.style.top = `${n.y}px`;
      }
      // Lines and their labels.
      const lineGroup = this.lines;
      if (rough) lineGroup.setAttribute('filter', rough);
      else lineGroup.removeAttribute('filter');
      for (const l of this.links) {
        if (!l.route) {
          l.path.setAttribute('d', '');
          l.flow.setAttribute('d', '');
          if (l.pill) l.pill.style.display = 'none';
          continue;
        }
        const pts = l.route.pts.map((p) => ({ ...p }));
        // Stop just short of the card so the arrow's tip touches its edge.
        const d = pathData(pts, style === 'sketch' ? 2 : M.radius);
        l.path.setAttribute('d', d);
        l.flow.setAttribute('d', d);
        l.flow.style.setProperty('--len', `${Math.ceil(l.path.getTotalLength?.() || 400) + 24}`);
        this.setMarkers(l);
        if (l.pill && l.pillAt) {
          l.pill.style.display = '';
          l.pill.style.left = `${l.pillAt.cx}px`;
          l.pill.style.top = `${l.pillAt.cy}px`;
        }
      }
    }

    setMarkers(l, current = false) {
      const name = l.main || current ? 'm' : 'n';
      l.path.setAttribute('marker-end', `url(#arch${this.n}-${name})`);
      if (l.both) l.path.setAttribute('marker-start', `url(#arch${this.n}-${name})`);
      else l.path.removeAttribute('marker-start');
    }

    fit() {
      if (!this.W) return;
      const avail = this.root.clientWidth;
      const min = parseFloat(getComputedStyle(this.root).getPropertyValue('--arch-min-scale')) || 0.66;
      const scale = Math.max(min, Math.min(1, avail / this.W));
      this.scale = scale;
      this.canvas.style.transform = `scale(${scale})`;
      this.stage.style.width = `${this.W * scale}px`;
      this.stage.style.height = `${this.H * scale}px`;
      const scrolling = this.W * scale > avail + 1;
      this.root.classList.toggle('is-scrolling', scrolling);
      this.swipe.hidden = !scrolling;
      this.edges();
    }

    edges() {
      const s = this.scroll;
      this.root.classList.toggle('at-start', s.scrollLeft <= 2);
      this.root.classList.toggle('at-end', s.scrollLeft + s.clientWidth >= s.scrollWidth - 2);
    }

    legend() {
      const box = this.legendBox;
      if (!box) return;
      box.replaceChildren();
      const items = [];
      const add = (cls, label, attrs = {}) => {
        const item = el('span', 'litem');
        const sw = el('span', `lsw ${cls}`);
        for (const [k, v] of Object.entries(attrs)) sw.dataset[k] = v;
        item.append(sw, el('span', 'ltext', label));
        items.push(item);
      };
      const names = (() => {
        try {
          return JSON.parse(box.dataset.names || '{}');
        } catch {
          fail('data-names on the legend is not JSON.');
          return {};
        }
      })();
      if (this.compare) {
        // In a compare the colours are the changes: list the ones used, in place of categories or C4 roles.
        for (const c of CHANGES) if (this.nodes.some((n) => n.change === c) || (c === 'removed' && this.groups.some((g) => g.removed))) add('lsw-chg', names[c] || T.change[c], { change: c });
      } else if (style === 'c4') {
        const roles = ['person', 'system', 'container', 'component', 'external'].filter((r) => this.nodes.some((n) => n.c4role === r));
        for (const r of roles) add('lsw-c4', names[r] || T.c4[r], { c4role: r });
      } else if (style !== 'mono') {
        const used = CATEGORIES.filter((c) => this.nodes.some((n) => n.cat === c));
        for (const c of used) add('lsw-cat', names[c] || T.cats[c], { cat: c });
      }
      const kinds = LINK_KINDS.filter((k) => this.links.some((l) => l.kind === k && (k !== 'sync' || !l.main)));
      for (const k of kinds) add(`lsw-line k-${k}`, names[k] || T.lines[k]);
      if (this.links.some((l) => l.main)) add('lsw-line main', names.main || T.lines.main);
      if (this.links.some((l) => l.both)) add('lsw-line both', names.both || T.lines.both);
      if (this.links.some((l) => l.assumed)) add('lsw-line assumed', names.assumed || T.lines.assumed);
      box.append(...items);
      box.hidden = !items.length;
    }

    // ------------------------------------------------------------ interaction

    trace(node) {
      this.state.trace = node ? { node } : null;
      this.apply();
    }
    traceLink(l) {
      this.state.trace = { link: l };
      this.apply();
    }
    traceStep(key) {
      this.state.trace = { step: key };
      this.apply();
    }

    act(what) {
      if (what === 'prev') this.go(this.state.step <= 0 ? this.steps.length - 1 : this.state.step - 1);
      else if (what === 'next') this.go(this.state.step >= this.steps.length - 1 ? 0 : this.state.step + 1);
      else if (what === 'play') this.state.playing ? this.stop() : this.play();
      else if (what === 'all') {
        this.stop();
        this.go(-1);
      }
    }

    go(index, { keepPlaying = false } = {}) {
      if (!keepPlaying) this.stop();
      this.state.step = Math.max(-1, Math.min(this.steps.length - 1, index));
      // The line under the player shows the step's text, so the page stays where the reader put it.
      this.apply();
    }

    /**
     * A step picked in a list below the diagram lights it up there; when the diagram is out of view, bring it in (with
     * its player and legend when they fit): smoothly, or at once for a reader who asked for less motion.
     */
    reveal() {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const r = this.root.getBoundingClientRect();
      const seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (seen >= Math.min(r.height, vh) * 0.9) return;
      const fig = this.root.closest('figure');
      const target = fig && fig.getBoundingClientRect().height <= vh ? fig : this.root;
      const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: target.getBoundingClientRect().height <= vh ? 'center' : 'start' });
    }

    play() {
      if (!this.steps.length) return;
      this.state.playing = true;
      if (this.state.step >= this.steps.length - 1) this.state.step = -1;
      const tick = () => {
        if (this.state.step >= this.steps.length - 1) return this.stop();
        this.go(this.state.step + 1, { keepPlaying: true });
        this.timer = setTimeout(tick, 2200);
      };
      tick();
      this.updatePlayer();
    }

    stop() {
      clearTimeout(this.timer);
      this.state.playing = false;
      this.updatePlayer();
    }

    updatePlayer() {
      if (!this.playBtn) return;
      const playing = this.state.playing;
      this.playBtn.setAttribute('aria-label', playing ? T.pause : T.play);
      this.playBtn.title = playing ? T.pause : T.play;
      this.playBtn.innerHTML = playing
        ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5h2v9H5zM9 3.5h2v9H9z"/></svg>'
        : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z"/></svg>';
      this.playBtn.setAttribute('aria-pressed', String(playing));
    }

    showInfo() {
      if (!this.info) return;
      const tr = this.state.trace;
      const key = this.steps[this.state.step];
      this.counter.textContent = key ? stepLabel(key, this.state.step + 1, this.steps.length) : `${this.steps.length} ${LANG === 'zh' ? '步' : 'steps'}`;
      this.allBtn.hidden = this.state.step < 0;
      if (tr?.node) {
        const n = tr.node;
        const allLinks = [...n.links, ...this.groups.filter((g) => g.links.length && g.members?.includes(n)).flatMap((g) => g.links)];
        const seenLinks = [...new Set(allLinks)];
        // Its connections in the order of the steps (links without a step after them, as written).
        const at = (l) => (l.step && this.steps.includes(l.step) ? this.steps.indexOf(l.step) : this.steps.length);
        const conns = seenLinks.sort((p, q) => at(p) - at(q) || p.n - q.n).map((l) => {
          const label = l.label ? paren(`${l.label}${l.assumed ? '?' : ''}`) : '';
          const outgoing = l.a === n || (l.a.isGroup && l.a.members?.includes(n));
          return outgoing ? `→ ${this.nameOf(l.b)}${label}` : `← ${this.nameOf(l.a)}${label}`;
        });
        const desc = n.el.querySelector('.txt p')?.textContent.trim();
        this.info.replaceChildren();
        this.info.append(el('b', null, this.nameOf(n)));
        if (desc) this.info.append(document.createTextNode(` ${desc}`));
        if (conns.length) this.info.append(el('span', 'pconn', conns.join('  ·  ')));
        return;
      }
      if (key) {
        const item = this.stepItems.get(key)?.[0];
        this.info.replaceChildren();
        if (item) for (const c of item.childNodes) this.info.append(c.cloneNode(true));
        else this.info.textContent = this.links.filter((l) => l.step === key).map((l) => `${this.nameOf(l.a)} → ${this.nameOf(l.b)}${l.label ? `: ${l.label}` : ''}`).join(' · ');
        return;
      }
      this.info.textContent = T.hint;
    }

    apply() {
      const tr = this.state.trace;
      const key = this.steps[this.state.step];
      const stepIndex = (k) => this.steps.indexOf(k);
      const root = this.root;
      const onNodes = new Set(), onGroups = new Set(), onLinks = new Set();
      const markTarget = (target, nodeSet, groupSet) => {
        if (target.isGroup) {
          groupSet.add(target);
          for (const m of target.members || []) nodeSet.add(m);
        } else nodeSet.add(target);
      };
      if (tr?.node) {
        onNodes.add(tr.node);
        for (const l of tr.node.links) {
          onLinks.add(l);
          markTarget(l.a, onNodes, onGroups);
          markTarget(l.b, onNodes, onGroups);
        }
        for (const g of this.groups) {
          if (g.links.length && g.members?.includes(tr.node)) {
            onGroups.add(g);
            for (const l of g.links) {
              onLinks.add(l);
              markTarget(l.a, onNodes, onGroups);
              markTarget(l.b, onNodes, onGroups);
            }
          }
        }
      } else if (tr?.link) {
        onLinks.add(tr.link);
        markTarget(tr.link.a, onNodes, onGroups);
        markTarget(tr.link.b, onNodes, onGroups);
      } else if (tr?.step) {
        for (const l of this.links) if (l.step === tr.step) (onLinks.add(l), markTarget(l.a, onNodes, onGroups), markTarget(l.b, onNodes, onGroups));
        for (const n of this.nodes) if (n.step === tr.step || n.chipSteps.some((c) => c.step === tr.step)) onNodes.add(n);
      }
      const tracing = onNodes.size > 0 || onGroups.size > 0;
      root.classList.toggle('is-trace', tracing);
      const stepping = !tracing && key !== undefined;
      root.classList.toggle('is-step', stepping);
      const cur = new Set(), done = new Set(), curNodes = new Set(), doneNodes = new Set(), curGroups = new Set(), doneGroups = new Set();
      if (stepping) {
        const at = this.state.step;
        for (const l of this.links) {
          if (!l.step) continue;
          const i = stepIndex(l.step);
          if (i === at) (cur.add(l), markTarget(l.a, curNodes, curGroups), markTarget(l.b, curNodes, curGroups));
          else if (i >= 0 && i < at) (done.add(l), markTarget(l.a, doneNodes, doneGroups), markTarget(l.b, doneNodes, doneGroups));
        }
        for (const n of this.nodes) {
          const allN = [n.step, ...n.chipSteps.map((c) => c.step)].filter(Boolean);
          for (const sk of allN) {
            const i = stepIndex(sk);
            if (i === at) curNodes.add(n);
            else if (i >= 0 && i < at) doneNodes.add(n);
          }
        }
      }
      for (const n of this.nodes) {
        n.el.classList.toggle('on', onNodes.has(n));
        n.el.classList.toggle('cur', curNodes.has(n));
        n.el.classList.toggle('done', doneNodes.has(n) && !curNodes.has(n));
        if (n.stepBadge) n.stepBadge.classList.toggle('cur', stepping && n.step === key);
        for (const c of n.chipSteps) c.el.classList.toggle('cur', stepping && c.step === key);
      }
      for (const g of this.groups) {
        const gOn = onGroups.has(g), gCur = curGroups.has(g), gDone = doneGroups.has(g) && !gCur;
        for (const e of [g.rectEl, g.labelEl].filter(Boolean)) {
          e.classList.toggle('on', gOn);
          e.classList.toggle('cur', gCur);
          e.classList.toggle('done', gDone);
        }
      }
      for (const l of this.links) {
        const on = onLinks.has(l), c = cur.has(l), d = done.has(l);
        for (const e of [l.path, l.flow, l.pill].filter(Boolean)) {
          e.classList.toggle('on', on);
          e.classList.toggle('cur', c);
          e.classList.toggle('done', d);
        }
        this.setMarkers(l, c || (on && tracing));
      }
      for (const [k, items] of this.stepItems) {
        for (const li of items) {
          li.classList.toggle('cur', stepping && k === key);
          li.classList.toggle('done', stepping && stepIndex(k) < this.state.step);
          if (stepping && k === key) li.setAttribute('aria-current', 'step');
          else li.removeAttribute('aria-current');
        }
      }
      this.showInfo();
    }
  }

  // ---------------------------------------------------------------- start

  // What a reload keeps: the style and where each step player was.
  hot?.snapshot?.(() => ({ style, steps: Object.fromEntries(diagrams.map((d) => [d.id, d.state.step])) }));

  function start(saved = {}) {
    const initial = STYLES.includes(saved.style) ? saved.style : storedStyle() || DEFAULT_STYLE;
    style = initial;
    html.dataset.style = initial;
    for (const box of document.querySelectorAll('[data-arch-styles]')) buildStyleSwitch(box);
    for (const root of document.querySelectorAll('.arch')) {
      try {
        diagrams.push(new Diagram(root));
      } catch (error) {
        fail(`a diagram could not be drawn: ${error.message}`);
        console.error(error);
      }
    }
    for (const d of diagrams) {
      d.layout();
      const step = saved.steps?.[d.id];
      if (Number.isInteger(step) && step >= 0) d.go(step);
    }
    loadIcons();
    document.fonts?.ready.then(() => diagrams.forEach((d) => d.layout()));
    document.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      const d = diagrams.find((x) => x.steps.length && (x.root.contains(e.target) || x.playerBox?.contains(e.target))) || diagrams.find((x) => x.steps.length);
      if (!d) return;
      if (e.key === 'ArrowRight') (e.preventDefault(), d.act('next'));
      else if (e.key === 'ArrowLeft') (e.preventDefault(), d.act('prev'));
      else if (e.key === 'Escape') d.act('all');
    });
  }

  const begin = () => (hot?.ready ? hot.ready((data) => start(data || {})) : start({}));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin);
  else begin();
})();
