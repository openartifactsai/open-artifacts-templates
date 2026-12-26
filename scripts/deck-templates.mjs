#!/usr/bin/env node
/**
 * The slide templates are written once and built twice. `examples/<slug>/source/` holds a deck whose words carry both
 * versions, `[[placeholder::example words]]`: this script writes the placeholders to `types/<slug>/starter/` (what a
 * new artifact begins with) and the example words to `examples/<slug>/deck/` (the example the previews are taken
 * from), so the two always share one layout.
 *
 *   node scripts/deck-templates.mjs art [slug …]       # draw source/art/*.html into the pictures beside them (.webp)
 *   node scripts/deck-templates.mjs build [slug …]     # write both decks and run the slides type's check on them
 *   node scripts/deck-templates.mjs shots [slug …]     # draw every slide of both decks into .preview-work/<slug>/
 *   node scripts/deck-templates.mjs preview [slug …]   # write every slide of the example to types/<slug>/preview/NN.webp and
 *                                                      # list them in the manifest: all as `pages`, a few as `preview`
 *
 * Run it from this repository's top folder, with OPEN_ARTIFACTS_REPO naming a built checkout of
 * openartifactsai/open-artifacts (default: ../open-artifacts). Every command but `build` also needs Chrome, and
 * `art` and `preview` need `cwebp`.
 *
 * source/deck.json   the deck's index; `previews` names up to six slides to show for the deck (the cover first) and is left out
 *                    of both decks
 * source/deck.css    the shared stylesheet
 * source/slides/     one file per slide; `art:<file>` stands for the uploaded picture source/art/<file>
 * source/art/        the pictures, all drawn by code: <name>.html is a page of <body data-w="1600" data-h="900"> that
 *                    draws itself (canvas, WebGL, SVG) and sets `window.drawn = true`; <name>.webp is what it drew
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO = resolve(process.env.OPEN_ARTIFACTS_REPO ?? '../open-artifacts');
const CLI = join(REPO, 'artifact-types', 'slides', 'scripts', 'cli.mjs');
const WORK = resolve('.preview-work');
const [command, ...named] = process.argv.slice(2);
const slugs = named.length ? named : readdirSync('examples').filter((s) => existsSync(join('examples', s, 'source', 'deck.json')));
if (!['art', 'build', 'shots', 'preview'].includes(command) || !existsSync(CLI)) {
  console.error(existsSync(CLI) ? 'usage: deck-templates.mjs art|build|shots|preview [slug …]' : `No built slides type at ${CLI}: set OPEN_ARTIFACTS_REPO.`);
  process.exit(2);
}

const cli = (args, env = {}) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', timeout: 60_000, env: { ...process.env, ...env } });
const starterOf = (slug) => join('types', slug, 'starter');
const exampleOf = (slug) => join('examples', slug, 'deck');
const words = (text, which) => text.replace(/\[\[([\s\S]*?)::([\s\S]*?)\]\]/g, (_, placeholder, example) => (which === 'starter' ? placeholder : example));

function build(slug) {
  const source = join('examples', slug, 'source');
  let failed = false;
  for (const [which, root] of [['starter', starterOf(slug)], ['example', exampleOf(slug)]]) {
    rmSync(root, { recursive: true, force: true });
    mkdirSync(join(root, 'project', 'slides'), { recursive: true });
    const { previews: _, ...index } = JSON.parse(words(readFileSync(join(source, 'deck.json'), 'utf8'), which));
    const files = Object.fromEntries(index.order.map((id) => [id, words(readFileSync(join(source, 'slides', `${id}.html`), 'utf8'), which)]));
    const urls = new Map();
    for (const name of new Set(Object.values(files).flatMap((html) => [...html.matchAll(/art:([\w.-]+)/g)].map((m) => m[1])))) {
      const up = cli(['upload', root, join(source, 'art', name)]);
      const url = up.stdout.split(/\s/)[0];
      if (!url.startsWith('/_blob/')) throw new Error(`${slug}: ${name} was not uploaded: ${up.stderr || up.stdout}`);
      urls.set(name, url);
    }
    for (const [id, html] of Object.entries(files)) writeFileSync(join(root, 'project', 'slides', `${id}.html`), html.replace(/art:([\w.-]+)/g, (_, name) => urls.get(name)));
    writeFileSync(join(root, 'project', 'deck.css'), readFileSync(join(source, 'deck.css')));
    writeFileSync(join(root, 'project', 'deck.json'), `${JSON.stringify(index, null, 2)}\n`);
    const { findings = [] } = JSON.parse(cli(['check', root, '--json']).stdout || '{}');
    const told = findings.filter((f) => f.level !== 'info' || /dropped|layout:/.test(f.message));
    failed ||= told.some((f) => f.level === 'error');
    console.log(`${slug} ${which}: ${index.order.length} slides, ${told.length ? '' : 'nothing to fix'}`);
    for (const f of told) console.log(`  ${f.level} ${f.file}${f.line ? `:${f.line}` : ''} ${f.message}`);
  }
  return !failed;
}

const webp = (png, out, ...options) => {
  const made = spawnSync('cwebp', ['-quiet', ...options, png, '-o', out], { encoding: 'utf8' });
  if (made.status !== 0) throw new Error(`cwebp: ${made.error?.message ?? made.stderr}`);
};

/** Draws the art pages of the templates into the pictures beside them. */
async function drawArt() {
  const { launch } = await import(pathToFileURL(join(REPO, 'e2e', 'lib', 'browser.mjs')).href);
  const browser = await launch({ width: 1600, height: 900 });
  try {
    for (const slug of slugs) {
      const dir = join('examples', slug, 'source', 'art');
      if (!existsSync(dir)) continue;
      for (const file of readdirSync(dir).filter((f) => f.endsWith('.html')).sort()) {
        const page = await browser.load(pathToFileURL(resolve(dir, file)).href, { ready: 'window.drawn === true', timeout: 30_000, settle: 50 });
        const { w, h } = await page.evaluate('({ w: +document.body.dataset.w, h: +document.body.dataset.h })');
        await page.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
        await new Promise((r) => setTimeout(r, 150));
        const png = join(tmpdir(), `oa-art-${process.pid}.png`);
        await page.screenshot(png);
        webp(png, join(dir, file.replace(/\.html$/, '.webp')), '-q', '88');
        rmSync(png);
        for (const p of page.problems) console.log(`problem: ${slug} ${file}: ${p}`);
        await page.close();
        console.log(join(dir, file.replace(/\.html$/, '.webp')), `${w}×${h}`);
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }
}

/** Draws each slide of the decks while presenting, at 1920×1080 and at rest (reduced motion), four decks at a time. */
async function shoot(jobs) {
  const { launch } = await import(pathToFileURL(join(REPO, 'e2e', 'lib', 'browser.mjs')).href);
  const home = mkdtempSync(join(tmpdir(), 'oa-decks-'));
  const env = { OPEN_ARTIFACTS_TYPE_SERVER_HOME: join(home, 'server'), HOME: home, OPEN_ARTIFACTS_NO_OPEN: '1' };
  const browser = await launch({ width: 1920, height: 1240 });
  const problems = [];
  try {
    const queue = [...jobs];
    const draw = async ({ root, out }) => {
      const copy = mkdtempSync(join(home, 'deck-'));
      cpSync(root, copy, { recursive: true });
      const opened = cli(['open', copy, '--json'], env);
      if (opened.status !== 0) throw new Error(`${root}: ${opened.stderr || opened.stdout}`);
      const { order } = JSON.parse(readFileSync(join(root, 'project', 'deck.json'), 'utf8'));
      rmSync(out, { recursive: true, force: true });
      mkdirSync(out, { recursive: true });
      const page = await browser.load(new URL('index.html?lang=en', JSON.parse(opened.stdout).url).href, { ready: `!!document.querySelector('button[aria-label="Ways to present"]')`, timeout: 45_000 });
      await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
      await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await page.evaluate(`document.head.insertAdjacentHTML('beforeend', '<style>[data-presenter-controls]{visibility:hidden!important}</style>')`);
      await page.evaluate(`document.querySelector('button[aria-label="Ways to present"]').click()`);
      const here = `[...document.querySelectorAll('[role="menuitem"]')].find(b => b.textContent.startsWith('This window'))`;
      await page.waitFor(`!!${here}`, 8000);
      await page.evaluate(`(${here}).click()`);
      for (const [i, id] of order.entries()) {
        await page.waitFor(`!!document.querySelector('[data-open-artifacts-mode="present"][data-open-artifacts-slide="${id}"]') && document.fonts.status === 'loaded' && [...document.images].every(m => m.complete)`, 10_000);
        await new Promise((r) => setTimeout(r, i ? 250 : 1500));
        await page.screenshot(join(out, `${String(i + 1).padStart(2, '0')}-${id}.png`));
        if (i < order.length - 1) await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 }).then(() => page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 }));
      }
      for (const p of page.problems) problems.push(`${root}: ${p}`);
      await page.close();
      // One picture of the whole deck, three slides across.
      const cells = readdirSync(out).filter((f) => f.endsWith('.png')).sort().map((f) => `<img src="data:image/png;base64,${readFileSync(join(out, f)).toString('base64')}">`).join('');
      const html = join(out, 'sheet.html');
      writeFileSync(html, `<!doctype html><body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(3,640px);gap:8px;padding:8px;width:1936px"><style>img{width:640px;height:360px;display:block}</style>${cells}`);
      const sheet = await browser.load(pathToFileURL(resolve(html)).href, { ready: '[...document.images].every(m => m.complete)' });
      await sheet.cdp('Emulation.setDeviceMetricsOverride', { width: 1952, height: Math.ceil(order.length / 3) * 368 + 8, deviceScaleFactor: 1, mobile: false });
      await new Promise((r) => setTimeout(r, 300));
      await sheet.screenshot(`${out}.png`);
      await sheet.close();
      rmSync(html);
      console.log(`${out}.png`);
    };
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (queue.length) await draw(queue.shift());
    }));
  } finally {
    await browser.close().catch(() => {});
    cli(['stop'], env);
    rmSync(home, { recursive: true, force: true });
  }
  for (const p of problems) console.log(`problem: ${p}`);
}

if (command === 'build') {
  const results = slugs.map(build);
  process.exitCode = results.every(Boolean) ? 0 : 1;
} else if (command === 'art') {
  await drawArt();
} else if (command === 'shots') {
  await shoot(slugs.flatMap((slug) => [{ root: exampleOf(slug), out: join(WORK, slug, 'example') }, { root: starterOf(slug), out: join(WORK, slug, 'starter') }]));
} else {
  await shoot(slugs.map((slug) => ({ root: exampleOf(slug), out: join(WORK, slug, 'example') })));
  for (const slug of slugs) {
    const { previews, order } = JSON.parse(words(readFileSync(join('examples', slug, 'source', 'deck.json'), 'utf8'), 'example'));
    const unknown = previews.filter((id) => !order.includes(id));
    if (unknown.length) throw new Error(`${slug}: previews names no slide of the deck: ${unknown.join(', ')}`);
    const dir = join('types', slug, 'preview');
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const nn = (id) => String(order.indexOf(id) + 1).padStart(2, '0');
    for (const id of order) webp(join(WORK, slug, 'example', `${nn(id)}-${id}.png`), join(dir, `${nn(id)}.webp`), '-q', '82', '-resize', '1600', '900');
    // The card shows `preview`; the versions that know `pages` turn through the whole deck.
    const file = join('types', slug, 'artifact-type.json');
    const manifest = JSON.parse(readFileSync(file, 'utf8'));
    const { preview: _, pages: __, ...gallery } = manifest.gallery;
    manifest.gallery = { ...gallery, preview: previews.map((id) => `preview/${nn(id)}.webp`), pages: order.map((id) => `preview/${nn(id)}.webp`) };
    writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`${dir}: ${order.length} pages, ${previews.length} of them previews`);
  }
}
