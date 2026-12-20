// The Tide Machine — the original page's animations and demos, restored with the original constants and with every
// visible string translated into Simplified Chinese.
const SVG_NS = "http://www.w3.org/2000/svg";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LUNAR_MONTH = 29.53;
const SUN_RATIO = 0.46; // The Sun's tidal pull relative to the Moon's.
const SPRING_RANGE = 3.2; // metres, at the fictional Lighthouse Bay gauge
const DEG = Math.PI / 180;

const el = (name, attrs = {}) => {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

/** Moon-Sun elongation for a moon age in days: 0 at new moon, π at full moon. */
const elongation = (day) => (day / LUNAR_MONTH) * 2 * Math.PI;
/** Tidal range: the Moon's and the Sun's semidiurnal tides added as vectors. */
const tidalRange = (day) => {
  const e = elongation(day);
  return (SPRING_RANGE * Math.sqrt(1 + SUN_RATIO ** 2 + 2 * SUN_RATIO * Math.cos(2 * e))) / (1 + SUN_RATIO);
};
const tideKind = (range) => (range >= 2.5 ? "spring" : range <= 1.6 ? "neap" : "mid");
const KIND_LABEL = { spring: "大潮", neap: "小潮", mid: "中潮" };
const phaseName = (day) => {
  const p = day / LUNAR_MONTH;
  if (p < 0.03 || p > 0.97) return "新月";
  if (p < 0.22) return "蛾眉月";
  if (p < 0.28) return "上弦月";
  if (p < 0.47) return "盈凸月";
  if (p < 0.53) return "满月";
  if (p < 0.72) return "亏凸月";
  if (p < 0.78) return "下弦月";
  return "残月";
};
/** The lit part of the Moon as seen from Earth (northern hemisphere), for a disc of radius r. */
function phasePath(r, day) {
  const phase = day / LUNAR_MONTH;
  const k = Math.cos(2 * Math.PI * phase);
  const rx = Math.max(0.01, Math.abs(k) * r);
  const waxing = phase < 0.5;
  const outer = waxing ? 1 : 0;
  const inner = (k > 0) === waxing ? 0 : 1;
  return `M0 ${-r} A${r} ${r} 0 0 ${outer} 0 ${r} A${rx} ${r} 0 0 ${inner} 0 ${-r}Z`;
}

/* ---------- Translation chrome: original toggle and glossary ---------- */
function initTranslationChrome() {
  const bar = document.querySelector(".oa-translation-bar");
  const sync = () => bar && document.documentElement.style.setProperty("--oa-bar-h", `${Math.ceil(bar.getBoundingClientRect().height)}px`);
  sync();
  new ResizeObserver(sync).observe(bar || document.documentElement);

  const origBtn = document.getElementById("toggle-original");
  origBtn?.addEventListener("click", () => {
    const next = document.body.dataset.showOriginal !== "true";
    document.body.dataset.showOriginal = String(next);
    origBtn.setAttribute("aria-pressed", String(next));
  });

  const dialog = document.getElementById("glossary-dialog");
  const rows = document.getElementById("glossary-rows");
  let loaded = false;
  async function load() {
    if (loaded || !rows) return;
    loaded = true;
    try {
      const res = await fetch("glossary.json", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      rows.replaceChildren(...(data.terms ?? []).map((t) => {
        const tr = document.createElement("tr");
        for (const [text, lang] of [[t.source, data.from], [t.target, data.to], [t.note ?? "", data.to]]) {
          const td = document.createElement("td");
          td.textContent = String(text);
          td.lang = lang;
          tr.append(td);
        }
        return tr;
      }));
    } catch {
      // Opened from a file: the dialog opens empty.
    }
  }
  document.getElementById("open-glossary")?.addEventListener("click", async () => {
    await load();
    dialog?.showModal();
  });
  document.getElementById("close-glossary")?.addEventListener("click", () => dialog?.close());
  dialog?.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
}

/* ---------- Hero: stars, the Moon's orbit and the two bulges ---------- */
function initOrbit() {
  const svg = document.getElementById("orbit");
  if (!svg) return null;
  const CX = 320, CY = 280, R_ORBIT = 214;

  // Stars: a fixed pseudo-random field so every visit looks the same.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = document.getElementById("stars");
  for (let i = 0; i < 90; i++) {
    const x = rand() * 640, y = rand() * 560;
    if (Math.hypot(x - CX, y - CY) < 130) continue;
    const s = el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.4 + rand() * 1.3).toFixed(2), class: "star" });
    s.style.animationDelay = `${(rand() * 3.6).toFixed(2)}s`;
    s.style.animationDuration = `${(2.4 + rand() * 3).toFixed(2)}s`;
    stars.append(s);
  }

  const moon = document.getElementById("moon");
  const trail = document.getElementById("moon-trail");
  const bulges = ["bulge", "bulge-line", "bulge-shimmer"].map((id) => document.getElementById(id));
  const group = document.getElementById("bulge-group");
  const labels = {
    moon: document.getElementById("lbl-moon"),
    near: document.getElementById("lbl-near"),
    far: document.getElementById("lbl-far"),
    low1: document.getElementById("lbl-low1"),
    low2: document.getElementById("lbl-low2"),
  };
  const hud = {
    day: document.getElementById("hud-day"),
    phase: document.getElementById("hud-phase"),
    range: document.getElementById("hud-range"),
    kind: document.getElementById("hud-kind"),
  };
  const trailSegs = Array.from({ length: 14 }, (_, i) => {
    const p = el("path", { fill: "none", stroke: "#f4efe1", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-opacity": String(((i + 1) / 14) * 0.55) });
    trail.append(p);
    return p;
  });

  const place = (node, angle, r) => {
    node.setAttribute("x", (CX + r * Math.cos(angle)).toFixed(1));
    node.setAttribute("y", (CY - r * Math.sin(angle) + 5).toFixed(1));
  };

  let day = 16.6;
  function render() {
    // The Sun lies to the left (angle π); new moon sits between Sun and Earth.
    const theta = Math.PI + elongation(day);
    const mx = CX + R_ORBIT * Math.cos(theta), my = CY - R_ORBIT * Math.sin(theta);
    moon.setAttribute("transform", `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
    trailSegs.forEach((p, i) => {
      const a0 = theta - (14 - i) * 3.2 * DEG, a1 = a0 + 3.2 * DEG;
      p.setAttribute("d", `M${(CX + R_ORBIT * Math.cos(a0)).toFixed(1)} ${(CY - R_ORBIT * Math.sin(a0)).toFixed(1)} A${R_ORBIT} ${R_ORBIT} 0 0 0 ${(CX + R_ORBIT * Math.cos(a1)).toFixed(1)} ${(CY - R_ORBIT * Math.sin(a1)).toFixed(1)}`);
    });

    const range = tidalRange(day);
    const stretch = 0.55 + 0.45 * ((range - 1.18) / (SPRING_RANGE - 1.18));
    const rx = 92 + 34 * stretch, ry = 84 - 6 * stretch;
    bulges.forEach((b, i) => {
      b.setAttribute("rx", (rx + (i === 2 ? 6 : 0)).toFixed(1));
      b.setAttribute("ry", (ry + (i === 2 ? 4 : 0)).toFixed(1));
    });
    group.setAttribute("transform", `rotate(${(-theta / DEG).toFixed(2)} ${CX} ${CY})`);

    place(labels.moon, theta, R_ORBIT + 38);
    place(labels.near, theta, rx + 26);
    place(labels.far, theta + Math.PI, rx + 26);
    place(labels.low1, theta + Math.PI / 2, ry + 22);
    place(labels.low2, theta - Math.PI / 2, ry + 22);

    hud.day.textContent = day.toFixed(1);
    hud.phase.textContent = phaseName(day);
    hud.range.textContent = `${range.toFixed(1)} m`;
    hud.kind.textContent = KIND_LABEL[tideKind(range)];
  }

  let playing = !reducedMotion;
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (playing) {
      day = (day + dt * 0.9) % LUNAR_MONTH;
      render();
    }
    requestAnimationFrame(tick);
  }
  render();
  requestAnimationFrame(tick);

  const play = document.getElementById("orbit-play");
  const setPlaying = (on) => {
    playing = on;
    play.setAttribute("aria-pressed", String(on));
    play.textContent = on ? "暂停轨道动画" : "继续轨道动画";
  };
  setPlaying(playing);
  play?.addEventListener("click", () => setPlaying(!playing));
  const forces = document.getElementById("orbit-forces");
  forces?.addEventListener("click", () => {
    const on = !svg.classList.contains("show-forces");
    svg.classList.toggle("show-forces", on);
    forces.setAttribute("aria-pressed", String(on));
    forces.textContent = on ? "隐藏引潮力" : "显示引潮力";
  });
  return { seek(d) { day = d; render(); }, pause() { setPlaying(false); } };
}

/* ---------- Demo 1: the moon-phase dial ---------- */
function initDial(onChange) {
  const input = document.getElementById("dial");
  const svg = document.getElementById("dial-svg");
  if (!input || !svg) return null;
  const CX = 300, CY = 150, R = 112;
  const moon = document.getElementById("dial-moon");
  const moonLabel = document.getElementById("dial-moon-label");
  const axis = document.getElementById("dial-axis");
  const moonBulge = document.getElementById("dial-moon-bulge");
  const sunBulge = document.getElementById("dial-sun-bulge");
  const angleText = document.getElementById("dial-angle");
  const chips = [...document.querySelectorAll(".chip[data-day]")];
  const out = {
    day: document.getElementById("dial-day"),
    num: document.getElementById("range-num"),
    badge: document.getElementById("range-badge"),
    note: document.getElementById("range-note"),
    water: document.getElementById("tank-water"),
    lit: document.getElementById("phase-lit"),
  };
  const NOTES = {
    spring: "日、地、月排成一线：太阳的水峰叠在月球的水峰上，高潮更高，低潮更低。",
    neap: "太阳与月球成直角：太阳的水峰填进月球的水谷，潮差降到月内最小。",
    mid: "两组水峰正在错开或重新对齐，潮差介于大潮与小潮之间。",
  };

  function update(day) {
    const e = elongation(day);
    const theta = Math.PI + e;
    const mx = CX + R * Math.cos(theta), my = CY - R * Math.sin(theta);
    moon.setAttribute("transform", `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
    moonLabel.setAttribute("x", (CX + (R + 32) * Math.cos(theta)).toFixed(1));
    moonLabel.setAttribute("y", (CY - (R + 26) * Math.sin(theta) + 5).toFixed(1));
    axis.setAttribute("x2", mx.toFixed(1));
    axis.setAttribute("y2", my.toFixed(1));
    moonBulge.setAttribute("transform", `rotate(${(-theta / DEG).toFixed(2)} ${CX} ${CY})`);
    const range = tidalRange(day);
    const kind = tideKind(range);
    const sep = Math.round(Math.abs(((e / DEG + 90) % 180) - 90));
    angleText.textContent = `日月夹角 ${sep}° · ${sep < 25 ? "两组水峰叠加" : sep > 65 ? "两组水峰互相抵消" : "两组水峰部分错开"}`;
    sunBulge.setAttribute("opacity", kind === "neap" ? "1" : "0.75");
    out.day.textContent = `${day.toFixed(1)} 天 · ${phaseName(day)}`;
    out.num.textContent = range.toFixed(1);
    out.badge.textContent = KIND_LABEL[kind];
    out.badge.className = `badge${kind === "spring" ? "" : ` ${kind}`}`;
    out.note.textContent = NOTES[kind];
    out.water.style.height = `${((range / 3.6) * 100).toFixed(1)}%`;
    out.lit.setAttribute("d", phasePath(24, day));
    chips.forEach((c) => c.setAttribute("aria-pressed", String(Math.abs(Number(c.dataset.day) - day) < 0.6)));
    onChange?.(range);
  }

  input.addEventListener("input", () => update(Number(input.value)));
  chips.forEach((c) => c.addEventListener("click", () => { input.value = c.dataset.day; update(Number(c.dataset.day)); }));

  // Drag the Moon itself around its orbit.
  let dragging = false;
  const toDay = (evt) => {
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    let e = Math.atan2(-(p.y - CY), p.x - CX) - Math.PI;
    e = ((e % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return (e / (2 * Math.PI)) * LUNAR_MONTH;
  };
  moon.addEventListener("pointerdown", (evt) => { dragging = true; moon.setPointerCapture(evt.pointerId); moon.style.cursor = "grabbing"; });
  moon.addEventListener("pointermove", (evt) => {
    if (!dragging) return;
    const d = toDay(evt);
    input.value = d.toFixed(2);
    update(d);
  });
  moon.addEventListener("pointerup", () => { dragging = false; moon.style.cursor = "grab"; });

  update(Number(input.value));
  return { set(day) { input.value = String(day); update(day); } };
}

/* ---------- Demo 2: the 48-hour tide curve ---------- */
function initCurve() {
  const svg = document.getElementById("curve-svg");
  if (!svg) return null;
  const W = 1000, H = 320, L = 52, Rr = 18, T = 30, B = 40;
  const HOURS = 48, PERIOD = 12.42, DIURNAL = 24.84;
  const x = (h) => L + (h / HOURS) * (W - L - Rr);
  const y = (m) => T + ((2.1 - m) / 4.9) * (H - T - B);
  const level = (h, range) => (range / 2) * Math.cos((2 * Math.PI * (h - 5.8)) / PERIOD) + 0.12 * range * Math.cos((2 * Math.PI * (h - 2.4)) / DIURNAL);
  const hhmm = (h) => {
    const m = Math.round((h % 24) * 60);
    return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  };
  const sign = (m) => `${m >= 0 ? "+" : "−"}${Math.abs(m).toFixed(2)} m`;

  const defs = el("defs");
  defs.innerHTML = `<linearGradient id="curveFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5eead4" stop-opacity="0.45"/><stop offset="1" stop-color="#0e7490" stop-opacity="0"/></linearGradient>
    <filter id="dotGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4"/></filter>`;
  svg.append(defs);
  const night = el("g");
  for (const [a, b] of [[0, 6], [18, 30], [42, 48]]) {
    night.append(el("rect", { x: x(a), y: T, width: x(b) - x(a), height: H - T - B, fill: "rgba(148,163,184,0.08)" }));
  }
  svg.append(night);
  const grid = el("g");
  for (const m of [-1, 0, 1]) {
    grid.append(el("line", { x1: L, x2: W - Rr, y1: y(m), y2: y(m), stroke: m === 0 ? "rgba(244,239,225,0.45)" : "rgba(148,197,255,0.12)", "stroke-dasharray": m === 0 ? "5 5" : "0" }));
    const t = el("text", { x: L - 10, y: y(m) + 4, "text-anchor": "end", class: "axis" });
    t.textContent = `${m > 0 ? "+" : m < 0 ? "−" : ""}${Math.abs(m)} m`;
    grid.append(t);
  }
  for (let h = 0; h <= HOURS; h += 6) {
    const t = el("text", { x: x(h), y: H - 16, "text-anchor": "middle", class: "axis" });
    t.textContent = h === 24 ? "第二天 00:00" : h === 48 ? "48 h" : hhmm(h);
    grid.append(t);
  }
  svg.append(grid);
  const area = el("path", { fill: "url(#curveFill)" });
  const line = el("path", { fill: "none", stroke: "#5eead4", "stroke-width": "3", "stroke-linejoin": "round" });
  const peaks = el("g");
  const cursor = el("line", { y1: T, y2: H - B, stroke: "#fbbf24", "stroke-width": "1.5", "stroke-dasharray": "4 4" });
  const glow = el("circle", { r: "11", fill: "#fbbf24", opacity: "0.55", filter: "url(#dotGlow)" });
  const dot = el("circle", { r: "6", fill: "#fbbf24", stroke: "#0b1a35", "stroke-width": "2" });
  svg.append(area, line, peaks, cursor, glow, dot);
  const nowText = document.getElementById("curve-now");

  let range = SPRING_RANGE;
  function draw() {
    let d = "";
    for (let h = 0; h <= HOURS + 0.001; h += 0.25) d += `${h ? "L" : "M"}${x(h).toFixed(1)} ${y(level(h, range)).toFixed(1)}`;
    line.setAttribute("d", d);
    area.setAttribute("d", `${d}L${x(HOURS)} ${H - B}L${x(0)} ${H - B}Z`);
    peaks.replaceChildren();
    const step = 0.05;
    for (let h = step; h < HOURS; h += step) {
      const a = level(h - step, range), b = level(h, range), c = level(h + step, range);
      const high = b > a && b >= c, low = b < a && b <= c;
      if (!high && !low) continue;
      peaks.append(el("circle", { cx: x(h), cy: y(b), r: "4", fill: high ? "#5eead4" : "#0b1a35", stroke: "#5eead4", "stroke-width": "2" }));
      const t = el("text", { x: x(h), y: y(b) + (high ? -12 : 22), "text-anchor": "middle", class: "peak-label" });
      t.textContent = `${high ? "高潮" : "低潮"} ${hhmm(h)}`;
      peaks.append(t);
    }
  }
  let now = 13.3;
  function place() {
    const m = level(now, range);
    const rising = level(now + 0.1, range) > m;
    for (const n of [cursor]) { n.setAttribute("x1", x(now)); n.setAttribute("x2", x(now)); }
    for (const n of [dot, glow]) { n.setAttribute("cx", x(now)); n.setAttribute("cy", y(m)); }
    nowText.textContent = `此刻 ${now >= 24 ? "次日 " : ""}${hhmm(now)} · ${sign(m)} · ${rising ? "涨潮中" : "退潮中"}`;
  }
  let last = performance.now();
  let playing = !reducedMotion;
  function tick(t) {
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    if (playing) { now = (now + dt * 2.4) % HOURS; place(); }
    requestAnimationFrame(tick);
  }
  draw();
  place();
  requestAnimationFrame(tick);
  return {
    setRange(r) { range = r; draw(); place(); },
    seek(h) { now = h; place(); },
    pause() { playing = false; },
  };
}

/* ---------- Scroll reveal and counting stats ---------- */
function initReveal() {
  const count = (node) => {
    const target = Number(node.dataset.count), dec = Number(node.dataset.decimals || 0);
    if (reducedMotion) { node.textContent = target.toFixed(dec); return; }
    const start = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - start) / 1200);
      node.textContent = (target * (1 - (1 - k) ** 3)).toFixed(dec);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(count);
      io.unobserve(e.target);
    }
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));
}

initTranslationChrome();
const orbit = initOrbit();
const curve = initCurve();
const dial = initDial((range) => curve?.setRange(range));
initReveal();
window.tideMachine = { orbit, dial, curve };
