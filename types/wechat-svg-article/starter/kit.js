/*
 * WeChat animated SVG article: the drawing kit.
 *
 * Adapted from xiaoer-wx-svg by Jane-xiaoer, https://github.com/Jane-xiaoer/xiaoer-wx-svg (MIT): the page that grows
 * screen by screen, the motion building blocks, the isometric projection and the zig-zag journey are its techniques,
 * rewritten here as a JavaScript library that runs in the page.
 *
 * MIT License. Copyright (c) 2026 Jane-xiaoer. Changes copyright (c) 2027 Open Artifacts.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
 * rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
 * Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
 * WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
 * OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * Every helper returns a string of SVG. Coordinates count from the top left of a screen 1080 units wide, and times are
 * seconds from the moment that screen starts: WxSvg.article() moves both to their place in the whole article.
 * The API is described in the template's reference/kit.md.
 */
(function (root) {
  'use strict';

  const W = 1080;
  const SMALLEST = 30; // units; about 10 px on a phone
  const LIMIT = 1000000; // bytes WeChat takes in one article body, kept a little under 1 MB
  const COVER = [900, 383]; // what WeChat shows a cover at
  const SANS = "'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif";
  const MONO = "Menlo,Consolas,monospace";
  const SMOOTH = '0.42 0 0.58 1';

  const PALETTES = {
    harbour: { bg: '#E6EFF2', panel: '#FFFFFF', ink: '#16313D', quiet: '#4C6570', line: '#BFD0D7', accent: '#B93A17', onAccent: '#FFFFFF', second: '#186A87', series: ['#1F7A99', '#C8411B', '#D9A441', '#4F8F6B', '#6A6FB0', '#A65A7C'] },
    porcelain: { bg: '#F6F8FB', panel: '#FFFFFF', ink: '#1A2740', quiet: '#5A6780', line: '#D3DBE8', accent: '#2450BF', onAccent: '#FFFFFF', second: '#96600F', series: ['#2450BF', '#B8741A', '#2E8C82', '#C04A5A', '#7A5BB5', '#5C7F2E'] },
    sorbet: { bg: '#FDEFEA', panel: '#FFFFFF', ink: '#452033', quiet: '#7D5566', line: '#F0CFC8', accent: '#C22C5E', onAccent: '#FFFFFF', second: '#217C70', series: ['#C22C5E', '#217C70', '#E08A3C', '#6F5BB0', '#3F86B5', '#9A7B22'] },
    pine: { dark: true, bg: '#11261F', panel: '#1B372E', ink: '#ECF3EC', quiet: '#A3BBAF', line: '#33544A', accent: '#F1B94E', onAccent: '#1C2A18', second: '#67BE9A', series: ['#F1B94E', '#67BE9A', '#E98363', '#85B7E0', '#C7A5DD', '#C9CF73'] },
    lamplight: { dark: true, bg: '#171B24', panel: '#232936', ink: '#EFF1F5', quiet: '#A4ADBD', line: '#3A4354', accent: '#FF8660', onAccent: '#2A120A', second: '#74BAEB', series: ['#FF8660', '#74BAEB', '#F0CB6A', '#7CCBA2', '#B9A1EE', '#EE93B4'] },
    dusk: { dark: true, bg: '#2B1D38', panel: '#3A2A4A', ink: '#F7EEF5', quiet: '#C3AEC9', line: '#56406A', accent: '#FFB287', onAccent: '#3A1D14', second: '#8FC9E8', series: ['#FFB287', '#8FC9E8', '#F08AA9', '#B7D58A', '#E9D27C', '#B49CF0'] },
  };

  let P = PALETTES.harbour; // the article's palette while it is being made
  let notes = []; // what the kit had to squeeze or could not check

  // ---------------------------------------------------------------- numbers and strings

  const num = (v, places = 1) => String(+Number(v).toFixed(places));
  const sec = (v) => String(+Math.max(0, v).toFixed(3));
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const flat = (parts) => (Array.isArray(parts) ? parts.map(flat).join('') : parts == null || parts === false ? '' : String(parts));
  const warn = (message) => { if (!notes.includes(message)) notes.push(message); };

  /** A colour darker (k below 1) or nearer to white (k from 1 to 2). */
  function shade(hex, k) {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const mixed = c.map((v) => Math.round(k <= 1 ? v * k : v + (255 - v) * Math.min(k - 1, 1)));
    return '#' + mixed.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  /** The colour between two, t from 0 to 1. */
  function mix(a, b, t) {
    const of = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const [x, y] = [of(a), of(b)];
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  /** Numbers that look random and are the same every time. */
  function random(seed = 1) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------------------------------------------------------- animation elements

  function timing(at, dur, loop) {
    return ` begin="${sec(at)}s" dur="${sec(dur)}s" ${loop ? 'repeatCount="indefinite"' : 'fill="freeze"'}`;
  }

  function curve(count, { times, smooth, steps }) {
    if (!times && !smooth) return '';
    const keys = times || Array.from({ length: count }, (_, i) => i / (count - 1));
    const easing = steps ? ' calcMode="discrete"' : smooth ? ` calcMode="spline" keySplines="${Array(count - 1).fill(typeof smooth === 'string' ? smooth : SMOOTH).join(';')}"` : '';
    return ` keyTimes="${keys.map((k) => num(k, 4)).join(';')}"${easing}`;
  }

  /** One attribute through a list of values. Put it inside the element it moves. */
  const animate = (attribute, values, at, dur, o = {}) =>
    `<animate attributeName="${attribute}" values="${values.join(';')}"${curve(values.length, o)}${timing(at, dur, o.loop)}/>`;

  /** translate, rotate or scale through a list of values ('x y', 'angle cx cy', 'k'). */
  const transform = (type, values, at, dur, o = {}) =>
    `<animateTransform attributeName="transform" type="${type}" values="${values.join(';')}"${curve(values.length, o)}${timing(at, dur, o.loop)}/>`;

  /** How far a motion is, from 0 to 1, when u of its time is over: what a player makes of keySplines. */
  function eased(spline, u) {
    if (!spline || u <= 0 || u >= 1) return Math.min(1, Math.max(0, u));
    const [x1, y1, x2, y2] = spline.trim().split(/[\s,]+/).map(Number);
    const at = (a, b, q) => 3 * a * q * (1 - q) ** 2 + 3 * b * q * q * (1 - q) + q ** 3;
    let low = 0, high = 1;
    for (let i = 0; i < 24; i += 1) { const q = (low + high) / 2; if (at(x1, x2, q) < u) low = q; else high = q; }
    return at(y1, y2, low);
  }

  // ---------------------------------------------------------------- coming in, going out, staying alive

  function fade(body, at = 0, dur = 0.5, { out, outDur = 0.4 } = {}) {
    return `<g opacity="0">${animate('opacity', [0, 1], at, dur)}${out === undefined ? '' : animate('opacity', [1, 0], out, outDur)}${flat(body)}</g>`;
  }

  function slide(body, at = 0, { dx = 0, dy = 0, dur = 0.7 } = {}) {
    return `<g opacity="0" transform="translate(${num(dx)} ${num(dy)})">${animate('opacity', [0, 1], at, Math.min(dur, 0.45))}` +
      `${transform('translate', [`${num(dx)} ${num(dy)}`, '0 0'], at, dur, { smooth: '0.2 0.7 0.3 1' })}${flat(body)}</g>`;
  }

  const rise = (body, at = 0, dur = 0.7, dy = 60) => slide(body, at, { dy, dur });

  /** Falls into place and settles. */
  function drop(body, at = 0, { dy = -90, dx = 0, dur = 0.65 } = {}) {
    return `<g opacity="0" transform="translate(${num(dx)} ${num(dy)})">${animate('opacity', [0, 1], at, 0.25)}` +
      `${transform('translate', [`${num(dx)} ${num(dy)}`, `${num(-dx * 0.03)} ${num(-dy * 0.04)}`, '0 0'], at, dur, { times: [0, 0.8, 1], smooth: '0.25 0.6 0.4 1' })}${flat(body)}</g>`;
  }

  function scaled(body, cx, cy, values, at, dur, o) {
    return `<g transform="translate(${num(cx)} ${num(cy)})"><g transform="scale(${num(values[0], 3)})">${transform('scale', values.map((v) => num(v, 3)), at, dur, o)}` +
      `<g transform="translate(${num(-cx)} ${num(-cy)})">${flat(body)}</g></g></g>`;
  }

  /** Grows from its centre (cx, cy), a little too far, and back. */
  const pop = (body, cx, cy, at = 0, { dur = 0.55, from = 0.3, peak = 1.08 } = {}) =>
    `<g opacity="0">${animate('opacity', [0, 1], at, dur * 0.4)}${scaled(body, cx, cy, [from, peak, 1], at, dur, { times: [0, 0.7, 1], smooth: true })}</g>`;

  /** Comes down hard onto the page: for one big character or number. */
  const slam = (body, cx, cy, at = 0, { dur = 0.38, from = 2.4 } = {}) =>
    `<g opacity="0">${animate('opacity', [0, 1], at, dur * 0.6)}${scaled(body, cx, cy, [from, 1], at, dur, { smooth: '0.6 0 0.9 0.6' })}</g>`;

  const float = (body, at = 0, { dx = 0, dy = -12, period = 3 } = {}) =>
    `<g>${transform('translate', ['0 0', `${num(dx)} ${num(dy)}`, '0 0'], at, period, { loop: true, smooth: true })}${flat(body)}</g>`;

  const spin = (body, cx, cy, at = 0, period = 8) =>
    `<g>${transform('rotate', [`0 ${num(cx)} ${num(cy)}`, `360 ${num(cx)} ${num(cy)}`], at, period, { loop: true })}${flat(body)}</g>`;

  const pulse = (body, cx, cy, at = 0, { by = 1.06, period = 2 } = {}) => scaled(body, cx, cy, [1, by, 1], at, period, { loop: true, smooth: true });

  const blink = (body, at = 0, { low = 0.25, period = 1.4 } = {}) => `<g>${animate('opacity', [1, low, 1], at, period, { loop: true })}${flat(body)}</g>`;

  /** A ring that runs outwards once: the echo of a hit. */
  const ring = (cx, cy, at = 0, { r = 60, to = 4, stroke = P.accent, width = 6, dur = 0.9 } = {}) =>
    `<g opacity="0">${animate('opacity', [0, 0.8, 0], at, dur, { times: [0, 0.1, 1] })}` +
    `${scaled(`<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="none" stroke="${stroke}" stroke-width="${num(width)}"/>`, cx, cy, [1, to], at, dur, { smooth: '0.2 0.7 0.3 1' })}</g>`;

  // ---------------------------------------------------------------- words

  let pen = null;
  function measure(s, size, { weight = 400, font = SANS, spacing = 0 } = {}) {
    pen = pen || document.createElement('canvas').getContext('2d');
    pen.font = `${weight} 100px ${font}`;
    return (pen.measureText(String(s)).width * size) / 100 + spacing * String(s).length;
  }

  function fitted(s, o) {
    let size = o.size || 42;
    if (o.max) {
      const wide = measure(s, size, o);
      if (wide > o.max) size = (size * o.max) / wide;
    }
    if (size < SMALLEST && !o.tiny) warn(`"${String(s).slice(0, 16)}" is ${num(size)} units high (at least ${SMALLEST}): shorten it or give it more room.`);
    return size;
  }

  const lettering = (size, { fill, weight, font, spacing }) =>
    ` font-size="${num(size)}"${fill ? ` fill="${fill}"` : ''}${weight && weight !== 400 ? ` font-weight="${weight}"` : ''}${font ? ` font-family="${font}"` : ''}${spacing ? ` letter-spacing="${num(spacing)}"` : ''}`;

  const anchored = (anchor) => (anchor === 'middle' || anchor === 'end' ? ` text-anchor="${anchor}"` : '');

  /** One line. o: size, max (shrinks to fit), fill, weight, anchor, font, spacing, tiny (a label in a drawing nobody must read). */
  function text(x, y, s, o = {}) {
    return `<text x="${num(x)}" y="${num(y)}"${lettering(fitted(s, o), o)}${anchored(o.anchor)}>${esc(s)}</text>`;
  }

  const NOT_FIRST = /^[，。、：；！？）」』”’》】,.;:!?)%…]/;
  const NOT_LAST = /[（「『“‘《【(]$/;

  function broken(passage, size, max, o) {
    const lines = [];
    let line = '';
    for (const piece of passage.match(/[A-Za-z0-9][A-Za-z0-9.,'’%°+\-/:@_]*|\s+|./gu) || ['']) {
      if (line && !NOT_FIRST.test(piece) && measure(line + piece.trimEnd(), size, o) > max) {
        const held = NOT_LAST.exec(line);
        if (held) line = line.slice(0, -1);
        lines.push(line.trimEnd());
        line = (held ? held[0] : '') + piece.trimStart();
      } else line += piece;
    }
    lines.push(line.trimEnd());
    return lines;
  }

  /**
   * Breaks a passage into lines: words and numbers stay whole, no line starts with a closing mark. A last line of one or
   * two characters gets company from the line above, from after a comma when there is one.
   */
  function wrap(s, size, max, o = {}) {
    return String(s).split('\n').flatMap((passage) => {
      const plain = broken(passage, size, max, o);
      const lonely = (list) => list.length > 1 && measure(list[list.length - 1], size, o) < size * 3.05;
      if (!lonely(plain)) return plain;
      const others = [];
      for (let narrow = max - size / 2; narrow > max * 0.5; narrow -= size / 2) {
        const list = broken(passage, size, narrow, o);
        if (list.length > plain.length) break;
        if (!lonely(list)) others.push(list);
      }
      return others.find((list) => /[，。、；：！？,.;:!?]$/.test(list[list.length - 2])) || others[0] || plain;
    });
  }

  /** A passage in lines no wider than max. o: as text, and leading (line height, in sizes). */
  function lines(x, y, s, o = {}) {
    const size = o.size || 42;
    const { max = W - 2 * 84, leading = 1.6, ...rest } = o;
    return (Array.isArray(s) ? s : wrap(s, size, max, rest)).map((line, i) => text(x, y + i * size * leading, line, { ...rest, size, max: max * 1.06 })).join('');
  }

  /** Typed out. Chinese comes character by character; a Latin word or a number comes whole, so another phone's font cannot pull it apart. */
  function type(x, y, s, o = {}) {
    const size = fitted(s, o);
    const { at = 0, step = 0.07, anchor = 'start' } = o;
    const pieces = String(s).match(/[A-Za-z0-9][A-Za-z0-9.,'’%°+\-/:@_]*|./gu) || [];
    const wide = measure(s, size, o);
    let left = anchor === 'middle' ? x - wide / 2 : anchor === 'end' ? x - wide : x;
    let t = at;
    const out = [];
    for (const piece of pieces) {
      if (piece.trim()) {
        out.push(`<text x="${num(left)}" y="${num(y)}" opacity="0">${esc(piece)}${animate('opacity', [0, 1], t, 0.1)}</text>`);
        t += step * Math.max(1, Math.min(piece.length / 2, 4));
      }
      left += measure(piece, size, o);
    }
    return `<g${lettering(size, { ...o, spacing: 0 })}>${out.join('')}</g>`;
  }

  /** How long type() takes, to time what follows it. */
  const typing = (s, step = 0.07) =>
    (String(s).match(/[A-Za-z0-9][A-Za-z0-9.,'’%°+\-/:@_]*|\S/gu) || []).reduce((t, piece) => t + step * Math.max(1, Math.min(piece.length / 2, 4)), 0);

  /** A number that rolls up (or down) to `to` and stays. suffix: a string, or {text, size, fill, weight} for a unit set smaller. */
  function count(x, y, to, o = {}) {
    const { from = 0, at = 0, dur = 1.6, steps = 24, decimals = 0, prefix = '', group = true, linear = false } = o;
    const unit = typeof o.suffix === 'object' ? { size: (o.size || 240) * 0.4, ...o.suffix } : null, suffix = unit ? '' : o.suffix || '';
    let size = o.size || 240;
    const write = (v) => {
      const [whole, part] = Math.abs(v).toFixed(decimals).split('.');
      return `${v < 0 ? '-' : ''}${prefix}${group ? whole.replace(/\B(?=(\d{3})+$)/g, ',') : whole}${part ? `.${part}` : ''}${suffix}`;
    };
    const seen = [];
    for (let i = 0; i <= steps; i++) {
      const k = linear ? i / steps : 1 - (1 - i / steps) ** 2.4;
      const shown = write(i === steps ? to : from + (to - from) * k);
      if (shown !== seen[seen.length - 1]?.shown) seen.push({ shown, t: at + (dur * i) / steps });
    }
    let after = '';
    if (unit) {
      const wide = measure(write(to), size, { weight: 800, ...o }) + measure(unit.text, unit.size, { weight: 800, ...o, ...unit });
      const less = o.max && wide > o.max ? o.max / wide : 1;
      size *= less;
      after = `<tspan${lettering(fitted(unit.text, { size: unit.size * less }), { fill: unit.fill, weight: unit.weight })}>${esc(unit.text)}</tspan>`;
    }
    const last = seen.length - 1;
    const body = seen.map(({ shown, t }, i) =>
      `<text x="${num(x)}" y="${num(y)}" opacity="0">${esc(shown)}${after}<set attributeName="opacity" to="1" begin="${sec(t)}s" ${i === last ? 'fill="freeze"' : `dur="${sec(seen[i + 1].t - t)}s"`}/></text>`).join('');
    return `<g${lettering(unit ? fitted(write(to), { size }) : fitted(write(to), { ...o, size }), { weight: 800, ...o })}${anchored(o.anchor || 'middle')}>${body}</g>`;
  }

  /** A rounded label as wide as its words, centred on (cx, cy). */
  function pill(cx, cy, s, { size = 36, fill = P.accent, ink = P.onAccent, stroke, weight = 700, pad = 32, height = size * 2 } = {}) {
    const w = measure(s, size, { weight }) + pad * 2;
    return `<rect x="${num(cx - w / 2)}" y="${num(cy - height / 2)}" width="${num(w)}" height="${num(height)}" rx="${num(height / 2)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="3"` : ''}/>` +
      text(cx, cy + size * 0.36, s, { size, fill: ink, weight, anchor: 'middle' });
  }

  /** A number in a circle, centred on (cx, cy): every one the same size. */
  const badge = (cx, cy, n, { r = 36, size = r * 1.15, fill = P.accent, ink = P.onAccent, stroke, weight = 800 } = {}) =>
    `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="3"` : ''}/>` +
    text(cx, cy + size * 0.36, n, { size, fill: ink, weight, anchor: 'middle', max: r * 1.7 });

  const rect = (x, y, w, h, fill, { rx = 0, stroke, width = 3, opacity } = {}) =>
    `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${rx ? ` rx="${num(rx)}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${num(width)}"` : ''}${opacity === undefined ? '' : ` opacity="${opacity}"`}/>`;

  const path = (d, { fill = 'none', stroke, width = 6, opacity, dash } = {}) =>
    `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${num(width)}" stroke-linecap="round" stroke-linejoin="round"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${opacity === undefined ? '' : ` opacity="${opacity}"`}/>`;

  // ---------------------------------------------------------------- lines that draw themselves

  let ruler = null;
  function lengthOf(d) {
    ruler = ruler || document.createElementNS('http://www.w3.org/2000/svg', 'path');
    ruler.setAttribute('d', d);
    const length = ruler.getTotalLength();
    if (!length) throw new Error(`draw(): the path "${d.slice(0, 60)}" has no length.`);
    return length;
  }

  /** Draws a path as a pen would. A list of paths is drawn one after the other within `dur`. */
  function draw(d, at = 0, dur = 1, { stroke = P.accent, width = 6, fill = 'none', opacity, cap = 'round', linear = false } = {}) {
    const strokes = (Array.isArray(d) ? d : [d]).map((one) => ({ one, length: lengthOf(one) }));
    const whole = strokes.reduce((sum, { length }) => sum + length, 0);
    let t = at;
    const out = strokes.map(({ one, length }) => {
      const part = (dur * length) / whole;
      const L = Math.ceil(length);
      const over = cap === 'butt' ? 0 : width, gap = L + 2 * width; // the gap hides the round cap while nothing is drawn yet
      const made = `<path d="${one}"${fill === 'none' ? '' : ` fill="${fill}"`} stroke-dasharray="${L} ${num(gap)}" stroke-dashoffset="${num(L + over)}">${animate('stroke-dashoffset', [num(L + over), 0], t, part, strokes.length === 1 && !linear ? { smooth: true } : {})}</path>`;
      t += part;
      return made;
    });
    return `<g fill="none" stroke="${stroke}" stroke-width="${num(width)}" stroke-linecap="${cap}" stroke-linejoin="round"${opacity === undefined ? '' : ` opacity="${opacity}"`}>${out.join('')}</g>`;
  }

  /** A bar that fills from the left. */
  const bar = (x, y, w, h, { at = 0, dur = 0.9, fill = P.accent, track, rx = h / 2 } = {}) =>
    (track ? rect(x, y, track === true ? w : track, h, P.line, { rx }) : '') +
    `<rect x="${num(x)}" y="${num(y)}" width="0" height="${num(h)}" rx="${num(rx)}" fill="${fill}">${animate('width', [0, num(w)], at, dur, { smooth: true })}</rect>`;

  /** Carries something (drawn around 0,0) along a list of points at an even pace. stops: {index: seconds} waits there. */
  function travel(body, points, at = 0, dur = 2, { stops = {}, loop = false } = {}) {
    const far = points.map((p, i) => (i ? Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0));
    const whole = far.reduce((a, b) => a + b, 0) || 1;
    const waiting = Object.values(stops).reduce((a, b) => a + b, 0);
    const all = dur + waiting;
    const values = [], times = [];
    let t = 0;
    points.forEach((p, i) => {
      t += (far[i] / whole) * dur;
      values.push(`${num(p[0])} ${num(p[1])}`);
      times.push(Math.min(1, t / all));
      if (stops[i]) {
        t += stops[i];
        values.push(`${num(p[0])} ${num(p[1])}`);
        times.push(Math.min(1, t / all));
      }
    });
    times[times.length - 1] = 1;
    return `<g transform="translate(${values[0]})">${transform('translate', values, at, all, { times, loop })}${flat(body)}</g>`;
  }

  const motion = (d, at, dur, smooth = SMOOTH, loop = false) =>
    `<animateMotion path="${d}" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="${smooth}"${timing(at, dur, loop)}/>`;

  /** Flies something in along a curve, to the place it is drawn at. from: where it starts, counted from there; by: the point the curve bends towards. */
  const fly = (body, at = 0, { from = [-500, 0], by = [from[0] / 2, Math.min(from[1], 0) - Math.abs(from[0]) * 0.4], dur = 0.6 } = {}) =>
    `<g opacity="0">${animate('opacity', [0, 1], at, 0.1)}<g>${motion(`M${from.map((v) => num(v)).join(' ')}Q${by.map((v) => num(v)).join(' ')} 0 0`, at, dur, '0.2 0.48 0.24 1')}${flat(body)}</g></g>`;

  /** Carries something (drawn around 0,0) along a curve: d is the path. It is seen from `at` on. */
  const follow = (body, d, at = 0, dur = 2, { loop = false } = {}) =>
    `<g opacity="0">${animate('opacity', [0, 1], at, 0.2)}<g>${motion(d, at, dur, SMOOTH, loop)}${flat(body)}</g></g>`;

  // ---------------------------------------------------------------- cards, pictures, something to tap

  /** Cards fly out of one point to their places. items: [{x, y, w, h, body}], body drawn from the card's own top left. */
  function fan(items, { from = [W / 2, 300], at = 0, step = 0.1, dur = 0.7 } = {}) {
    return items.map(({ x, y, w, h, body }, i) => {
      const t = at + i * step;
      const start = `${num(from[0])} ${num(from[1])}`;
      const end = `${num(x + w / 2)} ${num(y + h / 2)}`;
      return `<g opacity="0" transform="translate(${start})">${animate('opacity', [0, 1], t, 0.25)}${transform('translate', [start, end], t, dur, { smooth: '0.2 0.7 0.3 1' })}` +
        `<g transform="scale(0.2)">${transform('scale', [0.2, 1], t, dur, { smooth: '0.2 0.7 0.3 1' })}<g transform="translate(${num(-w / 2)} ${num(-h / 2)})">${flat(body)}</g></g></g>`;
    }).join('');
  }

  /** What is under `cover` shows when the reader taps it, or by itself after `auto` seconds. */
  function tap(cover, under, { auto = 5 } = {}) {
    return `${flat(under)}<g><animate attributeName="opacity" values="1;0" begin="click;${sec(auto)}s" dur="0.4s" fill="freeze" restart="never"/>` +
      `<g><animateTransform attributeName="transform" type="translate" values="0 0;3000 0" begin="click+0.45s;${sec(auto + 0.45)}s" dur="0.01s" fill="freeze" restart="never"/>${flat(cover)}</g></g>`;
  }

  function image(src, x, y, w, h) {
    if (/^(https?:|data:|\/\/)/i.test(src) && !/^https:\/\/mmbiz\.qpic\.cn\//.test(src)) warn(`The picture ${src.slice(0, 60)} is not a file of this page: save it beside index.html first.`);
    return `<image href="${esc(src)}" x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" preserveAspectRatio="xMidYMid slice"/>`;
  }

  /** Pictures shown in turn in one place: 'once' stops on the last, 'loop' starts again after `hold` seconds. */
  function frames(files, { x, y, w, h, at = 0, step = 0.16, mode = 'once', hold = 0, soft = 0.12 }) {
    const first = image(files[0], x, y, w, h);
    if (mode === 'once') return first + files.slice(1).map((src, i) => `<g opacity="0">${animate('opacity', [0, 1], at + (i + 1) * step, soft)}${image(src, x, y, w, h)}</g>`).join('');
    const period = files.length * step + hold;
    return first + files.slice(1).map((src, i) => {
      const on = ((i + 1) * step) / period;
      return `<g opacity="0">${animate('opacity', [0, 1], at, period, { times: [0, on], steps: true, loop: true })}${image(src, x, y, w, h)}</g>`;
    }).join('');
  }

  // ---------------------------------------------------------------- isometric drawing
  // x runs down to the right, y down to the left, z up. One cell is `s` units. The viewer looks along (-1, -1, -1).

  const COS = Math.cos(Math.PI / 6);

  function iso(ox, oy, s = 30) {
    const p = (x, y, z = 0) => [ox + (x - y) * COS * s, oy + (x + y) * 0.5 * s - z * s];
    const face = (points, fill, edge) => `<path d="M${points.map(([x, y]) => `${num(x)} ${num(y)}`).join('L')}Z" fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="1.5" stroke-linejoin="round"` : ''}/>`;
    const onto = (kind) => (x, y, z, body) => {
      const [e, f] = p(x, y, z);
      const m = { top: [COS, 0.5, -COS, 0.5], left: [COS, 0.5, 0, 1], right: [COS, -0.5, 0, 1] }[kind];
      return `<g transform="matrix(${m.map((v) => num(v, 3)).join(' ')} ${num(e)} ${num(f)})">${flat(body)}</g>`;
    };
    const top = onto('top'), left = onto('left'), right = onto('right');

    /** A block. o: top/left/right (colours), onTop/onLeft/onRight (flat SVG laid on that face, from its own top left corner), edge (false: no outline), opacity. */
    function box(x, y, z, w, d, h, color, o = {}) {
      const edge = o.edge === false ? null : shade(color, 0.62);
      const body = face([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], o.left || shade(color, 0.86), edge) +
        face([p(x + w, y + d, z + h), p(x + w, y, z + h), p(x + w, y, z), p(x + w, y + d, z)], o.right || shade(color, 0.72), edge) +
        face([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], o.top || color, edge) +
        (o.onLeft ? left(x, y + d, z + h, o.onLeft) : '') + (o.onRight ? right(x + w, y + d, z + h, o.onRight) : '') + (o.onTop ? top(x, y, z + h, o.onTop) : '');
      return o.opacity === undefined ? body : `<g opacity="${o.opacity}">${body}</g>`;
    }

    /** A flat disc lying at height z, its radius in cells. */
    const disc = (x, y, z, r, fill, { stroke, width = 3, body = '' } = {}) =>
      top(x, y, z, `<circle r="${num(r * s)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${num(width)}"` : ''}>${body}</circle>`);

    /** An upright cylinder standing on z, (x, y) the middle of its foot. */
    function cylinder(x, y, z, r, h, color) {
      const at = (a, up) => p(x + r * Math.cos(a), y + r * Math.sin(a), z + up);
      const arc = (a0, a1, up, n = 8) => Array.from({ length: n + 1 }, (_, i) => at(a0 + ((a1 - a0) * i) / n, up));
      const q = Math.PI / 4;
      return face([...arc(-q, q, h), ...arc(q, -q, 0)], shade(color, 0.74)) + face([...arc(q, 3 * q, h), ...arc(3 * q, q, 0)], shade(color, 0.88)) + disc(x, y, z + h, r, color);
    }

    /** Draws parts in the right order, whatever order they are given in, each dropping into place.
     *  A part: {box: [x,y,z,w,d,h], color, …box options}, {cylinder: [x,y,z,r,h], color}, or {space: [x,y,z,w,d,h], svg}. */
    function build(parts, { at = 0, step = 0.12, dy = -80, still = false } = {}) {
      const solid = parts.map((part) => {
        const c = part.cylinder;
        const [x, y, z, w, d, h] = part.box || part.space || [c[0] - c[3], c[1] - c[3], c[2], c[3] * 2, c[3] * 2, c[4]];
        return { part, lo: [x, y, z], hi: [x + w, y + d, z + h] };
      });
      const e = 1e-6;
      const meet = (a, b) => [[0, 1], [0, 2], [1, 2]].every(([i, j]) => a.lo[i] - a.hi[j] < b.hi[i] - b.lo[j] - e && b.lo[i] - b.hi[j] < a.hi[i] - a.lo[j] - e);
      const behind = (a, b) => meet(a, b) && [0, 1, 2].some((i) => a.hi[i] <= b.lo[i] + e);
      const order = [], state = new Map();
      const visit = (one) => {
        if (state.has(one)) return;
        state.set(one, 1);
        for (const other of solid) if (other !== one && behind(other, one)) visit(other);
        order.push(one);
      };
      [...solid].sort((a, b) => a.lo[0] + a.lo[1] + a.lo[2] - b.lo[0] - b.lo[1] - b.lo[2]).forEach(visit);
      return order.map(({ part }, i) => {
        const body = part.svg !== undefined ? flat(part.svg) : part.box ? box(...part.box, part.color, part) : cylinder(...part.cylinder, part.color);
        return still ? body : drop(body, at + i * step, { dy });
      }).join('');
    }

    return { p, s, box, disc, cylinder, build, top, left, right };
  }

  // ---------------------------------------------------------------- a journey: small scenes on one road

  /** From a to b along the two ground directions only, so that the road lies on the ground. */
  function bends(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const side = dy - Math.abs(dx) / (2 * COS);
    if (side < 2) return [a, b];
    const main = (dy + Math.abs(dx) / (2 * COS)) / 2, way = dx > 0 ? 1 : -1;
    const one = [a[0] + way * main * COS, a[1] + main / 2];
    return [a, one, [one[0] - way * side * COS, one[1] + side / 2], b];
  }

  const along = (points) => points.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0), 0);

  function road(points, at, dur, { width = 44, color = P.line, dash = P.panel } = {}) {
    const line = (shift) => `M${points.map(([x, y]) => `${num(x)} ${num(y + shift)}`).join('L')}`;
    const whole = along(points);
    let gone = 0;
    const marks = [];
    points.slice(1).forEach((to, i) => {
      const from = points[i], far = Math.hypot(to[0] - from[0], to[1] - from[1]);
      for (let d = 26; d + 18 < far - 12; d += 46) {
        const q = (k) => `${num(from[0] + ((to[0] - from[0]) * k) / far)} ${num(from[1] + ((to[1] - from[1]) * k) / far)}`;
        marks.push(`<path d="M${q(d)}L${q(d + 18)}" opacity="0">${animate('opacity', [0, 1], at + (dur * (gone + d)) / whole, 0.1)}</path>`);
      }
      gone += far;
    });
    return draw(line(9), at, dur, { stroke: shade(color, 0.86), width }) + draw(line(0), at, dur, { stroke: color, width }) + `<g stroke="${dash}" stroke-width="4">${marks.join('')}</g>`;
  }

  /**
   * One tall screen: scenes to the left and right of a zig-zag road, a card beside each, a dot that travels from one to
   * the next. stops: [{tag, title, body, build(iso, accent, palette) → parts for iso.build}] on a plot of 8 × 8 cells.
   * head: {kicker, title, sub}; end: {title, sub}; stay: seconds at each stop.
   */
  function journey({ name = 'Journey', head, stops, end, stay = 2.5 }) {
    const S = 29, CARD = 500, LEFT = 264, RIGHT = W - 264;
    const top = head ? 420 : 120;
    const made = { name, stills: [] };
    made.draw = (kit, p) => {
      made.stills.length = 0;
      const back = [], scenes = [], front = [], route = [];
      if (head) {
        if (head.kicker) front.push(fade(text(84, 140, head.kicker, { size: 36, weight: 700, fill: p.accent }), 0.1));
        front.push(rise(text(84, 240, head.title, { size: 84, weight: 800, max: 912 }), 0.2));
        if (head.sub) front.push(fade(lines(84, 318, head.sub, { size: 40, fill: p.quiet }), 0.6));
      }
      const words = stops.map((stop) => wrap(stop.body || '', 36, CARD - 76));
      const tall = words.map((w) => 178 + w.length * 56);
      const at = [];
      let y = top + 210;
      stops.forEach((_, i) => {
        if (i) y += Math.max(590, tall[i - 1] + 90);
        at.push([i % 2 ? RIGHT : LEFT, y]);
      });
      let t = head ? 1.1 : 0.2;
      stops.forEach((stop, i) => {
        const [cx, cy] = at[i], accent = p.series[i % p.series.length];
        const space = iso(cx, cy - 4 * S, S);
        const ground = space.box(0, 0, -0.5, 8, 8, 0.5, mix(p.bg, accent, 0.2), { edge: false });
        scenes.push(slide(ground, t, { dx: cx < W / 2 ? -60 : 60, dur: 0.6 }));
        const parts = stop.build(space, accent, p);
        scenes.push(Array.isArray(parts) && parts.every((one) => typeof one === 'object') ? space.build(parts, { at: t + 0.45 }) : flat(parts));
        const x = cx < W / 2 ? W - 44 - CARD : 44, top2 = cy - tall[i] / 2 + 10;
        front.push(slide([rect(x, top2, CARD, tall[i], p.panel, { rx: 20 }), text(x + 38, top2 + 62, stop.tag || `${i + 1}`, { size: 32, weight: 700, fill: p.dark ? accent : shade(accent, 0.86), max: CARD - 76 }),
          text(x + 38, top2 + 122, stop.title, { size: 48, weight: 800, max: CARD - 76 }), lines(x + 38, top2 + 186, words[i], { size: 36, leading: 56 / 36, max: CARD - 76, fill: p.quiet })], t + 0.5, { dx: cx < W / 2 ? 60 : -60 }));
        route.push({ t, p: [cx, cy] });
        t += stay;
        made.stills.push({ t: t - 0.05, y: Math.max(0, cy - 560), h: Math.min(cy, 560) + Math.max(330, tall[i] / 2 + 70), name: stop.title });
        const next = at[i + 1] || [W / 2, cy + Math.max(470, tall[i] / 2 + 250)];
        const way = bends([cx, cy], next), takes = Math.max(0.8, along(way) / 900);
        back.push(road(way, t, takes, { color: mix(p.bg, p.line, 0.9) }));
        let gone = 0;
        route[route.length - 1].leave = t;
        way.slice(1).forEach((q, k) => { gone += along([way[k], q]); route.push({ t: t + (takes * gone) / along(way), p: q }); });
        route.pop();
        t += takes;
        if (!at[i + 1]) route.push({ t, p: next });
      });
      const last = route[route.length - 1].p;
      const t0 = route[0].t, all = route[route.length - 1].t - t0, values = [], times = [];
      for (const r of route) {
        for (const when of r.leave ? [r.t, r.leave] : [r.t]) { values.push(r.p.map((v) => num(v)).join(' ')); times.push((when - t0) / all); }
      }
      const dot = `<circle r="26" fill="${p.accent}" opacity="0.25"/><circle r="14" fill="${p.accent}"/>`;
      back.push(`<g transform="translate(${values[0]})">${transform('translate', values, t0, all, { times })}${dot}</g>`);
      made.h = Math.ceil(last[1] + 120);
      if (end) {
        front.push(rise(text(W / 2, last[1] + 140, end.title, { size: 64, weight: 800, anchor: 'middle', max: 912 }), t));
        if (end.sub) front.push(fade(lines(W / 2, last[1] + 220, end.sub, { size: 40, fill: p.quiet, anchor: 'middle', max: 860 }), t + 0.4));
        made.h = Math.ceil(last[1] + 340);
      }
      return [back, scenes, front];
    };
    return made;
  }

  // ---------------------------------------------------------------- how the page grows
  // Nothing can scroll an article. What takes a reader along is a bottom edge that keeps moving, a strip at a time, each
  // as something comes in there. The kit reads off a finished screen when each thing comes in and where it stands.

  const OPEN = 1540; // the first height: about a phone's screen
  const STEP = { least: 86, most: 756, apart: 0.9, still: 2.6, lead: 0.45, margin: 48 }; // units and seconds

  /** Every shape and line of a screen: when it comes in (null: it is simply there), its top and bottom once at rest, and the points its lower edge passes on the way. */
  function things(drawn, h) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('style', `position:absolute;left:0;top:0;width:${W}px;height:${h}px;max-width:none;visibility:hidden;overflow:visible;pointer-events:none`);
    svg.setAttribute('viewBox', `0 0 ${W} ${h}`);
    svg.innerHTML = `<g font-family="${SANS}">${drawn}</g>`;
    document.body.append(svg);
    try {
      const gates = new Map(), growing = new Map(), moving = new Map();
      const own = new Map();
      for (const a of svg.querySelectorAll('animate,animateTransform,animateMotion,set')) {
        const begins = [...(a.getAttribute('begin') || '0s').matchAll(/(?:^|;)\s*([\d.]+)s/g)].map((m) => Number(m[1]));
        const values = a.hasAttribute('values') ? a.getAttribute('values').split(';') : [a.getAttribute('to')];
        const one = { name: a.localName === 'animateMotion' ? 'motion' : a.getAttribute('attributeName'), type: a.getAttribute('type'), at: begins.length ? Math.min(...begins) : Infinity, dur: Number(/^[\d.]+/.exec(a.getAttribute('dur') || '0')?.[0] || 0),
          values, times: a.hasAttribute('keyTimes') ? a.getAttribute('keyTimes').split(';').map(Number) : values.map((_, i) => i / Math.max(1, values.length - 1)),
          splines: a.getAttribute('calcMode') === 'spline' && a.hasAttribute('keySplines') ? a.getAttribute('keySplines').split(';') : null, jumps: a.getAttribute('calcMode') === 'discrete',
          loop: a.getAttribute('repeatCount') === 'indefinite', path: a.getAttribute('path'), tapped: /click|touchstart/.test(a.getAttribute('begin') || '') };
        own.set(a.parentNode, [...(own.get(a.parentNode) || []), one]);
      }
      svg.querySelectorAll('animate,animateTransform,animateMotion,set').forEach((a) => a.remove());
      for (const [el, list] of own) {
        list.sort((a, b) => a.at - b.at);
        const seen = list.filter((a) => a.name === 'opacity');
        if (seen.length && Number(el.getAttribute('opacity') ?? 1) === 0) {
          const first = seen.find((a) => a.values.some((v) => Number(v) > 0));
          gates.set(el, { enter: first ? first.at : Infinity, brief: first && !first.loop && Number(first.values[first.values.length - 1]) === 0 });
        } else {
          const gone = seen.find((a) => !a.loop && Number(a.values[a.values.length - 1]) === 0);
          if (gone) gates.set(el, { enter: 0, still: true, leave: gone.at });
        }
        // Where a body is taken: shifts are [x, y] from where the drawing puts it, the last one where it rests
        const shifts = list.filter((a) => !a.tapped && (a.name === 'motion' || (a.name === 'transform' && a.type === 'translate'))).map((a) => {
          const pair = (v) => { const [x, y = 0] = v.trim().split(/[\s,]+/).map(Number); return [x, y]; };
          if (a.name !== 'motion') return { ...a, places: a.values.map(pair) };
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          line.setAttribute('d', a.path);
          const length = line.getTotalLength(), places = Array.from({ length: 25 }, (_, i) => { const q = line.getPointAtLength((length * i) / 24); return [q.x, q.y]; });
          return { ...a, places, whole: true };
        });
        const base = /translate\(\s*([-\d.]+)[\s,]*([-\d.]*)/.exec(el.getAttribute('transform') || ''), rest = base ? [Number(base[1]), Number(base[2] || 0)] : [0, 0];
        for (const a of list) {
          if (a.name === 'transform' && !a.loop && !a.tapped) el.setAttribute('transform', `${a.type}(${a.values[a.values.length - 1]})`);
          else if (a.name === 'motion' && !a.loop) el.setAttribute('transform', `translate(${shifts.find((one) => one.path === a.path).places[24].join(' ')})`);
          else if (['width', 'height', 'd', 'y', 'cy', 'stroke-dashoffset'].includes(a.name) && !a.loop && !a.tapped) {
            growing.set(el, [...(growing.get(el) || []), { ...a, zero: Number(el.getAttribute(a.name)) === 0 }]);
          }
        }
        if (shifts.length) moving.set(el, { shifts, start: shifts.some((a) => a.name === 'motion') ? [0, 0] : rest, end: shifts.some((a) => a.loop) ? (shifts[0].name === 'motion' ? [0, 0] : rest) : shifts[shifts.length - 1].places[shifts[shifts.length - 1].places.length - 1] });
      }
      // How far along its list of values a motion is at second t
      const along = (a, t) => {
        const u = a.loop ? ((t - a.at) / a.dur) % 1 : Math.min(1, a.dur ? (t - a.at) / a.dur : 1), steps = a.times.length - 1;
        let k = 0;
        while (k < steps - 1 && u >= a.times[k + 1]) k += 1;
        const part = (u - a.times[k]) / (a.times[k + 1] - a.times[k] || 1);
        return a.jumps ? (u >= 1 ? steps : k) : k + eased(a.splines && a.splines[k], part);
      };
      const between = (list, q) => { const k = Math.min(list.length - 2, Math.floor(q)), f = q - k; return list[k].map((v, i) => v + (list[k + 1][i] - v) * f); };
      const placeAt = (mover, t) => {
        const a = [...mover.shifts].reverse().find((one) => one.at <= t);
        return !a ? mover.start : a.places.length < 2 ? a.places[0] : between(a.places, a.whole ? (along({ ...a, times: a.times.length > 1 && !a.path ? a.times : [0, 1] }, t)) * 24 : along(a, t));
      };
      const zero = svg.getBoundingClientRect().top;
      const found = [];
      for (const el of svg.querySelectorAll('text,path,rect,circle,ellipse,line,polyline,polygon,image')) {
        let enter = null, leave = Infinity, brief = false;
        const ways = [];
        for (let up = el; up !== svg; up = up.parentNode) {
          const gate = gates.get(up);
          if (gate) { if (!gate.still) enter = Math.max(enter || 0, gate.enter); brief = brief || gate.brief; leave = Math.min(leave, gate.leave || Infinity); }
          if (moving.has(up)) ways.push({ ...moving.get(up), on: up.parentNode.getScreenCTM() });
        }
        const grows = growing.get(el) || [], grow = grows.find((a) => a.name !== 'width') || grows[0];
        for (const a of grows) if (a.name !== 'stroke-dashoffset' && a.name !== 'd') el.setAttribute(a.name, a.values[a.values.length - 1]);
        const box = el.getBoundingClientRect();
        if (brief || enter === Infinity || box.right <= 0 || box.left >= W || (!box.width && !box.height)) continue;
        const inset = el.localName === 'text' ? box.height * 0.2 : 0;
        const top = box.top - zero + inset;
        let bottom = box.bottom - zero - inset, points = null;
        const m = el.getScreenCTM(), down = (x, y) => m.b * x + m.d * y + m.f - zero;
        if (grow && (grow.name === 'stroke-dashoffset' ? el.getTotalLength : grow.zero && grow.name === 'height')) {
          const from = Math.max(enter || 0, grow.at);
          if (grow.name === 'stroke-dashoffset') {
            const length = el.getTotalLength();
            points = Array.from({ length: 13 }, (_, i) => { const t = grow.at + (grow.dur * i) / 12, q = el.getPointAtLength(length * along(grow, t) / (grow.values.length - 1)); return { t: Math.max(from, t), y: down(q.x, q.y) }; });
          } else {
            const x = Number(el.getAttribute('x') || 0), y = Number(el.getAttribute('y') || 0), full = Number(grow.values[grow.values.length - 1]);
            points = Array.from({ length: 9 }, (_, i) => { const t = grow.at + (grow.dur * i) / 8; return { t: Math.max(from, t), y: Math.max(down(x, y), down(x, y + (full * along(grow, t)) / (grow.values.length - 1))) }; });
          }
          enter = from;
        } else if (enter !== null && box.height && grows.some((a) => a.name !== 'width' && a.name !== 'stroke-dashoffset')) {
          // a shape that changes its height or place by its own attributes: measured as it changes
          const own = grows.filter((a) => a.name !== 'width' && a.name !== 'stroke-dashoffset'), from = Math.min(...own.map((a) => a.at)), to = Math.max(...own.map((a) => a.at + a.dur));
          const first = new Map(own.map((a) => [a, a.values[0].match(/-?[\d.]+/g).map(Number)]));
          points = [];
          for (let i = 0; i <= 16; i += 1) {
            const t = from + ((to - from) * i) / 16;
            for (const a of own) {
              const lists = a.values.map((v) => (v.match(/-?[\d.]+/g) || []).map(Number));
              let n = 0;
              const now = t < a.at || lists.length < 2 || lists.some((list) => list.length !== first.get(a).length) ? lists[0] : between(lists, along(a, t));
              el.setAttribute(a.name, a.values[0].replace(/-?[\d.]+/g, () => num(now[n++], 2)));
            }
            points.push({ t: Math.max(enter, t), y: el.getBoundingClientRect().bottom - zero });
          }
          points.unshift({ t: enter, y: points[0].y });
          for (const a of own) el.setAttribute(a.name, a.values[a.values.length - 1]);
          bottom = el.getBoundingClientRect().bottom - zero;
        }
        // A body that is carried: where it is, every tenth of a second. A short entrance counts by the place it comes to.
        const shows = enter || 0, carried = ways.filter((way) => way.shifts.some((a) => a.dur > 1 || a.at > shows + 0.1));
        let moves = null;
        if (carried.length) {
          const all = carried.flatMap((way) => way.shifts), to = Math.max(...all.map((a) => a.at + a.dur)), from = Math.min(shows, ...all.map((a) => a.at));
          moves = [];
          for (let t = Math.max(shows, from); t < to + 0.05; t += Math.max(0.1, (to - from) / 200)) {
            moves.push({ t, away: all.some((a) => a.at <= t), by: carried.reduce((sum, way) => { const [x, y] = placeAt(way, Math.min(t, to)); return sum + way.on.b * (x - way.end[0]) + way.on.d * (y - way.end[1]); }, 0) });
          }
          if (moves.every(({ by }) => Math.abs(by) < STEP.margin)) moves = null;
          else points = moves.map(({ t, by }) => ({ t, y: bottom + by }));
        }
        found.push({ what: (el.textContent || '').trim() || `a ${el.localName}`, enter, leave, top, bottom, moves, points: points || [{ t: enter, y: bottom }] });
      }
      return found;
    } finally { svg.remove(); }
  }

  /** What a screen asks of the page: [{t, y}] in its own seconds and units, the lowest edge wanted by then. */
  function wanted(screen, seen, h, dur) {
    if (screen.reveal === 'whole') return [{ t: 0, y: h, fixed: true, whole: true }];
    if (Array.isArray(screen.reveal)) {
      const list = screen.reveal.map(([t, y]) => ({ t, y: Math.min(y, h), fixed: true }));
      return list.length && list[list.length - 1].y >= h ? list : [...list, { t: Math.max(0, dur - STEP.apart), y: h }];
    }
    const timed = seen.filter((one) => one.enter !== null);
    const list = timed.flatMap(({ points }) => points);
    for (const one of seen) { // what is simply there opens after what comes in above its lower edge, and a cover in time to be tapped
      if (one.enter !== null) continue;
      if (one.moves) list.push(...one.points.filter(({ t }) => t > 0));
      const before = timed.filter((other) => other.bottom <= one.bottom + 1 && other.enter <= one.leave - 3).map((other) => other.enter);
      list.push({ t: before.length ? Math.max(...before) : 0, y: one.moves ? one.points[0].y : one.bottom });
    }
    const wants = list.filter(({ y }) => y > 0).map(({ t, y }) => ({ t, y: Math.min(h, y + STEP.margin) }));
    const lowest = Math.max(0, ...wants.map(({ y }) => y));
    const when = Math.min(...wants.filter(({ y }) => y === lowest).map(({ t }) => t), dur);
    return [...wants, { t: h - lowest <= W / 4 ? when : Math.min(when + 1, Math.max(0, dur - STEP.apart)), y: h }];
  }

  /** The steps the page opens in: [{t, y, dur}], from everything wanted in the whole article and the lower edge of each screen. */
  function strides(wants, first, parts) {
    const edges = parts.map((part) => part.y + part.h);
    const entries = parts.flatMap((part) => part.seen.flatMap((one) => (one.moves || [{ t: one.enter || 0, by: 0 }]).map(({ t, by }) => ({ t: part.t + t * part.rate, from: part.y + one.top + by, to: part.y + one.bottom + by }))));
    const filled = (from, to) => Math.min(...entries.filter((one) => Math.min(one.to, to) - Math.max(one.from, from) > 20).map((one) => one.t)); // when a strip has something in it
    const steps = [];
    let now = first, last = -Infinity;
    const put = (t, y, whole) => { steps.push({ t, y, dur: whole ? 1 : Math.min(0.85, 0.5 + (0.35 * (y - now)) / STEP.most) }); now = y; last = t; };
    const list = [];
    for (const one of [...wants].sort((a, b) => a.t - b.t || a.y - b.y)) if (one.y > (list.length ? list[list.length - 1].y : first) + 1) list.push(one);
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].y <= now + 1) continue;
      if (list[i].fixed) { put(Math.max(list[i].t, last + 0.3), list[i].y, list[i].whole); continue; }
      const start = Math.max(0, list[i].t - STEP.lead, last + STEP.apart);
      while (i + 1 < list.length && !list[i + 1].fixed && list[i + 1].t - STEP.lead < start + STEP.apart) i += 1;
      let y = Math.max(list[i].y, now + STEP.least);
      const edge = edges.find((one) => one > now + 1);
      if (list[i].y <= edge && edge - y < STEP.least) y = edge;
      const count = Math.max(1, Math.ceil((y - now) / STEP.most - 0.05)), size = (y - now) / count;
      for (let k = 0; k < count; k += 1) { // a tall reveal starts early, but no strip opens long before something is in it
        const early = start - (count - 1 - k) * STEP.apart, there = filled(now, now + size);
        put(Math.max(0, last + STEP.apart, Math.min(start + k * STEP.apart, Math.max(early, there === Infinity ? early : there - STEP.lead))), k === count - 1 ? y : now + size);
      }
    }
    steps.forEach((step, i) => { if (steps[i + 1]) step.dur = Math.min(step.dur, steps[i + 1].t - step.t); });
    return steps;
  }

  /** The page's lower edge at a second of the article, in the middle of a step too. */
  const heightAt = (steps, first, when) => steps.reduce((y, step) => (step.t >= when ? y : y + (step.y - y) * eased(SMOOTH, (when - step.t) / step.dur)), first);

  /** Says where a page that grows would lose its reader: it stands still, or opens on what is still empty. */
  function paced(steps, first, parts) {
    const own = (part, t) => num((t - part.t) / part.rate);
    const quote = (s) => `“${s.slice(0, 16)}”`;
    [{ t: 0, y: first }, ...steps].forEach((step, i) => {
      const next = steps[i];
      if (!next) return;
      const part = parts.find((one) => (step.t + next.t) / 2 < one.t + one.dur) || parts[parts.length - 1];
      if (next.t - step.t > (!i ? 5 : part.waits ? 6 : STEP.still) && part.reveal !== 'whole') {
        warn(`${part.title}: the page stands still for ${num(next.t - step.t)} s, from second ${own(part, Math.max(step.t, part.t))}: let something new come in lower down by then, or make the wait shorter.`);
      }
    });
    for (const part of parts) {
      if (part.reveal === 'whole') continue;
      const timed = part.seen.filter((one) => one.enter !== null).map((one) => ({ ...one, when: part.t + one.enter * part.rate, from: part.y + one.top, to: part.y + one.bottom }));
      for (const one of timed) {
        const open = steps.reduce((y, step) => (step.t + step.dur / 2 <= one.when + 1 ? Math.max(y, step.y) : y), first);
        if ((one.from + one.to) / 2 > open && one.points.length === 1 && one.bottom <= part.h) { warn(`${part.title}: ${quote(one.what)} comes in at second ${num(one.enter)}, below what the page has opened.`); break; }
      }
      // A body that is carried faster than the page opens under it
      let worst = null;
      for (const one of part.seen) {
        for (const { t, by, away } of one.moves || []) {
          if (!away) continue; // it came in with the rest, and has not moved yet
          const low = Math.min(part.y + one.bottom + by, part.y + part.h), under = low - heightAt(steps, first, part.t + t * part.rate);
          if (under > 36 && under > (one.bottom - one.top) / 4 && (!worst || under > worst.under)) worst = { one, t, under };
        }
      }
      if (worst) warn(`${part.title}: ${quote(worst.one.what)} is carried below what the page has opened, most at second ${num(worst.t)} (${num(worst.under, 0)} units): give it longer on the way, or a shorter way down.`);
      // A strip that opens on nothing, where something comes in much later
      let before = part.y;
      for (const step of steps) {
        if (step.y <= part.y || before >= part.y + part.h) continue;
        const top = Math.max(before, part.y), low = Math.min(step.y, part.y + part.h);
        before = Math.max(before, step.y);
        const there = [...timed.filter((one) => one.when <= step.t + 1.5), ...part.seen.filter((one) => one.enter === null).map((one) => ({ from: part.y + one.top, to: part.y + one.bottom }))].sort((a, b) => a.from - b.from);
        let free = top;
        const gaps = [];
        for (const one of there) { if (one.from > free) gaps.push([free, Math.min(one.from, low)]); free = Math.max(free, one.to); }
        gaps.push([free, low]);
        const late = timed.find((one) => one.when > step.t + 3 && gaps.some(([a, b]) => b - a > W * 0.25 && Math.min(one.to, b) - Math.max(one.from, a) > 0.5 * (one.to - one.from)));
        if (late) { warn(`${part.title}: ${quote(late.what)} comes in at second ${num(late.enter)}, above what came in at second ${own(part, Math.max(part.t, step.t + STEP.lead))}: let things come in from top to bottom.`); break; }
      }
    }
  }

  // ---------------------------------------------------------------- the whole article

  /** Moves a screen's times to their place in the article. Refuses a time that hangs on another element: WeChat removes ids. */
  function retime(svg, start, rate) {
    return svg.replace(/<(animate|animateTransform|animateMotion|set)\b(?![^>]*\bbegin=)/g, '<$1 begin="0s"')
      .replace(/\bbegin="([^"]*)"/g, (_, all) => `begin="${all.split(';').map((one) => {
        const plain = /^\s*([\d.]+)s\s*$/.exec(one);
        if (plain) return `${sec(start + Number(plain[1]) * rate)}s`;
        const own = /^\s*(click|touchstart)(?:\+([\d.]+)s)?\s*$/.exec(one);
        if (own) return own[1] + (own[2] ? `+${sec(Number(own[2]) * rate)}s` : '');
        throw new Error(`begin="${one}" cannot be used: write seconds ("1.2s") or "click". WeChat removes ids, so nothing can start when another element ends.`);
      }).join(';')}"`)
      .replace(/\bdur="([\d.]+)s"/g, (_, v) => `dur="${sec(Number(v) * rate)}s"`);
  }

  /** When the last animation that ends has ended. */
  function ending(svg) {
    let end = 0;
    for (const [, body] of svg.matchAll(/<(?:animate|animateTransform|animateMotion|set)\b([^>]*)>/g)) {
      const begins = [...(/\bbegin="([^"]*)"/.exec(body)?.[1] || '0s').matchAll(/(?:^|;)\s*([\d.]+)s/g)].map((m) => Number(m[1]));
      const dur = /repeatCount="indefinite"/.test(body) ? 0 : Number(/\bdur="([\d.]+)s"/.exec(body)?.[1] || 0);
      if (begins.length) end = Math.max(end, Math.min(...begins) + dur);
    }
    return end;
  }

  function copyable(list, p) {
    if (!list || !list.length) return '';
    return `<section style="padding:20px 18px 24px;background-color:${p.bg};">${list.map((line, i) =>
      `<p style="margin:0 0 8px;font-size:${i ? 13 : 15}px;line-height:1.7;color:${i ? p.quiet : p.ink};${i ? '' : 'font-weight:600;'}word-break:break-word;">${esc(line)}</p>`).join('')}</section>`;
  }

  /**
   * Makes the article's HTML. screens: [{name, h, draw(kit, palette), hold, dur, reveal, stills}].
   * hold: seconds to read once everything has come in (1.2). speed: 1.2 plays a fifth faster.
   * notes: lines of plain text under the picture that readers can copy (sources, links); the first is its heading.
   */
  function compose({ palette = 'harbour', screens, speed = 1, hold = 1.2, notes: plain }) {
    notes = [];
    P = typeof palette === 'string' ? PALETTES[palette] : { ...PALETTES.harbour, ...palette };
    if (!P) throw new Error(`No palette "${palette}": ${Object.keys(PALETTES).join(', ')}.`);
    if (!screens || !screens.length) throw new Error('article(): screens is empty.');
    const rate = 1 / speed;
    const ready = screens.map((screen, i) => {
      const name = screen.name || `Screen ${i + 1}`;
      let drawn;
      try { drawn = flat(screen.draw(kit, P)); } catch (error) { error.message = `${name}: ${error.message}`; throw error; }
      const h = screen.h || 1700;
      const end = ending(drawn);
      const dur = screen.dur || end + (screen.hold === undefined ? hold : screen.hold);
      if (dur < end) warn(`${name} lasts ${num(dur)} s, but its motion needs ${num(end)} s.`);
      let seen;
      try { seen = things(drawn, h); } catch (error) { error.message = `${name}: ${error.message}`; throw error; }
      return { screen, name, drawn, h, dur, seen };
    });
    const lay = () => {
      const wants = [], parts = [];
      let y = 0, t = 0;
      ready.forEach(({ screen, name, drawn, h, dur, seen }, i) => {
        for (const one of wanted(screen, seen, h, dur)) wants.push({ ...one, t: t + one.t * rate, y: y + one.y });
        parts.push({ title: `#screen-${i + 1} ${name}`, t, dur: dur * rate, rate, y, h, seen, reveal: screen.reveal, waits: /begin="click/.test(drawn) });
        y += h;
        t += dur * rate;
      });
      const opening = screens[0].reveal;
      const first = opening === 'whole' ? parts[0].h : Array.isArray(opening) && opening[0] && !opening[0][0] ? opening[0][1]
        : Math.min(parts[0].h, OPEN, Math.max(W, ...wants.filter((one) => one.t <= 4).map((one) => one.y)));
      return { parts, first, steps: strides(wants, first, parts), y, t };
    };
    // A screen is open to its lower edge before it ends: one that is too short for that lasts longer.
    let laid = lay();
    for (let tries = 0; tries < 2 * screens.length; tries += 1) {
      const late = laid.parts.map((part) => { const step = part.y + part.h - 1 > laid.first && laid.steps.find((one) => one.y >= part.y + part.h - 1); return step ? step.t + step.dur - part.t - part.dur : 0; });
      const i = late.findIndex((by) => by > 0.01);
      if (i < 0) break;
      ready[i].dur += (late[i] + 0.1) / rate;
      laid = lay();
    }
    const { parts, first, steps, y, t } = laid;
    const body = [], stills = [];
    ready.forEach(({ screen, name, drawn, h, dur }, i) => {
      const part = parts[i];
      let inside;
      try { inside = retime(drawn, part.t, rate); } catch (error) { error.message = `${name}: ${error.message}`; throw error; }
      body.push(`<g transform="translate(0 ${num(part.y)})">${screen.bg ? rect(0, 0, W, h, screen.bg) : ''}${inside}</g>`);
      // The moments the screen asks for, then always the one it ends on. id: screen-3-1 is screen 3's first moment, screen-3 its end.
      [...(screen.stills || []), { t: dur - 0.02 }].forEach((look, k, all) => {
        const own = typeof look === 'object' ? look : { t: look }, last = k === all.length - 1;
        const at = Math.min(own.t, dur - 0.02);
        stills.push({ id: `screen-${i + 1}${last ? '' : `-${k + 1}`}`, name: own.name && own.name !== name ? `${name}: ${own.name}` : name, at, dur, t: part.t + at * rate, y: part.y + (own.y || 0), h: own.h || h });
      });
    });
    paced(steps, first, parts);
    const wide = (v) => num((v / first) * 100, 3);
    const growing = steps.map((step, i) =>
      `<animate attributeName="width" values="${wide(i ? steps[i - 1].y : first)}%;${wide(step.y)}%" keyTimes="0;1" calcMode="spline" keySplines="${SMOOTH}" begin="${sec(step.t)}s" dur="${sec(step.dur)}s" fill="freeze" restart="never"/>`).join('');
    const xmlns = 'xmlns="http://www.w3.org/2000/svg"';
    // The long drawing sits in a box without height; the empty one under it grows wider, so higher, and pulls the page open.
    const html = `<section style="overflow:hidden;line-height:0;background-color:${P.bg};"><section style="height:0;overflow:visible;line-height:0;width:100%;">` +
      `<svg ${xmlns} viewBox="0 0 ${W} ${num(y)}" style="display:block;width:100%;"><rect width="${W}" height="${num(y)}" fill="${P.bg}"/><g fill="${P.ink}" font-family="${SANS}">${body.join('')}</g></svg></section>` +
      `<svg ${xmlns} viewBox="0 0 ${W} ${num(first)}" width="100%" style="display:block;max-width:none!important;pointer-events:none;">${growing}</svg></section>${copyable(plain, P)}`;
    return { html, stills, duration: t, height: y, notes: [...notes], bg: P.bg, first, steps, parts, heightAt: (when) => heightAt(steps, first, when) };
  }

  /**
   * The cover, 900 × 383: what `cover.draw(kit, palette)` draws in those units, or else the title beside a window on one
   * screen. cover: {title, screen (its number, from 1), x, y, w (the part of that screen to show)}.
   */
  function cover({ palette = 'harbour', screens, cover: own = {} }, title) {
    P = typeof palette === 'string' ? PALETTES[palette] : { ...PALETTES.harbour, ...palette };
    const [wide, high] = COVER;
    let body, at;
    if (own.draw) {
      body = flat(own.draw(kit, P));
      at = ending(body);
    } else {
      const screen = screens[(own.screen || 1) - 1];
      if (!screen) throw new Error(`cover: there is no screen ${own.screen}.`);
      const art = flat(screen.draw(kit, P)), h = screen.h || 1700, room = 440, beside = wide - 500;
      const { x = 0, w = W } = own, tall = (w * high) / beside, { y = h - tall } = own;
      at = ending(art);
      const words = String(own.title || title || ''), given = words.split('\n'); // lines that are given stay whole as long as they can be read
      const fits = (list, size) => list.length <= (given.length > 1 ? Math.max(3, given.length) : 3) && list.length * size * 1.3 <= high && (given.length > 1 || list.length < 2 || list[list.length - 1].length > 1) && list.every((line) => measure(line, size, { weight: 800 }) <= room);
      let size = 74, list = given.length > 1 ? given : wrap(words, size, room, { weight: 800 });
      while (size > 44 && !fits(list, size)) { size -= 2; if (given.length < 2) list = wrap(words, size, room, { weight: 800 }); }
      if (!fits(list, size)) {
        warn(`cover: the title does not fit${given.length > 1 ? ' in the lines it is given' : ''} at the smallest size (44): 10 Chinese characters a line, three lines. Shorten it, or break it elsewhere.`);
        do { size -= 2; list = wrap(words, size, room, { weight: 800 }); } while (size > 34 && !fits(list, size));
      }
      const top = high / 2 - (list.length * size * 1.3) / 2 + size * 1.02;
      body = `<svg x="500" y="0" width="${beside}" height="${high}" viewBox="${num(x)} ${num(y)} ${num(w)} ${num(tall)}">${screen.bg ? rect(0, 0, W, h, screen.bg) : ''}${art}</svg>` +
        list.map((line, i) => text(40, top + i * size * 1.3, line, { size, weight: 800 })).join('');
    }
    return { at, html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide} ${high}" style="display:block;width:100%"><rect width="${wide}" height="${high}" fill="${P.bg}"/><g fill="${P.ink}" font-family="${SANS}">${body}</g></svg>` };
  }

  /** What WeChat would remove or refuse, read off the finished HTML. The rules are in reference/wechat-rules.md. */
  function problems(html) {
    const found = [];
    const look = (pattern, message) => { const n = (html.match(pattern) || []).length; if (n) found.push(`${message} (${n}×)`); };
    look(/<[^>]*\sid=/g, 'id attributes: WeChat removes them');
    look(/<[^>]*\sclass=/g, 'class attributes: write the style on the element');
    look(/<(style|script|filter|linearGradient|radialGradient|mask|clipPath|pattern|foreignObject|use|audio|iframe|mpvoice)\b/gi, 'elements WeChat removes or refuses');
    look(/\s(xlink:href|on[a-z]+)=/g, 'xlink:href or event attributes');
    look(/attributeName="fill-opacity"/g, 'fill-opacity animations: animate opacity');
    look(/url\(\s*['"]?#/g, 'references to an id');
    look(/(href|src)="(data:|https?:(?!\/\/mmbiz\.qpic\.cn))/g, 'pictures that are not files of this page');
    look(/NaN|undefined/g, 'broken numbers');
    const bytes = new TextEncoder().encode(html).length;
    if (bytes > LIMIT) found.push(`${Math.round(bytes / 1000)} KB: WeChat takes 1 MB at most`);
    return { bytes, found };
  }

  /**
   * Whether nothing drawn can be measured now. A page loaded where nobody sees it (a tab opened behind another, a panel
   * that is closed) can be in a frame that has no size yet, and every box in it is empty: the steps would come out of
   * nothing.
   */
  function unseen() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('style', 'position:absolute;left:0;top:0;width:8px;height:8px;visibility:hidden;pointer-events:none');
    document.body.append(svg);
    const none = !svg.getBoundingClientRect().width;
    svg.remove();
    return none;
  }

  /**
   * Writes the article into the page's marked element, or reports on window.WxSvg.failed what went wrong and leaves it
   * empty. In a page that cannot be measured yet it answers null, sets window.WxSvg.unseen and writes nothing.
   */
  function article(spec) {
    const el = document.querySelector('[data-oa-article]');
    if (unseen()) {
      // The page loads again once it is shown, so that all that reads the article finds it made as ever. Until then
      // the element stays empty and aria-busy: nothing is said about an article measured blind.
      kit.unseen = true;
      let going = false;
      const look = () => { if (!going && !unseen()) { going = true; location.reload(); } };
      const frame = () => { look(); if (!going) requestAnimationFrame(frame); }; // no frame comes before the page is drawn
      addEventListener('resize', look);
      requestAnimationFrame(frame);
      return null;
    }
    try {
      const made = compose(spec);
      el.innerHTML = made.html;
      made.html = el.innerHTML; // as the browser writes it: this is what is sent
      kit.made = made;
      kit.cover = () => cover(spec, el.dataset.title);
      if (spec.cover && !spec.cover.draw) { kit.cover(); made.notes = [...notes]; } // says now what is wrong with a title
    } catch (error) {
      el.innerHTML = '';
      kit.failed = error;
    }
    el.removeAttribute('aria-busy');
    if (kit.failed) throw kit.failed;
    return kit.made;
  }

  const kit = {
    W, SANS, MONO, PALETTES, article, compose, problems,
    shade, mix, random, measure, wrap, esc,
    animate, transform, fade, slide, rise, drop, pop, slam, float, spin, pulse, blink, ring, travel, fly, follow,
    text, lines, type, typing, count, pill, badge, rect, path, draw, bar, fan, tap, image, frames,
    iso, journey, made: null, failed: null, unseen: false, cover: null,
  };
  root.WxSvg = kit;
})(window);
