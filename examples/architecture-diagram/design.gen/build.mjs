// Writes the starter (types/architecture-diagram/starter/design/project) and the example
// (examples/architecture-diagram/design/project), and prints geometry problems:
// `node examples/architecture-diagram/design.gen/build.mjs [starter|example|all]`.
import fs from 'node:fs';
import path from 'node:path';
import { STARTER, EXAMPLE, write, saveNeed, ELEMENTS_SIZE } from './lib.mjs';
import { mainBoard } from './main.mjs';
import { LAYOUTS } from './layouts.mjs';
import { stylesBoard } from './styles.mjs';
import { chatBoard, k8sBoard } from './example.mjs';

const which = process.argv[2] ?? 'all';
const AT = '2026-12-20T10:00:00Z';
let problems = 0;
function emit(dir, file, board) {
  const p = board.check();
  if (p.length) { problems += p.length; console.log(`${file}:\n  ` + p.join('\n  ')); }
  write(path.join(dir, file), board.html());
}

// Starter boards, by page.
const starterBoards = () => [
  // No `title`: the artboard's name strip then shows Main.dc.html's <title>, which the agent rewrites with the board.
  { file: 'Main.dc.html', page: 'diagram', board: mainBoard() },
  ...LAYOUTS.map(([file, title, fn]) => ({ file, page: 'layouts', title, board: fn(), perRow: 4 })),
  { file: 'Styles.dc.html', page: 'styles', title: 'Styles: the six built-in styles', board: stylesBoard() },
];

function canvas(title, boards, extra = []) {
  const out = { v: 3, createdOnFiles: { v: 1, at: AT }, title, launch: { view: 'canvas', page: 'diagram' }, pages: [{ id: 'diagram', name: '架构图 Diagram' }, { id: 'layouts', name: '布局库 Layouts' }, { id: 'styles', name: '样式库 Styles' }, { id: 'elements', name: '元素库 Elements' }], boards: {}, order: [], notes: {}, designSystems: [] };
  const pos = {};
  for (const e of [...boards, ...extra]) {
    const per = e.perRow ?? 4;
    const k = e.page;
    pos[k] ??= { i: 0, y: 0, x: 0, rowH: 0 };
    const p = pos[k];
    const w = e.board?.w ?? e.w, h = e.board?.h ?? e.h;
    if (p.i > 0 && p.i % per === 0) { p.x = 0; p.y += p.rowH + 120; p.rowH = 0; }
    out.boards[e.file] = { x: p.x, y: p.y, w, h, title: e.title, page: k };
    out.order.push(e.file);
    p.x += w + 80; p.rowH = Math.max(p.rowH, h); p.i++;
  }
  return out;
}

if (which === 'starter' || which === 'all') {
  const boards = starterBoards();
  for (const e of boards) emit(STARTER, e.file, e.board);
  const es = ELEMENTS_SIZE();
  const elements = es ? [{ file: 'Elements.dc.html', page: 'elements', title: 'Elements: every icon, by group', w: es.w, h: es.h }] : [];
  // No canvas `title`: the design type keeps a title it finds, and the host would rename the artifact to it. The agent
  // writes the artifact's own name there (reference/design-canvas.md, The starter).
  write(path.join(STARTER, 'canvas.json'), JSON.stringify(canvas(undefined, boards, elements), null, 2) + '\n');
}
if (which === 'example' || which === 'all') {
  const boards = [
    { file: 'Main.dc.html', page: 'diagram', title: 'Real-time chat system', board: chatBoard() },
    { file: '02-saas-on-kubernetes.dc.html', page: 'diagram', title: 'SaaS app on Kubernetes', board: k8sBoard() },
    // Drawn by an agent from the "polished" start prompt (cloud style, detailed), kept as it drew it: design.gen/drawn/.
    { file: '03-video-on-aws.dc.html', page: 'diagram', title: 'AWS 上的短视频平台', w: 1920, h: 1080, drawn: true },
    ...starterBoards().filter((e) => e.page !== 'diagram'),
  ];
  for (const e of boards) {
    if (e.drawn) fs.copyFileSync(path.join(import.meta.dirname, 'drawn', e.file), path.join(EXAMPLE, e.file));
    else emit(EXAMPLE, e.file, e.board);
  }
  const es = ELEMENTS_SIZE();
  fs.copyFileSync(path.join(STARTER, 'Elements.dc.html'), path.join(EXAMPLE, 'Elements.dc.html'));
  write(path.join(EXAMPLE, 'canvas.json'), JSON.stringify(canvas('Real-time chat system', boards, [{ file: 'Elements.dc.html', page: 'elements', title: 'Elements: every icon, by group', w: es.w, h: es.h }]), null, 2) + '\n');
}
console.log('need', saveNeed(), 'problems', problems);
