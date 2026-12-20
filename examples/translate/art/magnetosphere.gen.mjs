// Writes magnetosphere.svg: an original diagram for the translate example (CC0).
import { writeFileSync } from 'node:fs';
const W = 1600, H = 760, EX = 1020, EY = 380, ER = 46;
let seed = 11; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (n) => n.toFixed(1);
// Dipole field lines r = L sin^2(t), squashed on the day side, stretched on the night side.
const lines = [];
for (const L of [1.7, 2.3, 3.1, 4.2, 5.6]) {
  for (const side of [-1, 1]) {
    const pts = [];
    for (let t = 0.18; t <= Math.PI - 0.18; t += 0.02) {
      const r = L * ER * Math.sin(t) ** 2;
      let x = side * r * Math.sin(t), y = -r * Math.cos(t);
      x *= side < 0 ? 0.72 : 1.25 + L * 0.12;
      pts.push(`${f(EX + x)} ${f(EY + y)}`);
    }
    lines.push(`<path d="M${pts.join(' L')}" fill="none" stroke="#7dd3fc" stroke-opacity="${(0.75 - L * 0.08).toFixed(2)}" stroke-width="1.6"/>`);
  }
}
// Open tail lines
for (const k of [1, 2, 3]) {
  for (const s of [-1, 1]) {
    const y0 = EY + s * (ER * 0.95);
    lines.push(`<path d="M${EX + 10} ${f(y0)} C ${EX + 120} ${f(EY + s * (90 + k * 40))}, ${EX + 300} ${f(EY + s * (70 + k * 34))}, ${W + 20} ${f(EY + s * (56 + k * 30))}" fill="none" stroke="#a5b4fc" stroke-opacity="${(0.5 - k * 0.1).toFixed(2)}" stroke-width="1.4"/>`);
  }
}
const wind = [];
for (let i = 0; i < 150; i++) {
  const y = 60 + rand() * (H - 120);
  const x = 140 + rand() * 600;
  const len = 14 + rand() * 26;
  const bend = Math.abs(y - EY) < 260 ? (x > 600 ? 1 : 0) : 0;
  wind.push(`<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + len)}" y2="${f(y + bend * (y < EY ? -4 : 4))}" stroke="#fcd34d" stroke-opacity="${(0.25 + rand() * 0.55).toFixed(2)}" stroke-width="${(1 + rand() * 1.4).toFixed(1)}" stroke-linecap="round"/>`);
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <!-- Original diagram for the Open Artifacts translate example (CC0). Labels stay in the source language. -->
  <defs>
    <radialGradient id="bg" cx="0.65" cy="0.5" r="0.8"><stop offset="0" stop-color="#0b1b3a"/><stop offset="1" stop-color="#030712"/></radialGradient>
    <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff7cc"/><stop offset="0.35" stop-color="#fbbf24"/><stop offset="0.6" stop-color="#f97316" stop-opacity="0.55"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
    <radialGradient id="earth" cx="0.35" cy="0.35" r="0.8"><stop offset="0" stop-color="#60a5fa"/><stop offset="0.6" stop-color="#1d4ed8"/><stop offset="1" stop-color="#0b1f55"/></radialGradient>
    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="-60" cy="${EY}" r="330" fill="url(#sun)"/>
  <g>${wind.join('')}</g>
  <path d="M${EX - 250} 40 C ${EX - 330} 200, ${EX - 330} 560, ${EX - 250} ${H - 40}" fill="none" stroke="#fda4af" stroke-width="3" stroke-dasharray="10 8" opacity="0.8"/>
  <path d="M${W + 20} 150 C ${EX + 200} 160, ${EX - 190} 210, ${EX - 200} ${EY} C ${EX - 190} 550, ${EX + 200} 600, ${W + 20} 610" fill="rgba(56,189,248,0.07)" stroke="#38bdf8" stroke-width="2" stroke-opacity="0.65"/>
  <g>${lines.join('')}</g>
  <circle cx="${EX}" cy="${EY}" r="${ER}" fill="url(#earth)"/>
  <ellipse cx="${EX + 6}" cy="${EY - ER + 6}" rx="22" ry="7" fill="none" stroke="#4ade80" stroke-width="6" filter="url(#glow)"/>
  <ellipse cx="${EX + 6}" cy="${EY - ER + 6}" rx="22" ry="7" fill="none" stroke="#bbf7d0" stroke-width="2.5"/>
  <ellipse cx="${EX + 6}" cy="${EY + ER - 6}" rx="22" ry="7" fill="none" stroke="#4ade80" stroke-width="6" filter="url(#glow)"/>
  <ellipse cx="${EX + 6}" cy="${EY + ER - 6}" rx="22" ry="7" fill="none" stroke="#bbf7d0" stroke-width="2.5"/>
  <g font-family="Avenir Next, Helvetica Neue, Arial, sans-serif" font-size="22" fill="#e2e8f0">
    <text x="40" y="${EY + 8}" font-weight="700" fill="#fff7cc">SUN</text>
    <text x="300" y="80" font-weight="600" fill="#fcd34d">Solar wind</text>
    <text x="300" y="106" font-size="16" fill="#fde68a" opacity="0.8">charged particles, ~400 km/s</text>
    <text x="${EX - 240}" y="66" font-weight="600" fill="#fda4af" text-anchor="end">Bow shock</text>
    <text x="${EX + 250}" y="140" font-weight="600" fill="#7dd3fc">Magnetosphere</text>
    <text x="${EX + 70}" y="${EY - ER - 26}" font-weight="600" fill="#86efac">Auroral oval</text>
    <line x1="${EX + 66}" y1="${EY - ER - 32}" x2="${EX + 26}" y2="${EY - ER + 2}" stroke="#86efac" stroke-width="1.5"/>
    <text x="${EX}" y="${EY + ER + 52}" text-anchor="middle" font-weight="600">Earth</text>
    <text x="${W - 40}" y="${EY + 8}" text-anchor="end" fill="#a5b4fc" font-weight="600">Magnetotail →</text>
  </g>
</svg>`;
writeFileSync(new URL('./magnetosphere.svg', import.meta.url), svg);
