#!/usr/bin/env node
/**
 * Every template in types/ has an icon of its own: its manifest names one (`icon.file`), the file is in its folder, is
 * an `.svg`, `.png` or `.webp` of at most 512 KiB (an SVG with a viewBox, square), and no other template has the same
 * picture. The home page shows it on the template's tile and in the New menu; without one the tile falls back to its
 * built-in type's icon, which says nothing about the template.
 *
 *   node scripts/check-icons.mjs            # from this repository's top folder
 *
 * Exit code 1, with one line per problem, when a template breaks the rule.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, resolve, sep } from 'node:path';

const TYPES = resolve(process.argv[2] ?? 'types');
const KINDS = new Set(['.svg', '.png', '.webp']);
const MAX_BYTES = 512 * 1024;

const problems = [];
const seen = new Map();

for (const slug of readdirSync(TYPES).sort()) {
  const dir = join(TYPES, slug);
  if (!statSync(dir).isDirectory()) continue;
  const say = (problem) => problems.push(`${slug}: ${problem}`);
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(dir, 'artifact-type.json'), 'utf8'));
  } catch (error) {
    say(`artifact-type.json cannot be read (${error.message})`);
    continue;
  }
  const file = manifest.icon?.file;
  if (typeof file !== 'string' || !file) {
    say('no icon: add one (icon.svg) and name it in artifact-type.json as "icon": { "file": "icon.svg" }');
    continue;
  }
  const path = resolve(dir, file);
  if (!path.startsWith(dir + sep)) {
    say(`icon.file "${file}" is outside the template's folder`);
    continue;
  }
  if (!KINDS.has(extname(file).toLowerCase())) {
    say(`icon.file "${file}" is not an .svg, .png or .webp`);
    continue;
  }
  let bytes;
  try {
    bytes = readFileSync(path);
  } catch {
    say(`icon.file "${file}" is not there`);
    continue;
  }
  if (bytes.length > MAX_BYTES) say(`${file} is ${Math.ceil(bytes.length / 1024)} KiB (at most 512 KiB)`);
  if (extname(file).toLowerCase() === '.svg') {
    const text = bytes.toString('utf8');
    const box = /<svg\b[^>]*\bviewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["']/i.exec(text);
    if (!box) say(`${file} has no viewBox on its <svg>`);
    else if (Number(box[1]) !== Number(box[2])) say(`${file} is not square (viewBox ${box[1]}×${box[2]})`);
    if (/<script\b|\bon[a-z]+\s*=|<foreignObject\b|(?:href|src)\s*=\s*["'](?!#)/i.test(text)) {
      say(`${file} has scripts, event handlers or outside references: an icon is a plain drawing`);
    }
  }
  const hash = createHash('sha256').update(bytes).digest('hex');
  const other = seen.get(hash);
  if (other) say(`${file} is the same picture as ${other}'s icon: each template has its own`);
  else seen.set(hash, slug);
}

if (problems.length) {
  for (const line of problems) console.error(line);
  process.exit(1);
}
console.log(`${seen.size} templates, each with an icon of its own (${basename(TYPES)}/).`);
