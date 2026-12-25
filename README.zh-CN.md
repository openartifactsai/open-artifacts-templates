# Open Artifacts 模板库

[English](README.md) | [简体中文](README.zh-CN.md)

本仓库是 Open Artifacts 的官方市场：首页的「模板库」可以安装这里的模板，装好以后 agent 就能从它开始做作品。模板是建在某个内置类型
（它的 `base`）之上的类型：带着给 agent 的说明（`SKILL.md` 和 `reference/`）、一张开始表单（`inputs`）、几条开始提示，
有时还有新作品一开始就带着的起步文件。它没有自己的页面和代码，编辑、评论、导出都由内置类型完成。

| 模板 | 基于 | 做出来的是 |
| --- | --- | --- |
| [`translate`](types/translate/) | docs、page | 默认按原文自动选形态：图文多标签页文档（保留配图、视频、自动目录与术语表），或保留原始动效与交互的原样网页译版；也可以自己选定，包括三视图双语阅读页；快翻、普通、精翻三档 |
| [`xhs-book-cards`](types/xhs-book-cards/) | design | 小红书精读知识卡（支持拆书、播客、长文与研报，按内容体量自动决定页数或手动指定）：内置 10 套一键切换配色、10 套经典版式（杂志、报刊、VS 对比、金句、四格、导图、手账）及专属图解 |
| [`podcast-digest`](types/podcast-digest/) | docs | 按偏好语言生成的多标签页播客精华摘要与分章节精编文稿，内置视频嵌入、关键截图与内容图表 |
| [`architecture-diagram`](types/architecture-diagram/) | whiteboard、design、page | 根据描述、代码仓库或旧图画出的架构图：六套样式、八种布局，带 AWS、Google Cloud、Azure、Kubernetes 和网络设备图标 |
| [`explainer-video`](types/explainer-video/) | motion | 30 秒到两分钟、带配音的讲解视频，横版或竖版，讲清一个概念、一篇文章、一篇论文或一条新闻：先录配音，画面落在说到的词上，字幕、配乐、封面和发布文案都配好；七种讲法、八种风格 |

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
   画出来的样子，列在 `gallery.preview` 里；第一张是卡片封面。不收效果图，也不收手画的图。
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
8. **有允许我们再分发的许可证**：`license` 是 MIT（官方模板都用 MIT）或其他 OSI 认可的许可证，并填写 `author` 和
   `homepage`。文件夹里的所有内容都受它约束。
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
[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)（Apache-2.0）生成。本仓库的全部内容以 MIT 许可发布
（[LICENSE](LICENSE)）。
