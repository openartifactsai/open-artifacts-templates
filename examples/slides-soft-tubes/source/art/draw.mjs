/* Draws this deck's pictures. From the templates repository's top folder:

     OPEN_ARTIFACTS_REPO=<a built open-artifacts checkout> node examples/slides-soft-tubes/source/art/draw.mjs [name …]

   Each scene in scenes.mjs is traced in headless Chrome (tracer.js) and saved beside this file as <name>.webp, with a
   transparent background. DRAFT=1 traces quickly, with grain; PNG=1 saves PNGs; OUT names another folder. Needs Chrome and `cwebp`. */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SCENES } from './scenes.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const { launch } = await import(pathToFileURL(resolve(process.env.OPEN_ARTIFACTS_REPO ?? '../open-artifacts', 'e2e/lib/browser.mjs')).href);
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENES);
const draft = process.env.DRAFT === '1', out = process.env.OUT ?? here;
const browser = await launch({ width: 800, height: 600 });
const work = mkdtempSync(join(tmpdir(), 'oa-tubes-'));
try {
  const page = await browser.load('about:blank');
  await page.evaluate(`${readFileSync(join(here, 'tracer.js'), 'utf8')}; true`);
  for (const name of names) {
    const s = SCENES[name](), began = Date.now();
    if (draft) Object.assign(s, { w: Math.round(s.w * (s.draft ?? 0.6)), h: Math.round(s.h * (s.draft ?? 0.6)), spp: 48 });
    const png = join(work, `${name}.png`);
    await page.evaluate(`trace(${JSON.stringify(s)})`).catch((e) => { throw new Error(`${name}: ${e.message.slice(-900)}`); });
    while (!(await page.evaluate('tracing.more(4000)')));
    writeFileSync(png, Buffer.from(await page.evaluate('tracing.png()'), 'base64'));
    if (process.env.PNG) copyFileSync(png, join(out, `${name}.png`));
    else {
      const made = spawnSync('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', '-m', '6', png, '-o', join(out, `${name}.webp`)], { encoding: 'utf8' });
      if (made.status !== 0) throw new Error(`cwebp: ${made.error?.message ?? made.stderr}`);
    }
    console.log(`${name} ${s.w}×${s.h} ${((Date.now() - began) / 1000).toFixed(1)} s`);
  }
} finally {
  await browser.close().catch(() => {});
  rmSync(work, { recursive: true, force: true });
}
