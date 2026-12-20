// Writes senko-stages.svg (rendered to ../page/media/senko-stages.jpg): an original illustration (CC0) of a senko hanabi's five stages, labelled in Japanese.
import { writeFileSync } from 'node:fs';
const W = 1800, H = 680, PW = W / 5;
let seed = 3; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (n) => n.toFixed(1);
const panels = [];
const stages = [
  { jp: '蕾', kana: 'つぼみ', kind: 'bud' },
  { jp: '牡丹', kana: 'ぼたん', kind: 'peony' },
  { jp: '松葉', kana: 'まつば', kind: 'pine' },
  { jp: '柳', kana: 'やなぎ', kind: 'willow' },
  { jp: '散り菊', kana: 'ちりぎく', kind: 'scatter' },
];
stages.forEach((s, i) => {
  const cx = PW * i + PW / 2, top = 0, by = 300; // ball y
  const g = [];
  // String (koyori) hanging from the top, curving slightly.
  g.push(`<path d="M${f(cx - 14)} ${top} C ${f(cx - 10)} 120, ${f(cx + 6)} 200, ${f(cx)} ${by - 14}" fill="none" stroke="url(#paper)" stroke-width="5" stroke-linecap="round"/>`);
  const ballR = [11, 12, 12, 10, 7][i];
  const spark = (x1, y1, x2, y2, w, o, col = '#ffd27a') => g.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${col}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round"/>`);
  if (s.kind === 'peony') {
    for (let k = 0; k < 46; k++) {
      const a = rand() * Math.PI * 2, r0 = ballR + 2, r1 = 26 + rand() * 46;
      spark(cx + r0 * Math.cos(a), by + r0 * Math.sin(a), cx + r1 * Math.cos(a), by + r1 * Math.sin(a), 1.4 + rand(), 0.5 + rand() * 0.5);
    }
  }
  if (s.kind === 'pine') {
    for (let k = 0; k < 26; k++) {
      const a = rand() * Math.PI * 2, r1 = 50 + rand() * 90;
      const ex = cx + r1 * Math.cos(a), ey = by + r1 * Math.sin(a);
      spark(cx, by, ex, ey, 1.6, 0.85, '#fff1c1');
      for (let b = 0; b < 3; b++) {
        const t = 0.45 + rand() * 0.45, bx = cx + (ex - cx) * t, byy = by + (ey - by) * t;
        for (const side of [-1, 1]) {
          const aa = a + side * (0.5 + rand() * 0.4), len = 12 + rand() * 22;
          spark(bx, byy, bx + len * Math.cos(aa), byy + len * Math.sin(aa), 1.1, 0.75, '#ffd27a');
          const tx = bx + len * Math.cos(aa), ty = byy + len * Math.sin(aa);
          for (const s2 of [-1, 1]) { const a2 = aa + s2 * 0.6; spark(tx, ty, tx + 7 * Math.cos(a2), ty + 7 * Math.sin(a2), 0.9, 0.6, '#ffb347'); }
        }
      }
    }
  }
  if (s.kind === 'willow') {
    for (let k = 0; k < 20; k++) {
      const dir = (rand() - 0.5) * 2.6, len = 100 + rand() * 110;
      const x2 = cx + dir * 70, y2 = by + len;
      g.push(`<path d="M${f(cx)} ${by} Q ${f(cx + dir * 60)} ${f(by - 30 - rand() * 30)}, ${f(x2)} ${f(y2)}" fill="none" stroke="url(#fall)" stroke-width="${f(1 + rand() * 0.8)}" stroke-linecap="round"/>`);
    }
  }
  if (s.kind === 'scatter') {
    for (let k = 0; k < 9; k++) {
      const a = rand() * Math.PI * 2, r = 22 + rand() * 60;
      const x = cx + r * Math.cos(a), y = by + r * Math.sin(a) + 10;
      spark(x, y, x + 4 * Math.cos(a), y + 4 * Math.sin(a), 1.4, 0.8);
      g.push(`<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#ffd27a" opacity="0.9"/>`);
    }
  }
  // The glowing ball.
  g.push(`<circle cx="${f(cx)}" cy="${by}" r="${ballR * 4}" fill="url(#halo)" opacity="${[0.8, 1, 1, 0.75, 0.45][i]}"/>`);
  g.push(`<circle cx="${f(cx)}" cy="${by}" r="${ballR}" fill="url(#ball)"/>`);
  // Labels: kanji and kana.
  g.push(`<text x="${f(cx)}" y="560" text-anchor="middle" font-size="46" font-weight="600" fill="#fde7c2">${s.jp}</text>`);
  g.push(`<text x="${f(cx)}" y="600" text-anchor="middle" font-size="20" fill="#b9a98f" letter-spacing="4">${s.kana}</text>`);
  g.push(`<text x="${f(cx)}" y="642" text-anchor="middle" font-size="16" fill="#7c6f5c" letter-spacing="2">${['0〜10 秒', '10〜20 秒', '20〜35 秒', '35〜50 秒', '50〜60 秒'][i]}</text>`);
  panels.push(`<g>${g.join('')}</g>`);
  if (i) panels.push(`<line x1="${PW * i}" y1="80" x2="${PW * i}" y2="${H - 40}" stroke="#3a2f27" stroke-dasharray="2 8"/>`);
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <!-- Original illustration for the Open Artifacts translate example (CC0). Labels stay in Japanese, the source language. -->
  <defs>
    <radialGradient id="bg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#1c1410"/><stop offset="1" stop-color="#0a0706"/></radialGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9467a"/><stop offset="0.5" stop-color="#7c3aed"/><stop offset="1" stop-color="#3b2a20"/></linearGradient>
    <radialGradient id="ball" cx="0.4" cy="0.4" r="0.6"><stop offset="0" stop-color="#fffbe8"/><stop offset="0.5" stop-color="#ffb347"/><stop offset="1" stop-color="#e2531d"/></radialGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff9f43" stop-opacity="0.85"/><stop offset="0.4" stop-color="#ff7a1a" stop-opacity="0.25"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
    <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c1" stop-opacity="0.95"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g font-family="Hiragino Mincho ProN, Yu Mincho, Noto Serif CJK JP, serif">${panels.join('')}</g>
</svg>`;
writeFileSync(new URL('./senko-stages.svg', import.meta.url), svg);
