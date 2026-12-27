#!/usr/bin/env node
// The translate template's example doc: a refined English → Simplified Chinese translation as a living doc, with the
// original's details and cover at the top, its inline figures uploaded (art/, original CC0 illustrations whose labels stay
// in English), an automatic table of contents, a table, the whole original (docs.original.md) in a tab of its own, and a
// separate 术语表 (Glossary) tab. It is made with the docs type's own command line the way an agent following the template
// writes it. OPEN_ARTIFACTS_REPO is a checkout of
// openartifactsai/open-artifacts built with `npm run build -- --only cli` (default: ./platform, as CI checks it out).
// It rewrites ./docs.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const platform = resolve(process.env.OPEN_ARTIFACTS_REPO ?? join(import.meta.dirname, '../../platform'));
const cli = join(platform, 'artifact-types/docs/scripts/cli.mjs');
const art = join(import.meta.dirname, 'art');
const destination = join(import.meta.dirname, 'docs');
const scratch = mkdtempSync(join(tmpdir(), 'gallery-translate-'));
const root = join(scratch, 'translation');
const run = (verb, ...words) => execFileSync(process.execPath, [cli, verb, root, ...words], {
  encoding: 'utf8',
  env: { ...process.env, OPEN_ARTIFACTS_TYPE_SERVER_HOME: join(scratch, 'home'), OPEN_ARTIFACTS_USER: 'Open Artifacts' },
});
// `upload` prints "/_blob/<id>\t<mime>\t<bytes>\t<name>" for each file.
const upload = (file) => run('upload', join(art, file)).trim().split('\t')[0].replace(/^\/_blob\//, '');

const source = 'https://github.com/openartifactsai/open-artifacts-templates/tree/main/examples/translate';

try {
  const cover = upload('aurora-cover.jpg');
  const magnetosphere = upload('magnetosphere.jpg');
  const colors = upload('colors.jpg');

  const markdown = `# 追逐北极光：一份野外观测指南

> **原文**：[Chasing the Northern Lights: A Field Guide](${source}) · Open Artifacts 模板示例\\
> **作者**：Open Artifacts Example Workshop（虚构示例，CC0） · **发布**：2026 年 12 月 20 日\\
> **译文**：由英文翻译（精翻） · 原文全文见 「原文」标签页 · 术语对照见 <?oa block glossaryTab?>

![极光在雪山与湖面上方舒展，绿色的光幕顶端泛着紫色](blob/${cover})

*北纬 69° 附近一个无月的夜晚：绿色光幕从山脊上方升起，顶部泛出淡紫。（原文配图）*

\`\`\`toc
\`\`\`

第一次见到极光的人，几乎都会说同一句话：它会动。照片里那道静止的绿色光带，在真实的夜空里像窗帘一样起伏、折叠、忽明忽暗，有时几秒钟就从地平线一路铺到头顶。这份指南讲三件事：光从哪里来，为什么大多是绿色，以及怎样提高你看到它的机会。

## 光从哪里来

太阳一刻不停地向外吹出带电粒子，这股粒子流叫作**太阳风**（solar wind），速度大约每秒 400 公里。地球的磁场像一面盾牌，把绝大部分粒子挡在外面，在向阳一侧压出一道**弓形激波**（bow shock），在背阳一侧拖出一条长长的**磁尾**（magnetotail）。

![太阳风吹向地球，地球磁层被压扁并拖出磁尾，南北两极各有一圈极光卵](blob/${magnetosphere})

*图 1　太阳风、磁层与极光卵的关系示意。图中标注保留英文原文：Solar wind＝太阳风，Bow shock＝弓形激波，Magnetosphere＝磁层，Auroral oval＝极光卵。*

一部分粒子会沿着磁力线滑向两极，在离地 100 到 300 公里的高空撞上大气里的氧原子和氮分子。被撞“激发”的原子回到平静状态时，会把多出来的能量以光的形式放出来。成千上万次这样的碰撞，就是你看到的极光。它们集中在环绕磁极的一圈带状区域里，这圈区域叫作**极光卵**（auroral oval）。

## 为什么大多是绿色

颜色取决于被撞的是哪种气体、在什么高度：

![不同高度的极光颜色：高空红色、中段绿色、底部紫色](blob/${colors})

*图 2　极光颜色随高度的分层。高处稀薄的氧发红光，100–200 公里的氧发绿光，100 公里以下的氮在光幕底边镶出一道紫边。（原文配图）*

绿色最常见，是因为 100 到 200 公里这一层的氧原子最多，人眼又恰好对绿光最敏感。红色的极光出现在更高、更稀薄的地方，只有在强烈的地磁暴里才明显。如果你在光幕底边看到一道快速闪动的紫红色花边，那是氮在发光，说明这阵极光相当活跃。

## 什么时候、去哪里看

极光一年四季都在发生，但只有天足够黑才看得见。高纬度地区的夏天几乎没有黑夜，所以**九月到次年三月**是观测季。时间上，当地午夜前后一两个小时最值得等待。

比季节更重要的，是当晚的地磁活动强度。气象服务常用 **Kp 指数**（0 到 9）来表示它，数字越大，极光卵就越往低纬度扩展：

| Kp 指数 | 极光卵大致扩展到（地磁纬度） | 能看到极光的地方（举例） |
| --- | --- | --- |
| 0–2 | 约 66°–62° | 北极圈内的小镇，抬头就在天顶附近 |
| 3–4 | 约 60°–58° | 北欧、阿拉斯加和加拿大北部的大部分地区 |
| 5–6 | 约 56°–54° | 苏格兰、波罗的海沿岸、加拿大南部，常低悬在北方天空 |
| 7 以上 | 约 52° 及更低 | 中欧、美国北部，强磁暴时还会更往南 |

晴朗比什么都重要：Kp 指数再高，一层云就能把一切挡住。出发前先看云图，再看 Kp 预报。

## 怎样把它拍下来

手机和相机都能拍到极光，关键是让传感器多“看”一会儿：

1. **固定住相机。** 用三脚架，或者把手机稳稳靠在石头、车顶上。
2. **把曝光拉长。** 从 2 到 8 秒开始试；极光移动得快，就缩短曝光，免得光幕糊成一片。
3. **提高感光度。** ISO 1600 到 3200 是不错的起点，再根据画面亮度调整。
4. **对焦到无穷远。** 先对准远处的灯光或一颗亮星手动对焦，然后不要再碰对焦环。

## 最后一条建议

别只盯着取景器。极光最动人的部分，是它在整片天空里流动的样子，那是任何照片都装不下的。拍几张就够了，然后抬起头来看。`;

  const glossary = `# 术语表

| 原文 | 译文 | 说明 |
| --- | --- | --- |
| aurora / northern lights | 极光 / 北极光 | 南半球的叫南极光（southern lights） |
| solar wind | 太阳风 | 太阳持续吹出的带电粒子流，约每秒 400 公里 |
| magnetosphere | 磁层 | 地球磁场所控制的空间区域 |
| bow shock | 弓形激波 | 太阳风撞上磁层时，在向阳一侧形成的激波面 |
| magnetotail | 磁尾 | 磁层在背阳一侧被拉长的部分 |
| auroral oval | 极光卵 | 环绕磁极、极光最集中的环形带 |
| excited atom | 被激发的原子 | 吸收能量后处于高能态、随后放出光的原子 |
| geomagnetic storm | 地磁暴 | 太阳活动引起的地球磁场剧烈扰动 |
| Kp index | Kp 指数 | 0–9 的全球地磁活动指数，用于极光预报 |
| geomagnetic latitude | 地磁纬度 | 以地磁极而非地理极为基准的纬度 |`;

  const birth = {
    name: '追逐北极光：一份野外观测指南',
    doc: { markdown, blocks: { glossaryTab: { type: 'mention', ref: 'file/$lid:g' } } },
    batch: [
      { $lid: 'g', verb: 'create', object: 'file', payload: { name: '术语表' } },
      { verb: 'create', object: 'node', payload: { parent: { object: 'file', id: '$lid:g' }, markdown: glossary } },
      {
        verb: 'update',
        ref: { object: 'project', id: '$lid:p' },
        payload: {
          kind: 'patch',
          patch: [
            { op: 'set', path: ['tabs', '$lid:f', 'name'], value: '译文' },
            { op: 'set', path: ['display', 'tabsLocation'], value: 'left' },
          ],
        },
      },
    ],
  };

  const { created, lids } = JSON.parse(run('create', JSON.stringify(birth)));
  // The original comes in from its file, then goes second in the list, and the details card links to it.
  const original = JSON.parse(run('import', join(import.meta.dirname, 'docs.original.md'), '--name', '原文')).tabs[0].id;
  run('batch', JSON.stringify([
    {
      verb: 'update',
      ref: { object: 'project', id: created.id },
      payload: { kind: 'patch', patch: [{ op: 'set', path: ['tabs', original, 'order'], value: 'c' }] },
    },
    {
      verb: 'update',
      ref: { object: 'node', id: lids.f },
      payload: {
        ops: [{
          op: 'replace',
          target: { kind: 'find', text: '「原文」标签页' },
          source: { markdown: '<?oa block o?>', blocks: { o: { type: 'mention', ref: `file/${original}` } } },
        }],
      },
    },
  ]));
  process.stdout.write(run('check'));
  rmSync(destination, { recursive: true, force: true });
  const keep = (name) => !['history', '.artifact.json', '.gitignore'].includes(basename(name)) && !basename(name).endsWith('.log');
  cpSync(join(root, 'doc'), join(destination, 'doc'), { recursive: true, filter: keep });
  cpSync(join(root, '_blobs'), join(destination, '_blobs'), { recursive: true });
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
