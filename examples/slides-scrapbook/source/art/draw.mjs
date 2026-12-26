/* Draws this deck's papers and cut-outs, which need a transparent background. From the templates repository's top folder:

     OPEN_ARTIFACTS_REPO=<a built open-artifacts checkout> node examples/slides-scrapbook/source/art/draw.mjs [name …]

   Each piece in pieces.js is drawn in headless Chrome (paper.js, plants.js) and saved beside this file as <name>.webp.
   PNG=1 saves PNGs instead; OUT names another folder. Needs Chrome and `cwebp`. The photographs are pages of their own
   (<name>.html), drawn by `node scripts/deck-templates.mjs art slides-scrapbook`. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), out = process.env.OUT ?? here;
const { launch } = await import(pathToFileURL(resolve(process.env.OPEN_ARTIFACTS_REPO ?? '../open-artifacts', 'e2e/lib/browser.mjs')).href);
const browser = await launch({ width: 800, height: 600 });
const work = mkdtempSync(join(tmpdir(), 'oa-scrapbook-'));
try {
  const page = await browser.load('about:blank');
  await page.evaluate(`${['paper.js', 'plants.js', 'pieces.js'].map((file) => readFileSync(join(here, file), 'utf8')).join('\n')}\n; true`);
  const all = await page.evaluate('Object.keys(PIECES)');
  for (const name of process.argv.slice(2).length ? process.argv.slice(2) : all) {
    const png = join(process.env.PNG ? out : work, `${name}.png`), began = Date.now();
    writeFileSync(png, Buffer.from(await page.evaluate(`drawPiece(PIECES[${JSON.stringify(name)}])`), 'base64'));
    if (!process.env.PNG) {
      const quality = await page.evaluate(`String(PIECES[${JSON.stringify(name)}].quality ?? 80)`);
      const made = spawnSync('cwebp', ['-quiet', '-q', quality, '-alpha_q', '90', '-m', '6', png, '-o', join(out, `${name}.webp`)], { encoding: 'utf8' });
      if (made.status !== 0) throw new Error(`cwebp: ${made.error?.message ?? made.stderr}`);
    }
    console.log(name, `${Date.now() - began} ms`);
  }
} finally {
  await browser.close().catch(() => {});
  rmSync(work, { recursive: true, force: true });
}
