# GitMetro

把一年的 GitHub 公开提交或本地 Git 记录画成地铁线路图。每条线代表一个仓库，每个站点代表该仓库有提交的一个月。

[在线画图](https://shindaialice.github.io/GitMetro/) · [打开本地年度样例](https://shindaialice.github.io/GitMetro/?example=weekcard) · [下载离线版 ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip) · [49 秒中文演示](https://github.com/ShindaiAlice/GitMetro/releases/download/v0.5.0/GitMetro-zh.mp4)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

[盛夏郑州](examples/summer.svg) · [伯尔尼纳](examples/paper.svg) · [东京夜行](examples/night.svg) · [野川樱季](examples/sakura.svg) · [江之电](examples/mono.svg)

![盛夏郑州主题演示](examples/summer.svg)

网页默认显示“盛夏郑州”。这套主题使用小乔站列车实拍和独立的林叶照片，导出图采用 [CC BY-SA 4.0](CREDITS.md)，请保留署名并以相同许可分享改编版本。命令行和工作流保留原默认主题。

## 把这一年做成竖版海报

[试用年度海报](https://shindaialice.github.io/GitMetro/?example=poster) · [查看 Git Weekcard 样例](examples/year-poster.svg) · [下载高清 PNG](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-poster.png)

选好铁路主题后，点月份旁的 **年度海报**。最上方是全年提交数、活跃月份与提交最多的月份。中间沿用地图上的站点和换乘，每列下方是当月合计。底部按提交总数排序，保留原线路编号。统计只覆盖图上最多五条线路，最高月份并列时标出最早的一个。

每次打开海报都会默认隐藏账号、仓库名和语言信息。若需署名，先在主图关闭「隐藏名称」，再在预览中关闭一次。分享前请留意每月计数仍然可见。动画开关和当前选中的月份不会改变海报内容。

```sh
node cli.mjs --poster examples/local.json summer poster.svg
```

浏览器可导出 1080 × 1440 SVG 和 2160 × 2880 PNG。命令行只读取本地快照，默认保存为 `poster.svg`，固定隐藏名称并拒绝覆盖已有文件。上面这组 Git Weekcard 示例数据全年共 467 次提交，其中 11 月占 83 次，与对应月票相同。

<a href="https://shindaialice.github.io/GitMetro/?example=poster"><img src="examples/year-poster.svg" width="432" alt="郑州小乔站铁路实拍，4 条线路的 12 个月提交量和年度合计"></a>

## 逐月回放和月票

点地图下方的月份查看当月总数，或点播放键从当前位置逐月回放。点站点会选中它所在的月份，方向键可以在月份间切换。月度统计只包括地图上展示的线路。

点 **月票**，保存一张带铁路实拍的 SVG 或 2240 × 1120 PNG。未选择月份时，先展示全年提交最多的月份。月票默认隐藏名称。要显示名称，先取消主界面的「隐藏名称」，再在月票预览中取消隐藏。月票只列当月活跃线路。原来的 SVG、PNG 和分享链接仍然是完整年度地图。

[查看 11 月示例月票](examples/november-ticket.svg) · [试用 Git Weekcard 年度样例](https://shindaialice.github.io/GitMetro/?example=weekcard)

```sh
node cli.mjs --ticket examples/local.json 11 summer november.svg
```

命令行使用 1 到 12 表示月份，始终隐藏名称，默认写到 `ticket.svg`。请选择一个尚不存在的文件。用 `node --test test.cjs` 检查生成结果。已装 `playwright-core` 和 Edge 或 Chrome 时还可运行 `node scripts/months.cjs`。

## 分享地图链接

[打开东京夜行样例](https://shindaialice.github.io/GitMetro/#map=1.2025.night.3.12-15-21-0-32-17-0-15-36-19-41-21.0-0-12-11-8-20-18-7-0-18-24-7.6-13-0-0-11-12-7-9-0-4-11-3.0-0-0-5-4-0-6-2-8-5-7-0)。点击「分享地图」查看对方将看到的内容，再点「复制链接」。即使未勾选「隐藏名称」，链接也会移除用户名、仓库名和编程语言，改用项目编号。线路配色可能随之变化。

拿到链接的人都能看到年份、月度提交量、主题、动画选项以及示例或数据不完整标记。数据写在网址的 `#map=` 后面。生成链接无需上传快照，对方打开托管页面后可以直接点站看数据或导出，无需查询 GitHub 贡献记录。请先确认是否愿意公开这些统计数字。系统设置了减少动态效果时，默认显示静态地图。

也可以直接用 `node cli.mjs --link examples/local.json night on` 从快照生成链接。主题和动画开关可省略，默认使用 `paper` 和 `on`。

## 从本地 Git 画图

在仓库目录里，用 PowerShell、Bash 或 Zsh 运行下列命令。

```sh
git log --no-merges --format=%aI > dates.txt
```

先选年份，再点「导入本地数据」。选 1 到 5 份日期文件，每份对应一条线。命令导出当前分支所有作者的提交日期，排除合并提交。网页按 UTC 分月，跳过该年没有活动的文件，用项目编号代替文件名。相同时间的记录会分别计数，请避免重复导入同一份历史。文件由浏览器本地读取，单份不超过 2 MiB，支持 UTF-8 和带 BOM 的 UTF-16LE。

点「保存 JSON」可保留每月计数。也可以导入[样例](examples/local.json)或 [Git Weekcard](https://github.com/ShindaiAlice/git-weekcard/blob/main/README.zh-CN.md) 从多个本地仓库按作者筛选、跨分支去重后生成的快照。导入 JSON 时使用文件中的年份。命令行同样可以离线画图。

```sh
node cli.mjs --snapshot examples/local.json night map.svg off
```

「隐藏名称」会替换地图和后续导出的 SVG、PNG、JSON 里的用户名和仓库名，同时去掉编程语言。输入框、原文件、年份和活跃规律仍保留。分享整屏截图前请检查输入框。

<details>
<summary>快照格式 v1</summary>

顶层包含 `version: 1`、GitHub 格式的 `user`、2008 年至当前 UTC 年的整数 `year`，以及 1 到 5 条 `lines`。每条线都要有不重复的 `repo`，`counts` 按一月至十二月给出 12 个 0 到 1,000,000 的整数，至少有一个正数。可选字段包括线路的 `language` 和顶层布尔值 `partial`、`demo`。保存时只写入支持的字段。

</details>

## 在本机运行

解压项目，在 Windows 上双击 **Start.cmd**，使用 Node.js 22 或更高版本。也可以在项目目录执行以下命令，打开终端打印的完整地址，保留末尾的 `?local=1`。按 Ctrl+C 停止服务。

```sh
node serve.mjs
```

输入用户名并选择年份，点击“生成地图”。点击站点查看仓库和当月提交数。SVG 可保留列车动画，PNG 是 2240 × 1320 静态图。查询失败时会保留上一张地图。

直接打开 `index.html` 可离线查看虚构示例并导出。网页也可静态部署，保留同目录下的 style.css、locales.js、app.js、map.js、art.js、data.js、inter.woff2 和 Inter-LICENSE.txt。浏览器直连 GitHub 受网络和跨域设置影响。

## 命令行

```sh
node cli.mjs --demo 2025 summer demo.svg on
node cli.mjs octocat 2019 night metro.svg off
node --test test.cjs
```

依次替换用户名、年份、主题、输出文件和动画开关。默认使用 UTC 当年、paper、metro.svg 和 on。成功生成会覆盖同名 SVG。支持 summer、paper、night、sakura、mono。

本地服务和命令行默认无需登录。若已登录 GitHub CLI，可在 PowerShell 中用下列方式查询贡献数据。仅当你希望使用当前登录身份时执行。令牌仅在当前进程环境中传递，切勿粘贴到网页或提交到仓库。

```powershell
$env:GITMETRO_TOKEN = gh auth token
try { node serve.mjs --open } finally { Remove-Item Env:GITMETRO_TOKEN }
```

## 放到 GitHub 个人主页

1. 将项目放在个人仓库。已有个人主页仓库时，按原目录复制 cli.mjs、data.js、art.js、map.js、locales.js、test.cjs、examples/ 和 [.github/workflows/metro.yml](.github/workflows/metro.yml)，合并 .gitattributes 并保留 MIT 许可声明。
2. 在默认分支选择 **Actions → Render GitMetro → Run workflow**。使用内置令牌，生成仓库所有者当年的地图，需要允许工作流写入 metro.svg。组织仓库请将 LOGIN 改为个人用户名。取消工作流中 schedule 和 cron 两行注释即可每周更新。
3. 在同一仓库 README 中插入 `![我的 GitMetro 地图](./metro.svg)`。

## 如何读图

- 只统计图上最多五个仓库。颜色优先匹配主要语言，冲突时使用空闲颜色。圆点越大，当月提交越多。相邻线路同月活跃时会显示白色换乘通道。
- 实线连接首末活跃月，没有圆点的月份没有提交。虚线、河流与车速仅供装饰。线路采用预设轨道，再按活跃分布调整。
- **Search** 按作者和日期检索公开提交，最多取最近 1,000 条匹配结果。同一哈希只保留第一个匹配仓库，可能出现镜像。搜索索引及限流会影响结果。
- **GraphQL** 按季度查询 GitHub 贡献数据，每季度最多读取 25 个仓库，再过滤非公开仓库。自动化工作流默认使用此方式。本地可设置 GITMETRO_TOKEN 启用。
- 时间采用 UTC。两种统计口径可能不同。搜索不完整或达到采集上限时标记 PARTIAL。示例数据完全虚构。

[源代码 MIT 许可证](LICENSE) · [铁路照片与字体授权](CREDITS.md)
