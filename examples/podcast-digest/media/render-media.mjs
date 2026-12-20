#!/usr/bin/env node
// Renders the fictional episode's trailer (./scenes.html) into ./trailer.mp4 and takes the doc's key frames from it
// with ffmpeg (./frame-*.jpg), the way the template takes screenshots from a real episode's video. Needs ffmpeg and
// Chrome; OPEN_ARTIFACTS_REPO is a checkout of openartifactsai/open-artifacts (its e2e/lib/browser.mjs drives Chrome).
// docs.gen.mjs uploads what this writes; run this first only when scenes.html changes.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const platform = resolve(process.env.OPEN_ARTIFACTS_REPO ?? join(import.meta.dirname, '../../../platform'));
const { launch } = await import(pathToFileURL(join(platform, 'e2e/lib/browser.mjs')).href);
const here = import.meta.dirname;
const FPS = 24;
// Key frames: [file, seconds into the trailer].
const FRAMES = [
  ['frame-studio.jpg', 6],
  ['frame-audit.jpg', 10.6],
  ['frame-tests.jpg', 14.6],
  ['frame-handover.jpg', 18.8],
  ['frame-result.jpg', 22.8],
];

const work = mkdtempSync(join(tmpdir(), 'podcast-trailer-'));
let browser;
try {
  browser = await launch({ width: 1600, height: 900 });
  const page = await browser.load(pathToFileURL(join(here, 'scenes.html')).href, { ready: 'typeof window.frame === "function"', settle: 500 });
  const length = await page.evaluate('window.LENGTH');
  const count = Math.round(length * FPS);
  for (let i = 0; i < count; i++) {
    const url = await page.evaluate(`window.frame(${i / FPS})`);
    writeFileSync(join(work, `f${String(i).padStart(4, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await page.close();
} finally {
  await browser?.close().catch(() => {});
}
try {
  const mp4 = join(here, 'trailer.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(work, 'f%04d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  for (const [file, at] of FRAMES)
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(at), '-i', mp4, '-frames:v', '1', '-q:v', '3', join(here, file)]);
  console.log('wrote trailer.mp4 and', FRAMES.length, 'key frames');
} finally {
  rmSync(work, { recursive: true, force: true });
}
