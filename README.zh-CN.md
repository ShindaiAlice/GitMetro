# GitMetro

把一年的 GitHub 公开提交画成地铁线路图。每条线代表一个仓库，每个站点代表该仓库有提交的一个月。

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

[盛夏郑州](examples/summer.svg) · [伯尔尼纳](examples/paper.svg) · [东京夜行](examples/night.svg) · [野川樱季](examples/sakura.svg) · [江之电](examples/mono.svg)

![盛夏郑州主题演示](examples/summer.svg)

网页默认显示“盛夏郑州”。这套主题使用小乔站列车实拍和独立的林叶照片，导出图采用 [CC BY-SA 4.0](CREDITS.md)，请保留署名并以相同许可分享改编版本。命令行和工作流保留原默认主题。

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

1. 将项目放在个人仓库。已有个人主页仓库时，按原目录复制 cli.mjs、data.js、art.js、map.js、test.cjs、examples/ 和 [.github/workflows/metro.yml](.github/workflows/metro.yml)，合并 .gitattributes 并保留 MIT 许可声明。
2. 在默认分支选择 **Actions → Render GitMetro → Run workflow**。使用内置令牌，生成仓库所有者当年的地图，需要允许工作流写入 metro.svg。组织仓库请将 LOGIN 改为个人用户名。取消工作流中 schedule 和 cron 两行注释即可每周更新。
3. 在同一仓库 README 中插入 `![我的 GitMetro 地图](./metro.svg)`。

## 如何读图

- 只统计图上最多五个仓库。颜色优先匹配主要语言，冲突时使用空闲颜色。圆点越大，当月提交越多。相邻线路同月活跃时会显示白色换乘通道。
- 实线连接首末活跃月，没有圆点的月份没有提交。虚线、河流与车速仅供装饰。线路采用预设轨道，再按活跃分布调整。
- **Search** 按作者和日期检索公开提交，最多取最近 1,000 条匹配结果。同一哈希只保留第一个匹配仓库，可能出现镜像。搜索索引及限流会影响结果。
- **GraphQL** 按季度查询 GitHub 贡献数据，每季度最多读取 25 个仓库，再过滤非公开仓库。自动化工作流默认使用此方式。本地可设置 GITMETRO_TOKEN 启用。
- 时间采用 UTC。两种统计口径可能不同。搜索不完整或达到采集上限时标记 PARTIAL。示例数据完全虚构。

[源代码 MIT 许可证](LICENSE) · [铁路照片与字体授权](CREDITS.md)
