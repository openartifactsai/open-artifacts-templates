# Single-Card 1080×1440 Render & Automated Layout QC Guide

Never rely on the canvas's zoomed-out `snapshot` alone to judge a 6–10 card deck (at ~27–45% zoom, subtle widows,
cramped bottoms, SVG label collisions, and lazy-loaded offscreen boards are invisible). Before handing over any deck,
render **every** `1080 × 1440` card individually at 1:1 resolution, run the automated DOM layout audit below, fix every
error and warning, and visually inspect the rendered PNGs.

## Zero-Dependency Render & Audit Script (Node 22+ & Chrome/Chromium)

Copy the script below to a temporary scratch path (e.g. `/tmp/xhs-qc-cards.mjs` — **never** inside the template or
artifact `project/` folder) and run:

```bash
node /tmp/xhs-qc-cards.mjs <artifact-root> /tmp/xhs-qc-out --page cards
```

Optional flags:
- `--page cards|layouts|all` — choose which canvas page to audit (default: `cards`).
- `--palette <id>` — temporarily override `palette` across all cards to verify dark mode (`obsidian`) or another theme
  without editing files.

```js
#!/usr/bin/env node
/**
 * xhs-book-cards Single-Card 1080x1440 Render & Layout Audit Tool
 * Zero external npm dependencies (requires Node 22+ and Chrome/Chromium).
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const positional = [];
let pageFilter = 'cards';
let paletteOverride = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--page' && args[i + 1]) { pageFilter = args[++i]; continue; }
  if (args[i] === '--palette' && args[i + 1]) { paletteOverride = args[++i]; continue; }
  positional.push(args[i]);
}
if (!positional[0]) {
  console.error('Usage: node xhs-qc-cards.mjs <artifact-root> [out-dir] [--page cards|layouts|all] [--palette <id>]');
  process.exit(2);
}

const artifactRoot = resolve(positional[0]);
const projectDir = existsSync(join(artifactRoot, 'project', 'canvas.json'))
  ? join(artifactRoot, 'project')
  : artifactRoot;
const outDir = resolve(positional[1] || join(tmpdir(), `xhs-qc-${Date.now()}`));
mkdirSync(outDir, { recursive: true });

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  for (const p of candidates) if (existsSync(p)) return p;
  throw new Error('Chrome/Chromium not found. Set CHROME_PATH to your browser executable.');
}

function unescapeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function lookupPath(obj, path) {
  let cur = obj;
  for (const k of path.trim().split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[k];
  }
  return cur;
}

function compileDcHtml(filePath, blobsDir) {
  const src = readFileSync(filePath, 'utf8');
  const lang = /<html[^>]*\blang=["']([^"']+)["']/i.exec(src)?.[1] || 'zh-CN';
  const title = /<title>([\s\S]*?)<\/title>/i.exec(src)?.[1] || basename(filePath);
  const dcMatch = /<x-dc>([\s\S]*?)<\/x-dc>/i.exec(src);
  if (!dcMatch) throw new Error(`Missing <x-dc> in ${filePath}`);
  let body = dcMatch[1];

  const helmetMatch = /<helmet>([\s\S]*?)<\/helmet>/i.exec(body);
  const helmet = helmetMatch ? helmetMatch[1] : '';
  if (helmetMatch) body = body.replace(helmetMatch[0], '');

  const scriptMatch = /<script\b([^>]*\bdata-dc-script\b[^>]*)>([\s\S]*?)<\/script>/i.exec(src);
  let vals = {};
  if (scriptMatch) {
    const attrs = scriptMatch[1] || '';
    const code = scriptMatch[2] || '';
    const propsRaw = /\bdata-props='([^']*)'/i.exec(attrs)?.[1] ?? /\bdata-props="([^"]*)"/i.exec(attrs)?.[1];
    const props = {};
    if (propsRaw) {
      const spec = JSON.parse(unescapeHtml(propsRaw));
      for (const [k, v] of Object.entries(spec)) {
        if (k === '$preview') continue;
        if (v && typeof v === 'object' && 'default' in v) props[k] = v.default;
      }
    }
    if (paletteOverride && 'palette' in props) props.palette = paletteOverride;
    class DCLogic {
      constructor(p) { this.props = p; this.state = {}; }
      setState(next) { Object.assign(this.state, typeof next === 'function' ? next(this.state) : next); }
      renderVals() { return {}; }
    }
    const ReactMock = { createRef: () => ({ current: null }) };
    const Comp = new Function('DCLogic', 'React', `${code}\nreturn typeof Component !== 'undefined' ? Component : null;`)(DCLogic, ReactMock);
    if (Comp) {
      const inst = new Comp(props);
      vals = (typeof inst.renderVals === 'function' ? inst.renderVals() : {}) || {};
    }
  }

  body = body.replace(/\{\{\s*([A-Za-z0-9_.$]+)\s*\}\}/g, (full, expr) => {
    const v = lookupPath(vals, expr);
    return v === undefined || v === null ? full : String(v);
  });

  if (blobsDir && existsSync(blobsDir)) {
    body = body.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => {
      const target = join(blobsDir, id);
      return existsSync(target) ? pathToFileURL(target).href : m;
    });
  }

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title>${helmet}</head><body>${body}</body></html>`;
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve: r, reject: j } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) j(new Error(msg.error.message));
        else r(msg.result);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

async function launchChrome(chromePath, userDataDir) {
  const proc = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Chrome startup timeout: ${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderr);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Chrome exited (${code}): ${stderr}`)); });
  });
  return { proc, wsUrl };
}

const AUDIT_FN = `(() => {
  const root = document.body.firstElementChild;
  if (!root) return { error: 'Missing root element' };
  const rRect = root.getBoundingClientRect();
  const W = Math.round(rRect.width), H = Math.round(rRect.height);
  const overflowY = Math.max(0, Math.round(root.scrollHeight - H));
  const overflowX = Math.max(0, Math.round(root.scrollWidth - W));
  const unresolvedHoles = [...new Set((root.innerHTML.match(/\\{\\{[^}]+\\}\\}/g) || []))];

  const directKids = [...root.children];
  const footer = directKids[directKids.length - 1];
  const footerRect = footer ? footer.getBoundingClientRect() : null;
  let footerCollision = false;
  if (footerRect && directKids.length >= 2) {
    const prev = directKids[directKids.length - 2];
    if (prev.getBoundingClientRect().bottom > footerRect.top + 1) footerCollision = true;
  }

  const columns = [];
  for (const child of directKids) {
    const cs = getComputedStyle(child);
    if (cs.display === 'flex' && cs.flexDirection === 'row' && child.children.length === 2) {
      const [left, right] = [...child.children];
      const lRect = left.getBoundingClientRect(), rRect2 = right.getBoundingClientRect();
      if (lRect.width >= 380 && lRect.width <= 520 && rRect2.width >= 380 && rRect2.width <= 520) {
        const measureCol = (col, side) => {
          const kids = [...col.children].filter((el) => getComputedStyle(el).display !== 'none');
          if (!kids.length) return { side, gapAboveBottom: null };
          const last = kids[kids.length - 1];
          const hasAutoAnchor = /margin-top\\s*:\\s*auto/i.test(last.getAttribute('style') || '');
          if (hasAutoAnchor && kids.length >= 2) {
            const above = kids[kids.length - 2];
            return { side, anchored: true, gapAboveBottom: Math.round(last.getBoundingClientRect().top - above.getBoundingClientRect().bottom) };
          }
          return { side, anchored: false, gapAboveBottom: Math.round(col.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom) };
        };
        const L = measureCol(left, 'left'), R = measureCol(right, 'right');
        const delta = (L.gapAboveBottom != null && R.gapAboveBottom != null) ? Math.abs(L.gapAboveBottom - R.gapAboveBottom) : null;
        columns.push({ left: L, right: R, delta });
      }
    }
  }

  const h2Wraps = [];
  for (const h2 of root.querySelectorAll('h2')) {
    const rect = h2.getBoundingClientRect();
    if (rect.width <= 520 && rect.width > 0) {
      const cs = getComputedStyle(h2);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
      const lines = Math.round(rect.height / lh);
      if (lines > 1) h2Wraps.push({ text: h2.textContent.trim(), lines });
    }
  }

  const widows = [];
  const cjkRe = /[\\u4e00-\\u9fff]/;
  const punctRe = /[\\s\\u3000-\\u303f\\uff00-\\uffef.,!?;:'"()\\-—·•《》“”‘’（）【】、。，！？：；]/g;
  const textBlocks = [...root.querySelectorAll('p, blockquote, div')].filter((el) => {
    if (el.tagName === 'DIV') {
      const hasBlockKid = [...el.children].some((c) => ['DIV','P','H1','H2','H3','SVG','BLOCKQUOTE'].includes(c.tagName));
      if (hasBlockKid || el.textContent.trim().length < 18) return false;
    }
    return parseFloat(getComputedStyle(el).fontSize) >= 14 && el.getBoundingClientRect().height > 0;
  });

  for (const el of textBlocks) {
    const text = el.textContent.trim();
    if (!cjkRe.test(text) || text.length < 18) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const chars = [];
    let node;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue || '';
      for (let i = 0; i < val.length; i++) {
        if (/\\s/.test(val[i])) continue;
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) chars.push({ ch: val[i], top: Math.round(r.top) });
      }
    }
    if (chars.length < 10) continue;
    const lines = [];
    for (const c of chars) {
      const lastLine = lines[lines.length - 1];
      if (lastLine && Math.abs(lastLine.top - c.top) <= 6) lastLine.text += c.ch;
      else lines.push({ top: c.top, text: c.ch });
    }
    if (lines.length >= 2) {
      const lastLineText = lines[lines.length - 1].text;
      const cleanLast = lastLineText.replace(punctRe, '');
      if (cleanLast.length >= 1 && cleanLast.length <= 2) {
        widows.push({ tag: el.tagName.toLowerCase(), lastLine: lastLineText, snippet: text.slice(0, 26) + '…' });
      }
    }
  }

  const svgIssues = [];
  for (const [idx, svg] of [...root.querySelectorAll('svg')].entries()) {
    const sRect = svg.getBoundingClientRect();
    if (!svg.getAttribute('role') || !svg.getAttribute('aria-label')) {
      svgIssues.push({ svgIndex: idx, kind: 'missing_a11y' });
    }
    const textEls = [...svg.querySelectorAll('text')].map((t) => ({
      text: t.textContent.trim(), rect: t.getBoundingClientRect(),
    })).filter((t) => t.rect.width > 0 && t.rect.height > 0);
    for (const t of textEls) {
      if (t.rect.left < sRect.left - 3 || t.rect.right > sRect.right + 3 || t.rect.top < sRect.top - 3 || t.rect.bottom > sRect.bottom + 3) {
        svgIssues.push({ svgIndex: idx, kind: 'text_clipped', text: t.text });
      }
    }
    for (let i = 0; i < textEls.length; i++) {
      for (let j = i + 1; j < textEls.length; j++) {
        const a = textEls[i].rect, b = textEls[j].rect;
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) {
          svgIssues.push({ svgIndex: idx, kind: 'text_overlap', a: textEls[i].text, b: textEls[j].text });
        }
      }
    }
  }

  // Exact glyph-level check for Xiaohongshu top-right 1/N pill safe zone (x > 915, y < 118)
  let h1TopRightOverlap = false;
  const h1 = root.querySelector('h1');
  if (h1) {
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue || '';
      for (let i = 0; i < val.length; i++) {
        if (/\\s/.test(val[i])) continue;
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (r.top < 118 && r.right > 915) { h1TopRightOverlap = true; break; }
      }
      if (h1TopRightOverlap) break;
    }
  }

  return { width: W, height: H, overflowX, overflowY, unresolvedHoles, footerCollision, columns, h2Wraps, widows, svgIssues, h1TopRightOverlap };
})()`;

async function main() {
  const canvas = JSON.parse(readFileSync(join(projectDir, 'canvas.json'), 'utf8'));
  const order = Array.isArray(canvas.order) ? canvas.order : Object.keys(canvas.boards || {});
  const boards = order
    .map((file) => ({ file, entry: canvas.boards?.[file] }))
    .filter(({ entry }) => entry && entry.w === 1080 && entry.h === 1440)
    .filter(({ entry }) => pageFilter === 'all' || entry.page === pageFilter);

  if (!boards.length) {
    console.error(`No 1080x1440 artboards found on page="${pageFilter}".`);
    process.exit(1);
  }

  const workDir = mkdtempSync(join(tmpdir(), 'xhs-qc-work-'));
  const profileDir = join(workDir, 'chrome-profile');
  mkdirSync(profileDir);
  const blobsDir = join(artifactRoot, '_blobs');
  const { proc, wsUrl } = await launchChrome(findChrome(), profileDir);

  let cdp;
  const results = [];
  try {
    const port = new URL(wsUrl).port;
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1440, deviceScaleFactor: 1, mobile: false });

    for (let idx = 0; idx < boards.length; idx++) {
      const { file, entry } = boards[idx];
      const htmlPath = join(workDir, `card-${idx}.html`);
      writeFileSync(htmlPath, compileDcHtml(join(projectDir, file), blobsDir), 'utf8');

      await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href });
      await new Promise((r) => setTimeout(r, 700));
      await cdp.send('Runtime.evaluate', {
        expression: 'Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))',
        awaitPromise: true,
      });

      const evalRes = await cdp.send('Runtime.evaluate', { expression: AUDIT_FN, returnByValue: true });
      const metrics = evalRes.result?.value || { error: 'Audit evaluation failed' };
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1080, height: 1440, scale: 1 } });
      const pngPath = join(outDir, `${String(idx + 1).padStart(2, '0')}-${file.replace(/\.dc\.html$/i, '')}.png`);
      writeFileSync(pngPath, Buffer.from(shot.data, 'base64'));

      const errors = [];
      const warnings = [];
      if (metrics.overflowY > 0 || metrics.overflowX > 0) errors.push(`overflow(${metrics.overflowX}x${metrics.overflowY})`);
      if (metrics.footerCollision) errors.push('footer_collision');
      if (metrics.unresolvedHoles?.length) errors.push(`unresolved_holes(${metrics.unresolvedHoles.join(',')})`);
      for (const issue of metrics.svgIssues || []) {
        if (issue.kind === 'text_overlap' || issue.kind === 'text_clipped') errors.push(`svg_${issue.kind}`);
        else warnings.push(`svg_${issue.kind}`);
      }
      for (const c of metrics.columns || []) {
        for (const side of [c.left, c.right]) {
          if (side.gapAboveBottom != null) {
            if (side.gapAboveBottom < 24) errors.push(`${side.side}_cramped(${side.gapAboveBottom}px)`);
            else if (side.gapAboveBottom > 200) warnings.push(`${side.side}_sparse_void(${side.gapAboveBottom}px)`);
          }
        }
        if (c.delta != null && c.delta > 90) warnings.push(`column_imbalance(${c.delta}px)`);
      }
      if (metrics.h2Wraps?.length) warnings.push(`h2_wrap(${metrics.h2Wraps.map((w) => w.text).join('; ')})`);
      if (metrics.widows?.length) warnings.push(`widows(${metrics.widows.length}: ${metrics.widows.map((w) => w.lastLine).join(', ')})`);
      if (metrics.h1TopRightOverlap) warnings.push('h1_xhs_badge_zone');

      results.push({ file, title: entry.title, png: pngPath, errors, warnings, metrics });
    }
  } finally {
    cdp?.close();
    try { proc.kill('SIGKILL'); } catch {}
    await new Promise((r) => setTimeout(r, 120));
    try { rmSync(workDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 50 }); } catch {}
  }

  console.log(JSON.stringify({ outDir, count: results.length, cards: results }, null, 2));
  if (results.some((r) => r.errors.length > 0)) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
```

## How to Act on the Audit Output

| Finding | Severity | Fix |
| --- | --- | --- |
| `overflow` / `footer_collision` / `*_cramped(<24px)` | **Hard error** | Trim prose by 15–30 chars, tighten vertical margins (`margin-top: 14px` → `12px`), or lower SVG height by 20px. |
| `unresolved_holes` | **Hard error** | Check `renderVals()` returns every `{{token}}` referenced in the markup. |
| `svg_text_overlap` / `svg_text_clipped` | **Hard error** | Adjust SVG coordinates, increase `viewBox` height, or move dense labels outside shapes with leader lines. |
| `*_sparse_void(>200px)` | **Warning** | Deepen concrete case details (+35–60 Chinese chars) or increase SVG height (`240` → `280–300px` on focal spreads). |
| `column_imbalance(>90px)` | **Warning** | Rebalance paragraph length or SVG height between Left and Right columns so bottoms finish within ~90px. |
| `h2_wrap` | **Warning** | Shorten twin-column `<h2>` to ≤ 15 full-width Chinese chars (including punctuation) so it stays strictly 1 line. |
| `widows` | **Warning** | Tighten or expand that sentence by 3–6 characters so the last line carries ≥ 3 Chinese characters (never a 1–2 char orphan). |
| `h1_xhs_badge_zone` | **Warning** | Keep Page 01 Line 1 of `<h1>` shorter so its right edge stays clear of Xiaohongshu's top-right `1/N` page pill (`x > 915, y < 118`). |

After fixing any flagged issues, **re-run the script** and visually inspect every rendered `1080 × 1440` PNG to confirm
optical balance, contrast (especially in `obsidian`), and SVG stroke clearance (no lines cutting through text).
