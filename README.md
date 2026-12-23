# Oneiro

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](https://github.com/the-shop/mitnc/blob/main/LICENSE)

Oneiro 是一款面向 Microsoft Edge 的中文新标签页扩展。打开新标签页时，可以读一句诗、搜索网页，或直接打开收藏夹和常用网站。诗词、传统色和背景动画都随扩展保存在本地。

## 使用新标签页

- **读诗与收藏**　从 332,710 条唐诗、宋诗和宋词记录中抽取诗句。点击书签图标收藏当前诗句，在设置中开启「收藏诗句」后，只展示已收藏的诗句。点击诗句、篇名或作者可在线搜索相关资料。
- **搜索与导航**　在页面中央输入关键词，按 Enter 搜索。可以选择百度、必应、Google 或 DuckDuckGo。下方展示浏览器收藏夹、常用网站和手动添加的网址。右键点击手动添加的网站可编辑或移除。
- **选择传统色**　点击左上角的色名依次换色，或打开调色板，从 48 种传统色中直接选择。页面明暗跟随系统。
- **切换背景**　刷新时自动更换场景，点击景名可手动切换。播放按钮可暂停或恢复动画。系统开启减少动态效果时，背景保持静止。
- **调整布局**　点击左下角的设置按钮，可切换字体、图标风格和搜索引擎，调整每行图标数量、书签行数及各区域的显示状态。

| 场景 | 互动方式 |
| --- | --- |
| 云山 | 移动指针，远近山影随之偏移 |
| 潮汐 | 在空白处移动指针或轻触，水面泛起涟漪 |
| 落英 | 移动指针，改变花瓣飘落的方向 |
| 流萤 | 移动指针，光点向指针附近聚拢 |

## 从源码安装

项目使用 React、WXT 和 Tailwind CSS。开发环境需要 Node.js 和 pnpm，已在 Windows、Node.js 24 环境下构建验证。

下载并解压源码，进入包含 `package.json` 的项目根目录，运行以下命令。

```powershell
pnpm install --frozen-lockfile
pnpm run build
```

1. 在 Edge 地址栏打开 `edge://extensions/`，开启「开发人员模式」。
2. 点击「加载解压缩的扩展」，选择项目下的 `.output\chrome-mv3` 目录。
3. 按 Ctrl + T 打开新标签页。如果 Edge 询问是否保留更改，选择「保留更改」。

请保留加载的目录。修改源码后重新构建，在扩展管理页重新加载 Oneiro，再打开新标签页。开发时也可以运行 `pnpm run dev`。

## 数据与权限

诗词库位于 `public/poetry/`，按 335 个数据文件存放。展示诗句时按需读取对应文件，无需在线请求诗词服务。网页搜索和访问网站需要联网。

| 权限 | 用途 |
| --- | --- |
| `bookmarks` | 读取收藏夹及文件夹层级，支持书签管理 |
| `topSites` | 获取浏览器提供的常用网站 |
| `favicon` | 显示网站图标 |
| `storage` | 保存显示偏好、诗句收藏和手动添加的网站 |

## 来源与致谢

本项目的源码主要来自 [zzhorc/Oneiro](https://github.com/zzhorc/Oneiro)，在其基础上增加了本地诗词库、居中搜索、传统色板和互动背景，并调整了收藏夹与常用网站布局。上游源码保留原有的 MIT 许可证。LongMarch3174 的原创部分采用 MIT + NO CLAUDE 许可证（MITNC-1.0）。两份许可文本均见 [LICENSE](LICENSE)。

将中国传统色、动态背景和古典诗词结合在新标签页中的设计创意来自 [几枝（liminalpurr/jizhi）](https://github.com/liminalpurr/jizhi)。

诗词数据来自 [Chinese Poetry](https://github.com/chinese-poetry/chinese-poetry)，保留其 [MIT 许可证](public/poetry/LICENSE)。传统色名称和色值参考 [Chinese Traditional Colors](https://github.com/reorx/cht-colors/blob/master/data/cht-colors.json)。
