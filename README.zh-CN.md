# Open Artifacts 模板库

[English](README.md) | [简体中文](README.zh-CN.md)

本仓库是 Open Artifacts 的官方市场：首页的「模板库」可以安装这里的模板，装好以后 agent 就能从它开始做作品。模板是建在某个内置类型
（它的 `base`）之上的类型：带着给 agent 的说明（`SKILL.md` 和 `reference/`）、一张开始表单（`inputs`）、几条开始提示，
有时还有新作品一开始就带着的起步文件。它没有自己的页面和代码，编辑、评论、导出都由内置类型完成。

| 模板 | 基于 | 做出来的是 |
| --- | --- | --- |
| [`translate`](types/translate/) | docs、page | 默认按原文自动选形态：图文多标签页文档（保留配图、视频、自动目录，「原文」和「术语表」各一个标签页），或保留原始动效与交互的原样网页译版；原文的标题、作者、链接、日期和封面图一并保留。也可以自己选定，包括三视图双语阅读页；快翻、普通、精翻三档 |
| [`xhs-book-cards`](types/xhs-book-cards/) | design | 小红书精读知识卡（支持拆书、播客、长文与研报，按内容体量自动决定页数或手动指定）：内置 10 套一键切换配色、10 套经典版式（杂志、报刊、VS 对比、金句、四格、导图、手账）及专属图解 |
| [`podcast-digest`](types/podcast-digest/) | docs | 按偏好语言生成的多标签页播客精华摘要与分章节精编文稿，内置视频嵌入、关键截图与内容图表 |
| [`architecture-diagram`](types/architecture-diagram/) | whiteboard、design、page | 根据描述、代码仓库或旧图画出的架构图：六套样式、八种布局，带 AWS、Google Cloud、Azure、Kubernetes 和网络设备图标 |
| [`explainer-video`](types/explainer-video/) | motion | 30 秒到两分钟、带配音的讲解视频，横版或竖版，讲清一个概念、一篇文章、一篇论文或一条新闻：先录配音，画面落在说到的词上，字幕、配乐、封面和发布文案都配好；七种讲法、八种风格 |
| [`wechat-svg-article`](types/wechat-svg-article/) | page | 公众号 SVG 动效长图：读者一打开就播放，页面跟着内容一小段一小段往下长，线稿自己画、数字滚动、等轴测场景拼起来，还能点一下揭开；改编自 Jane-xiaoer 的 [xiaoer-wx-svg](https://github.com/Jane-xiaoer/xiaoer-wx-svg) |
| [`slides-swiss-numbers`](types/slides-swiss-numbers/) | slides | 近白底、黑字、一种红，像瑞士海报一样只讲几个大数字：横条、立柱、一分为二和圆都按数值比例画 |
| [`slides-illustrated-story`](types/slides-illustrated-story/) | slides | 明亮的大色块配一套统一的墨线插画，agent 会按你的主题画新的抠图和场景，有四种画风；适合配合画图模型 |
| [`slides-gradient-brief`](types/slides-gradient-brief/) | slides | 黑底、特大白字、带颗粒的流体渐变：创意简报、发布、品牌提案 |
| [`slides-neon-glow`](types/slides-neon-glow/) | slides | 黑底、青蓝色柔光、霓虹细线卡片和设备框：讲应用和软件产品 |
| [`slides-digital-gallery`](types/slides-digital-gallery/) | slides | 大留白、细线和虹彩渲染图：展览、作品集、文化活动 |
| [`slides-bold-agency`](types/slides-bold-agency/) | slides | 紫、橙、青柠三色，特大窄体字加歪贴的标签：工作室和代理公司提案 |
| [`slides-pastel-editorial`](types/slides-pastel-editorial/) | slides | 平涂粉彩、细框线、胶囊标签和硬阴影，像一本设计杂志：年度回顾、品牌和文化故事 |
| [`slides-soft-brand`](types/slides-soft-brand/) | slides | 暖中性色、鹅卵石形状和安静的静物：品牌手册、温和的策略汇报 |
| [`slides-mono-grid`](types/slides-mono-grid/) | slides | 黑白灰、严格的 8×8 网格，配表格、参数和黑白图：设计复盘、方案、项目档案 |
| [`slides-okr-report`](types/slides-okr-report/) | slides | 奶油底配橙与深红、描边卡片和可编辑图表：季度目标、KPI 和业绩 |
| [`slides-blue-proposal`](types/slides-blue-proposal/) | slides | 清亮的蓝、浅蓝和磨砂玻璃：项目和公司提案 |
| [`slides-clay-hands`](types/slides-clay-hands/) | slides | 白底配明黄，长长的橡皮手臂伸进画面指一指、托一托、比个赞；适合配合画图模型 |
| [`slides-scrapbook`](types/slides-scrapbook/) | slides | 撕边牛皮纸、和纸胶带、拍立得和压花：相册、旅行和回忆；适合配合画图模型 |
| [`slides-soft-tubes`](types/slides-soft-tubes/) | slides | 淡紫底配巨大的缎面 3D 管、线圈和弹簧：发布和安静的提案；适合配合画图模型 |
| [`slides-ink-wash`](types/slides-ink-wash/) | slides | 宣纸底、水墨笔触加一轮朱红：文化、旅行和历史；适合配合画图模型 |
| [`slides-lime-shapes`](types/slides-lime-shapes/) | slides | 石灰白、炭黑、青柠和长春花蓝的几何图形，三套配色：演讲和工作坊 |
| [`slides-big-curves`](types/slides-big-curves/) ¹ | slides | 绿、朱红、蓝和淡紫的大块曲线配纤细大写字：年度故事和项目介绍 |
| [`slides-pixel-blocks`](types/slides-pixel-blocks/) ¹ | slides | 橙、水蓝和琥珀色方块从边缘一格格排进来：技术、游戏和开放数据 |
| [`slides-poster-rays`](types/slides-poster-rays/) ¹ | slides | 卡其纸、信号橙和黑，细框分格加放射线：计划和宣言 |
| [`slides-rounded-arches`](types/slides-rounded-arches/) ¹ | slides | 天蓝、石色和鼠尾草绿，一张画面透过许多圆拱露出来：城市和公共项目 |
| [`slides-blurred-garden`](types/slides-blurred-garden/) ¹ | slides | 油画般的动态模糊配松散的白色花朵线条：花园、香氛和文化 |
| [`slides-gradient-petals`](types/slides-gradient-petals/) ¹ | slides | 奶油色和亮蓝配带颗粒的渐变花瓣：音乐、舞蹈和青年活动 |
| [`slides-paper-cutouts`](types/slides-paper-cutouts/) ¹ | slides | 纹理纸上的剪纸图形配俏皮的字：读书报告、课堂和家庭故事；适合配合画图模型 |

¹ 改编自 Figma 官方模板，授权还在确认中：使用前请自行向 Figma 官方获取授权（见[致谢](#致谢)）。

标着“适合配合画图模型”的模板自带一套画，配上画图模型效果最好，比如 GPT Image 或 Nano Banana：可以是你所用应用自带的，也可以在
“设置 → 模型”里配置，agent 会按你的主题重新画。

## 怎么用

模板库默认已经添加，名字是 `open-artifacts`。在首页打开模板库就能浏览和安装，也可以用命令行：

```bash
open-artifacts types search 翻译                  # 在已添加的所有市场里搜索
open-artifacts types install translate@open-artifacts
```

和所有安装一样，每次安装都会先列出要装的内容并请你确认。添加一个市场不等于信任它的内容。

如果你移除了它，可以这样加回来：

```bash
open-artifacts marketplace add openartifactsai/open-artifacts-templates
open-artifacts marketplace update open-artifacts  # 重新读取最新的列表
```

## 目录结构

```text
marketplace.json            索引：市场的名字，每个模板一条
marketplace.lock.json       由 `open-artifacts marketplace build .` 生成，不要手改
types/<slug>/               一个模板：artifact-type.json、SKILL.md、reference/、icon.svg、preview/、starter/
examples/<slug>/            模板预览图截自的示例作品
```

示例旁边可能带着生成它的脚本（`*.gen.mjs`，在本仓库根目录运行，开头几行写了用法），改动之后可以用它重新生成示例和
模板的起步文件。要用内置类型命令行的脚本，从 `OPEN_ARTIFACTS_REPO` 找它：一份用 `npm run build -- --only cli` 构建过的
[openartifactsai/open-artifacts](https://github.com/openartifactsai/open-artifacts) 检出。

幻灯片模板（`types/slides-*/`）只写一份源稿，放在 `examples/<slug>/source/`，每段文字同时写着起始稿的提示语和示例的内容。
`node scripts/deck-templates.mjs build <slug>` 从它生成 `types/<slug>/starter/` 和 `examples/<slug>/deck/`，`shots` 把每一页画出来供检查，
`preview` 把示例的每一页画进 `types/<slug>/preview/` 并写进清单；其余用法见脚本开头。要改就改源稿，不要直接改那两份幻灯片。

`marketplace.lock.json` 里有每个条目的清单字段和文件校验和，列出模板库只需要读一次。它是生成的：有任何改动，都运行
`open-artifacts marketplace build .`，把结果一起提交。

## 这里的模板都满足什么

这里的模板由项目维护者制作，本仓库目前不接受外部的 pull request。想推荐一个模板，请
[新建一个 issue](https://github.com/openartifactsai/open-artifacts-templates/issues/new)，说明它能做出什么、给谁用。这里的每个模板都满足下面几条：

1. **是模板。** 写明内置的 `base`，不带 `scripts/` 或 `bin/`；JavaScript 只能出现在 `starter/` 里。`intents` 用自己的话写，
   不能是内置类型的 id。
2. **分类在列表里**：`writing`、`social`、`presentations`、`video`、`design`、`data`、`learning`、`teams`、
   `engineering`、`professional`、`personal` 或 `other`。
3. **有预览图**：一到六张真实截图（`.webp` 或 `.png`，每张不超过 1 MiB），截的是示例作品在内置类型的编辑器或页面里
   画出来的样子，列在 `gallery.preview` 里；第一张是卡片封面。不收效果图，也不收手画的图。幻灯片模板还要把所有页面按顺序
   列在 `gallery.pages` 里，最多 24 张：指针移到卡片上时翻的、“快速预览”里看的就是它们。
4. **有自己的图标**：`icon.svg`（或 `.png`、`.webp`，不超过 512 KiB），正方形，在清单里写成
   `"icon": { "file": "icon.svg" }`。首页会把它画在模板的卡片上和新建菜单里；不能和别的模板用同一张，SVG 只能是普通图形
   （不带脚本，不引用外部资源）。
5. **有示例作品。** `examples/<slug>/` 放着截预览图用的作品，并且能通过它所基于的内置类型的检查。带起步文件的模板，
   示例要从起步文件做出来。示例内容是你自己写的、公版的，或者是虚构的并注明虚构：不用受版权保护的书、文章、图片的摘录，
   不出现真实人物的私人信息。
6. **`SKILL.md` 写清楚怎么对待别人的材料**（只要模板会用到别人的材料）：哪些转述，哪些可以引用、引多少，出处和作者
   怎么注明。
7. **面向所有人。** 清单用英文写；简体中文放在 `i18n["zh-CN"]` 里，包括模板库里的标题、简介和标签，表单项的标签、说明和
   选项，以及开始提示的名字。也欢迎用同样的方式加其他语言。
8. **有允许我们再分发的许可证**：`license` 是 MIT（官方模板都用 MIT）、其他 OSI 认可的许可证，或者 CC BY 4.0（仅限改编自以该许可
   发布的设计的模板），并填写 `author` 和 `homepage`。模板文件夹里的所有内容都适用这个许可证。用 CC BY 的模板，要在 `SKILL.md`、
   自带的幻灯片和[致谢](#致谢)里写明原作、作者和两个链接，说明改了什么，并且不带原作的任何文件、图片和名称。原作许可证还在确认的模板，要在简介里和
   开始做之前说明；如果答复是不行，就撤下。
9. **通过下面的检查**，并且不申请用不到的能力和网络访问。

维护者还会逐个看模板的质量：它做出来的东西是不是人们愿意留着用的，它的说明能不能稳定地做出这样的东西。

## 添加模板

1. 做好模板，把它的文件夹移到 `types/<slug>/`。`open-artifacts types new <slug> --base <type>` 从零开始做一个；
   `open-artifacts types from <artifact> --as-template --id <slug>` 用你做过的作品生成一个，
   `open-artifacts types from-skill <folder> --base <type> --id <slug>` 用一个 agent skill 生成一个。这几条命令都会输出
   写到了哪个文件夹。模板的示例作品放在 `examples/<slug>/`。
2. 在 `marketplace.json` 的 `entries` 里加上 `{ "source": "./types/<slug>" }`。
3. 运行下面两条命令，修好它们报告的问题，把 `marketplace.lock.json` 和你的改动一起提交：

   ```bash
   open-artifacts types check types/<slug> --for-share
   open-artifacts marketplace build .
   ```

4. Check 工作流（`.github/workflows/check.yml`）会对每个模板运行第一条命令，对每个示例运行内置类型的检查，再运行
   `open-artifacts marketplace build . --check` 和 `node scripts/check-icons.mjs`。每次 push 和每天一次，对照
   openartifactsai/open-artifacts 的 `main` 分支跑（那边的改动弄坏了模板，这里就会报出来），同时对照它最新的正式版，
   也就是大家装着的那个版本。

修改模板时，提高它的 `version`（修问题 `1.0.0` → `1.0.1`，加功能 `1.1.0`），重新生成 lock，同样走一遍上面的检查。
装过它的人会看到有新版本，不会自动更新。

## 下架

如果某个模板、示例或预览图未经允许用了你的作品、提到了你，或者有害、误导，请
[新建一个 issue](https://github.com/openartifactsai/open-artifacts-templates/issues/new)，标题写 `Takedown: <slug>`，
说明是什么、为什么应该下架。细节不便公开的话，issue 里先不写细节，请我们提供私下联系的方式。核实期间，我们可以立即把
这一条从 `marketplace.json` 里去掉：模板库不再提供它，已经装在别人电脑上的副本会保留，直到他们自己移除。

## 致谢

这里的三个模板（翻译、小红书拆书卡片、播客导读）改编自
[baoyu-skills](https://github.com/JimLiu/baoyu-skills)（MIT，© 2026 Jim Liu）。架构图模板的图标是为它专门画的，不是各厂商的官方图标，
图标下写的产品名称是其所有者的商标。讲解视频模板是专为 Motion 写的，做法参考了 [BaoCut](https://github.com/JimLiu/baocut) 的讲解视频流程和
[explainer-video](https://github.com/doorlessai/explainer-video)（MIT），没有使用它们的文字和代码；示例里的配音由
[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)（Apache-2.0）生成。

公众号 SVG 动效长图模板改编自 Jane-xiaoer 的 [xiaoer-wx-svg](https://github.com/Jane-xiaoer/xiaoer-wx-svg)（MIT，© 2026 Jane-xiaoer），
改编了哪些内容、协议全文见[它的致谢页](types/wechat-svg-article/reference/credits.md)。

幻灯片模板改编自 Figma Community 上以 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans) 发布的设计：

| 模板 | 改编自 | 作者 |
| --- | --- | --- |
| `slides-swiss-numbers` | [Data Visualization](https://www.figma.com/community/file/1493538201810733534) | Deck Supply |
| `slides-illustrated-story` | [Presentation Template with Yuppies Illustrations](https://www.figma.com/community/file/948565179355115547) | Lummi |
| `slides-gradient-brief` | [Creative Brief](https://www.figma.com/community/file/1498501134628149904) | SlideKit |
| `slides-neon-glow` | [Apps Software Gradient Pitch](https://www.figma.com/community/file/1493642781820259943) | Deck Supply |
| `slides-digital-gallery` | [Vixtion Digital Art Presentation Template](https://www.figma.com/community/file/1496073720971284547) | RRGraph |
| `slides-bold-agency` | [Digital Agency Pitch Deck](https://www.figma.com/community/file/1458748396350547827) | RRGraph |
| `slides-pastel-editorial` | [Brutal Trends](https://www.figma.com/community/file/1437837329685658103) | angel |
| `slides-soft-brand` | [Soft Tones Elegant Brand](https://www.figma.com/community/file/1498351982693993020) | Stieve Lourenço |
| `slides-mono-grid` | [The Grid Deck Template](https://www.figma.com/community/file/1523971691815381354)（免费的精简版） | Katya Kovalenko |
| `slides-okr-report` | [KPI Dashboard Presentation](https://www.figma.com/community/file/1496074449803821125) | RRGraph |
| `slides-blue-proposal` | [Bluey- Business/Company Proposal Presentation](https://www.figma.com/community/file/1388060716423634971) | Marvis |
| `slides-clay-hands` | [3d Emoji Gestures Startup App Presentation Template - Freebie](https://www.figma.com/community/file/1507382995062157833) | Volodymyr Dzhevaha |
| `slides-scrapbook` | [My Scrapbook Album](https://www.figma.com/community/file/1527151374620975464) | noam aharfi |
| `slides-soft-tubes` | [Abstract 3D Presentation Templates - Light Pastel](https://www.figma.com/community/file/1326294110459526499) | Ben Diagi |
| `slides-ink-wash` | [JAPAN: Country Presentation Template](https://www.figma.com/community/file/1537509703391261244) | Rehan Raihan |
| `slides-lime-shapes` | [Minimalist Simple Slide Deck Presentation Template](https://www.figma.com/community/file/1162281073102570063) | Geena Yin |

改动说明：每一套都是照着原作的样子用 HTML 重做的，版式、文字、数字和图片都是新的，这里没有原作的文件、照片、插画、标志和字体。
原作者没有为这些模板背书。Brutal Trends 的作者还要求：不得转卖这份设计，并保留 CC BY 许可。

另外七套用同样的办法改编自 Figma 官方制作的模板。Figma 帮助中心写明
[幻灯片模板以 CC BY 4.0 发布](https://help.figma.com/hc/en-us/articles/360042296374-Figma-Community-copyright-and-licensing)，但这几套模板的页面上没有标许可证，我们已经
请 Figma 确认。**在 Figma 确认之前，使用前请自行向 Figma 官方获取授权**，尤其是要公开发布或商用时；开始使用这些模板时也会提醒。Figma 没有为
它们背书。

| 模板 | 改编自 |
| --- | --- |
| `slides-big-curves` | [Curve Study](https://www.figma.com/community/file/1580380815063014407) |
| `slides-pixel-blocks` | [Pixel Grid](https://www.figma.com/community/file/1574948435881517952) |
| `slides-poster-rays` | [Modernist Signal](https://www.figma.com/community/file/1574946838718935914) |
| `slides-rounded-arches` | [Civic Geometry](https://www.figma.com/community/file/1574942374861968202) |
| `slides-blurred-garden` | [Botanical Blur](https://www.figma.com/community/file/1574940234772638526) |
| `slides-gradient-petals` | [Pop Motion](https://www.figma.com/community/file/1574948563160591235) |
| `slides-paper-cutouts` | [Collage](https://www.figma.com/community/file/1440852531484213653) |

幻灯片模板和它们的示例（`types/slides-*/`、`examples/slides-*/`）以 CC BY 4.0 许可发布（上面七套
仅指我们自己制作的部分），本仓库的其他内容以 MIT 许可发布
（[LICENSE](LICENSE)）。
