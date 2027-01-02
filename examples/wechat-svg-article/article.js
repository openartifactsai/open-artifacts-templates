/*
 * 这一篇的分镜：船怎么翻过一座山。每屏一个函数，画面用 kit.js 的积木搭，时间从这一屏开始算起。
 *
 * Made with the WeChat animated SVG article template, adapted from xiaoer-wx-svg by Jane-xiaoer,
 * https://github.com/Jane-xiaoer/xiaoer-wx-svg (MIT License, Copyright (c) 2026 Jane-xiaoer; full text in kit.js).
 *
 * 事实来源：巴拿马运河管理局 Design of the Locks, https://pancanal.com/en/design-of-the-locks/
 *   湖面高出海面 85 英尺（约 26 米）；不用水泵，只靠重力；加通 3 级、佩德罗米格尔 1 级、米拉弗洛雷斯 2 级；
 *   每个闸室 110 × 1000 英尺（约 33.5 × 305 米），地板下 20 条支涵洞，每条 5 个出水口；
 *   1913 年 9 月 26 日，加通船闸第一次试过船。
 * 佩德罗米格尔和米拉弗洛雷斯之间的小湖：https://en.wikipedia.org/wiki/Panama_Canal_locks
 */
(() => {
  const K = WxSvg;
  const WATER = '#5FB0CB', DEEP = '#3E93B1', EARTH = '#B9A78A';

  // 一条货船的侧影，(0,0) 是船身中间的水线
  const ship = (p) => [
    K.rect(-78, -62, 34, 34, p.series[2]), K.rect(-40, -62, 34, 34, p.series[3]), K.rect(-2, -62, 34, 34, p.series[1]), K.rect(36, -62, 34, 34, p.series[0]),
    K.rect(-40, -98, 34, 34, p.series[1]), K.rect(-2, -98, 34, 34, p.series[2]),
    K.path('M-128 -28V-104H-92V-28Z', { fill: '#FFFFFF', stroke: p.ink, width: 4 }), K.rect(-122, -96, 24, 12, p.ink),
    K.path('M-142 -28H132L108 14H-126Z', { fill: p.accent }), K.rect(-126, 4, 236, 10, K.shade(p.accent, 0.7)),
  ];
  const heading = (p, kicker, title) => [
    K.fade(K.text(84, 150, kicker, { size: 38, weight: 700, fill: p.accent }), 0.1),
    K.rise(K.text(84, 252, title, { size: 80, weight: 800, max: 912 }), 0.25),
  ];

  WxSvg.article({
    palette: 'harbour',
    cover: {
      draw: (k, p) => [
        k.text(44, 112, '船怎么翻过一座山？', { size: 62, weight: 800, max: 560 }),
        k.text(46, 166, '巴拿马运河的老船闸', { size: 32, weight: 700, fill: p.accent }),
        k.path('M0 360H480L640 200L672 234H900V383H0Z', { fill: EARTH }),
        k.path('M0 318H522L480 360H0Z', { fill: WATER }), k.path('M640 200H900V234H672Z', { fill: WATER }),
        k.path('M0 360H480L640 200L672 234H900', { stroke: p.ink, width: 4 }),
        k.path('M292 268C420 268 510 220 592 142', { stroke: p.accent, width: 5, dash: '2 15' }),
        `<g transform="translate(150 314) scale(0.66)">${ship(p).join('')}</g>`,
        k.text(770, 172, '?', { size: 150, weight: 800, fill: p.accent, anchor: 'middle' }),
      ],
    },
    screens: [
      {
        name: '开场', h: 1540, hold: 0.6,
        draw: (k, p) => [
          k.fade(k.text(84, 170, '巴拿马运河的老船闸', { size: 40, weight: 700, fill: p.accent }), 0.1),
          k.type(84, 320, '船怎么翻过', { size: 130, weight: 800, at: 0.4, step: 0.11 }),
          k.type(84, 480, '一座山？', { size: 130, weight: 800, at: 0.95, step: 0.11 }),
          k.rise(k.lines(84, 600, '两边是海，中间的湖在高处。船得先爬上去，再下来。', { size: 46, fill: p.quiet, max: 900 }), 1.5),
          // 剖面：海、坡、湖、坡、海
          k.fade([k.rect(0, 1290, 1080, 250, EARTH), k.path('M250 1300V1290L400 1010H700L850 1290V1300Z', { fill: EARTH }), k.path('M400 1010H700L676 1056H424Z', { fill: WATER }),
            k.path('M0 1250H271L250 1290V1380H0Z', { fill: WATER }), k.path('M1080 1250H829L850 1290V1380H1080Z', { fill: WATER })], 2.0, 0.6),
          k.draw('M0 1380H250V1290L400 1010L424 1056H676L700 1010L850 1290V1380H1080', 1.8, 1.6, { stroke: p.ink, width: 7 }),
          k.fade(k.path('M330 1060L424 890Q550 830 676 890L770 1060', { stroke: p.accent, width: 7, dash: '4 22' }), 3.0),
          k.follow(`<circle r="15" fill="${p.accent}"/>`, 'M330 1060L424 890Q550 830 676 890L770 1060', 3.1, 1.3),
          k.slide(k.float(`<g transform="translate(128 1246) scale(0.72)">${ship(p).join('')}</g>`, 3.3, { dy: -8 }), 2.3, { dx: -160, dur: 0.9 }),
          k.pop(k.text(550, 830, '?', { size: 150, weight: 800, fill: p.accent, anchor: 'middle' }), 550, 780, 3.5),
          k.fade([k.text(125, 1450, '海', { size: 44, weight: 700, anchor: 'middle' }), k.text(955, 1450, '海', { size: 44, weight: 700, anchor: 'middle' }), k.text(550, 1180, '高处的湖', { size: 44, weight: 700, anchor: 'middle' })], 2.6),
          k.fade(k.float(k.text(540, 1508, '往下看', { size: 40, weight: 700, anchor: 'middle' }), 3.9, { dy: 8, period: 1.6 }), 3.9),
        ],
      },
      {
        name: '湖面多高', h: 1800,
        draw: (k, p) => {
          const foot = 1650, metre = 30, lake = foot - 26 * metre;
          const top = foot - 720, rows = Array.from({ length: 8 }, (_, i) => top + i * 90);
          return [
            heading(p, '先看高度', '湖面比海面高'),
            k.count(84, 560, 26, { at: 0.8, dur: 1.8, steps: 26, size: 320, fill: p.accent, anchor: 'start' }),
            k.pop(k.text(520, 560, '米左右', { size: 90, weight: 800 }), 640, 530, 2.5),
            k.fade(k.lines(84, 660, '这是船要爬的高度。按一层楼 3 米算，比 8 层楼还高。', { size: 42, fill: p.quiet, max: 912 }), 2.9),
            // 8 层楼和 26 米高的水，用同一把尺
            k.draw(`M530 ${lake}H1000`, 2.4, 0.4, { stroke: p.accent, width: 7 }),
            k.fly(`<g transform="translate(725 ${lake - 8}) scale(0.9)">${ship(p).join('')}</g>`, 2.6, { from: [-700, 260], by: [-480, -40], dur: 0.9 }),
            `<rect x="560" y="${lake}" width="330" height="0" fill="${WATER}">${k.animate('height', [0, foot - lake], 2.8, 2.6, { smooth: true })}</rect>`,
            k.draw(`M400 ${top}H130V${foot}`, 2.8, 2.6, { stroke: p.ink, width: 6 }), k.draw(`M400 ${top}V${foot}`, 3.1, 2.3, { stroke: p.ink, width: 6 }),
            rows.map((y, i) => k.fade([i ? k.path(`M130 ${y}H400`, { stroke: p.ink, width: 6 }) : '', k.path([165, 245, 325].map((x) => `M${x} ${y + 28}h40v34h-40Z`).join(''), { fill: k.mix(p.bg, p.series[2], 0.75) })], 3.4 + i * 0.25, 0.25)),
            k.fade(k.text(725, foot - 360, '约 26 米', { size: 54, weight: 800, anchor: 'middle', fill: '#0E2C38' }), 4.4),
            k.draw(`M40 ${foot}H1040`, 5.2, 0.4, { stroke: p.ink, width: 7 }),
            k.fade([k.text(265, foot + 70, '8 层楼', { size: 42, weight: 700, anchor: 'middle' }), k.text(725, foot + 70, '加通湖的水面', { size: 42, weight: 700, anchor: 'middle' })], 5.6),
          ];
        },
      },
      {
        name: '一间闸室', h: 1880, hold: 0.5, stills: [2.5, 5.2],
        draw: (k, p) => {
          const S = 43, g = k.iso(452, 760, S);
          const low = 1.3, high = 4.6, up = (high - low) * S;
          const wet = (x, w, h) => [
            [[x, 6, h], [x + w, 6, h], [x + w, 6, 0], [x, 6, 0]], [[x + w, 6, h], [x + w, 0, h], [x + w, 0, 0], [x + w, 6, 0]], [[x, 0, h], [x + w, 0, h], [x + w, 6, h], [x, 6, h]],
          ].map((side) => `M${side.map((c) => g.p(...c).map((v) => Math.round(v)).join(' ')).join('L')}Z`);
          const [from, to] = [wet(0, 12, low), wet(0, 12, high)];
          const shades = [DEEP, k.shade(DEEP, 0.85), WATER];
          const pool = from.map((d, i) => `<path d="${d}" fill="${shades[i]}">${k.animate('d', [d, to[i]], 3.0, 2.4, { smooth: true })}</path>`).join('');
          const still = (x, w, h) => wet(x, w, h).map((d, i) => `<path d="${d}" fill="${shades[i]}"/>`).join('');
          const concrete = '#CFCBBE', gate = '#4A5A63';
          const boat = g.build([
            { box: [4, 1.5, low, 7.2, 3, 0.9], color: p.accent },
            { box: [9.8, 1.8, low + 0.9, 1, 2.4, 2], color: '#F7F7F2' },
            ...[4.5, 6.1, 7.7].flatMap((x, i) => [
              { box: [x, 1.7, low + 0.9, 1.4, 1.2, 0.9], color: p.series[[2, 0, 3][i]] }, { box: [x, 3.1, low + 0.9, 1.4, 1.2, 0.9], color: p.series[[3, 2, 0][i]] },
            ]),
            { box: [6.1, 1.7, low + 1.8, 1.4, 1.2, 0.9], color: p.series[3] },
          ], { still: true });
          const [sx, sy] = [-4.2 * Math.cos(Math.PI / 6) * S, -4.2 * 0.5 * S];
          const step = (n, y, title, note, at) => k.slide([
            `<circle cx="120" cy="${y - 14}" r="36" fill="${p.accent}"/>`, k.text(120, y + 2, n, { size: 44, weight: 800, fill: '#FFFFFF', anchor: 'middle' }),
            k.text(190, y, title, { size: 48, weight: 800 }), k.text(190, y + 60, note, { size: 38, fill: p.quiet, max: 800 }),
          ], at, { dx: -50 });
          return [
            heading(p, '把船放进一间“水屋子”', '关门，放水，开门'),
            k.fade([
              g.box(-3.6, 0, -0.5, 18.2, 6, 0.5, concrete), g.box(-3.6, -0.9, -0.5, 18.2, 0.9, 6, concrete),
              still(-3.6, 3.6, high),
            ], 0.5),
            `<g>${k.animate('opacity', [1, 0], 5.6, 0.5)}${k.fade(g.box(-0.3, 0, 0, 0.3, 6, 5.1, gate), 0.5)}</g>`,
            k.fade([pool,
              `<g>${k.transform('translate', ['0 0', `0 ${-up}`], 3.0, 2.4, { smooth: true })}<g>${k.transform('translate', ['0 0', `${sx.toFixed(1)} ${sy.toFixed(1)}`], 5.8, 1.4, { smooth: true })}${boat}</g></g>`], 0.5),
            k.drop(g.box(12, 0, 0, 0.3, 6, 5.1, gate), 1.4, { dy: -160 }),
            k.fade(still(12.3, 2.3, low), 0.5),
            k.fade([k.text(140, 530, '湖', { size: 44, weight: 700, anchor: 'middle' }), k.text(960, 1230, '海', { size: 44, weight: 700, anchor: 'middle' })], 0.9),
            step(1, 1410, '关上身后的门', '船停在闸室里，水面和海一样高。', 1.7),
            step(2, 1575, '打开阀门，湖水流进来', '水涨，船就跟着涨。', 2.9),
            step(3, 1740, '水面齐平，打开前面的门', '船平着开出去，已经高了一级。', 5.3),
          ];
        },
      },
      {
        name: '几台水泵', h: 1470, stills: [3],
        draw: (k, p) => [
          heading(p, '猜一猜', '灌满它，要几台水泵？'),
          k.fade(k.lines(84, 350, '一间老闸室宽约 33.5 米，长约 305 米。', { size: 42, fill: p.quiet }), 0.7),
          k.pop(k.tap(
            [k.rect(84, 430, 912, 760, p.second, { rx: 36 }),
              k.text(540, 790, '?', { size: 320, weight: 800, fill: '#FFFFFF', anchor: 'middle' }),
              k.pulse(k.pill(540, 980, '点一下看答案', { size: 48, fill: '#FFFFFF', ink: '#14516A' }), 540, 980, 1.4, { by: 1.05 }),
              k.text(540, 1110, '不点也会自己揭开', { size: 36, fill: '#FFFFFF', anchor: 'middle' })],
            [k.rect(84, 430, 912, 760, p.panel, { rx: 36 }),
              k.text(470, 840, '0', { size: 420, weight: 800, fill: p.accent, anchor: 'middle' }), k.text(680, 840, '台', { size: 110, weight: 800 }),
              k.lines(164, 980, '闸室里的水，全靠湖水自己从高处往下流。', { size: 50, weight: 700, max: 752 })],
            { auto: 4.4 }), 540, 810, 1.0),
          k.rise(k.lines(84, 1290, '放水也一样：打开阀门，水流向更低的一级，最后流进海里。', { size: 42, fill: p.quiet }), 5.0, 0.5, 40),
        ],
      },
      {
        name: '水从地板来', h: 1560,
        draw: (k, p) => {
          const cols = Array.from({ length: 20 }, (_, i) => 104 + i * 45.9);
          return [
            heading(p, '水从哪儿进来', '从地板下面冒上来'),
            k.fade(k.lines(84, 350, '闸墙里的大涵洞分出 20 条支涵洞，横在地板底下。每条开 5 个口。', { size: 42, fill: p.quiet }), 0.7),
            k.fade(k.rect(64, 540, 952, 480, '#CFCBBE', { rx: 10 }), 1.2),
            k.fade(k.text(540, 510, '从上往下看一间闸室的地板', { size: 36, weight: 700, anchor: 'middle' }), 1.2),
            k.draw(cols.map((x) => `M${x.toFixed(1)} 1012V556`), 1.6, 2.4, { stroke: '#A9B7B5', width: 20 }),
            cols.map((x, i) => k.fade([0, 1, 2, 3, 4].map((j) => `<circle cx="${x.toFixed(1)}" cy="${604 + j * 88}" r="13" fill="${DEEP}"/>`), 2.0 + i * 0.1, 0.25)),
            k.count(84, 1290, 100, { at: 2.0, dur: 2.2, size: 260, fill: p.accent, anchor: 'start' }),
            k.fade(k.text(560, 1290, '个出水口', { size: 84, weight: 800 }), 4.0),
            k.fade(k.lines(84, 1400, '水从这么多口子一起往上涌，把整条船平平地托起来。', { size: 42, fill: p.quiet }), 4.4),
          ];
        },
      },
      {
        name: '上三级，下三级', h: 1700, hold: 0.8, stills: [5],
        draw: (k, p) => {
          // 水面：左边的海，三级上去，湖，一级下来，小湖，两级下来，右边的海
          const top = 560, base = 830, one = (base - top) / 3;
          const levels = [[0, 130, base], [130, 215, base - one], [215, 300, base - 2 * one], [300, 620, top], [620, 760, top + one], [760, 845, top + 2 * one], [845, 1080, base]];
          const edge = `M0 ${levels[0][2]}${levels.map(([, to, y], i) => `${i ? `V${y.toFixed(0)}` : ''}H${to}`).join('')}`;
          const stops = levels.map(([a, b, y]) => [(a + b) / 2, y]);
          const way = stops.flatMap(([x, y], i) => (i ? [[x, Math.min(y, stops[i - 1][1])], [x, y]] : [[x, y]]));
          const card = (title, name, note, color) => [k.rect(0, 0, 912, 180, p.panel, { rx: 24 }), k.rect(0, 0, 160, 180, color, { rx: 24 }), k.text(80, 112, title, { size: 64, weight: 800, fill: '#FFFFFF', anchor: 'middle' }),
            k.text(200, 78, name, { size: 46, weight: 800, max: 680 }), k.text(200, 138, note, { size: 38, fill: p.quiet, max: 680 })];
          return [
            heading(p, '全程', '上三级，下三级'),
            k.fade(k.text(84, 340, '从大西洋往太平洋走', { size: 42, fill: p.quiet }), 0.7),
            k.fade(k.path(`${edge}V920H0Z`, { fill: WATER }), 1.7, 0.5),
            k.draw(edge, 1.3, 1.1, { stroke: p.ink, width: 7 }),
            k.fade(k.rect(0, 914, 1080, 10, p.ink), 1.3),
            k.fade([k.text(64, 890, '海', { size: 40, weight: 700, anchor: 'middle' }), k.text(460, 760, '加通湖', { size: 46, weight: 700, anchor: 'middle' }), k.text(990, 890, '海', { size: 40, weight: 700, anchor: 'middle' })], 1.9),
            k.fade(k.travel(`<g transform="scale(0.34)">${ship(p).join('')}</g>`, way, 2.3, 5.4, { stops: { 1: 0.2, 3: 0.2, 5: 0.5, 7: 0.2, 9: 0.2, 11: 0.2 } }), 2.1, 0.2),
            // 每张卡片在船走到那一组船闸时进来
            [
              { x: 84, y: 1040, at: 3.7, body: card('上 3', '加通船闸', '三级连着，升到湖面', p.series[1]) },
              { x: 84, y: 1245, at: 6.0, body: card('下 1', '佩德罗米格尔船闸', '先降一级，到一个小湖', p.series[0]) },
              { x: 84, y: 1450, at: 7.8, body: card('下 2', '米拉弗洛雷斯船闸', '再降两级，回到海面', p.series[0]) },
            ].map(({ x, y, at, body }) => k.slide(`<g transform="translate(${x} ${y})">${body.join('')}</g>`, at, { dx: -60, dur: 0.45 })),
          ];
        },
      },
      {
        name: '收尾', h: 1800, hold: 3,
        draw: (k, p) => [
          k.fade(k.text(84, 190, '1913 年 9 月 26 日', { size: 64, weight: 800, fill: p.accent }), 0.2),
          k.rise(k.lines(84, 290, '加通船闸第一次试着过船，用的就是这套办法。', { size: 46, max: 912 }), 0.6),
          k.type(84, 640, '水往低处流，', { size: 124, weight: 800, at: 1.8, step: 0.13 }),
          k.type(84, 800, '船往高处走。', { size: 124, weight: 800, at: 2.9, step: 0.13, fill: p.accent }),
          k.fade(k.rect(0, 1290, 1080, 510, WATER), 4.2),
          k.draw('M0 1290Q68 1262 135 1290T270 1290T405 1290T540 1290T675 1290T810 1290T945 1290T1080 1290', 4.0, 0.9, { stroke: '#FFFFFF', width: 8 }),
          k.slide(k.float(`<g transform="translate(540 1282) scale(2)">${ship(p).join('')}</g>`, 6, { dy: -10 }), 4.3, { dx: -700, dur: 1.7 }),
          k.fade(k.lines(84, 1540, '资料来源：巴拿马运河管理局，Design of the Locks。文中说的是运河最早的三组船闸，米数由英尺换算，图是示意，不按比例。', { size: 34, fill: '#0E2C38', max: 912 }), 5.4),
        ],
      },
    ],
  });
})();
