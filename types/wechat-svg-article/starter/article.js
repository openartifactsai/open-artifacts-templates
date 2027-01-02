/*
 * This article's storyboard: one entry a screen, drawn with kit.js. Times count from the moment the screen starts.
 * PLACEHOLDER: both screens below only show how one is written. Replace them all.
 *
 * Made with the WeChat animated SVG article template, adapted from xiaoer-wx-svg by Jane-xiaoer,
 * https://github.com/Jane-xiaoer/xiaoer-wx-svg (MIT License, Copyright (c) 2026 Jane-xiaoer; full text in kit.js).
 *
 * Sources of the facts: one line each, with the address.
 */
WxSvg.article({
  palette: 'porcelain',
  screens: [
    {
      name: 'Opening', h: 1500,
      draw: (k, p) => [
        k.type(84, 330, 'Placeholder', { size: 130, weight: 800, at: 0.4 }),
        k.rise(k.lines(84, 460, 'The first screen goes here: one question or one surprise, and the subject itself, drawn large.', { size: 46, fill: p.quiet }), 1.4),
        k.draw('M140 1180L400 820L560 1010L700 860L940 1180Z', 2, 1.6, { stroke: p.accent, width: 10 }),
      ],
    },
    {
      name: 'One point', h: 1500,
      draw: (k, p) => {
        const iso = k.iso(540, 760, 52);
        return [
          k.rise(k.text(84, 240, 'Placeholder, screen two', { size: 76, weight: 800, max: 912 }), 0.2),
          k.fade(k.lines(84, 340, 'One screen makes one point, with one thing that moves.', { size: 44, fill: p.quiet }), 0.7),
          iso.build([
            { box: [0, 0, 0, 7, 7, 0.6], color: p.line },
            { box: [1, 1, 0.6, 2.4, 2.4, 3], color: p.series[0] },
            { box: [4, 1.4, 0.6, 2, 2, 1.8], color: p.series[1] },
            { box: [1.6, 4.4, 0.6, 3, 1.6, 1.2], color: p.series[2] },
          ], { at: 1.1, step: 0.3 }),
        ];
      },
    },
  ],
});
