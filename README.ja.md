# GitMetro

[ブラウザーで試す](https://shindaialice.github.io/GitMetro/) · [ローカルの例](https://shindaialice.github.io/GitMetro/?example=weekcard) · [ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

ユーザー名と年を選ぶと、公開コミット数の多いリポジトリを最大5件、路線図にします。初期表示は架空の例です。

![GitHub 貢献マップ](examples/summer.svg)

**[年間ポスター](https://shindaialice.github.io/GitMetro/?example=poster)** · 表示中の路線と各月の合計、コミットが最も多い月を縦長の SVG または PNG で保存します。初期設定では名前は非表示です。 [SVG](examples/year-poster.svg) · `node cli.mjs --poster examples/local.json summer poster.svg`

**月間パス** · 路線図の下で月を選択するか、1 年間を再生してください。[月間パス](examples/november-ticket.svg)では、その月に活動した路線を SVG または PNG で保存できます。初期設定では名前が非表示です。月を選んでいない場合はコミットが最も多い月を開きます。共有リンクは引き続き 1 年間の地図です。

年を選んで Git の日付ファイルを 1〜5 個読み込めます。処理はブラウザー内で完結します。JSON の保存・再読み込みや、名前を隠した地図の書き出しにも対応しています。

**地図を共有** でユーザー名、リポジトリ名、言語を省いたリンクを作成できます。リンクを知る人は誰でも年、月別のコミット数、テーマを閲覧できます。

~~~sh
git log --no-merges --format=%aI > dates.txt
~~~

## マップの見方

左から1月〜12月。路線はリポジトリ、駅は活動月を表します。駅が大きいほどコミットが多く、同じ月に活動した隣の路線とは白い線でつながります。駅を選ぶと件数が表示されます。

実線は最初から最後の活動月まで。駅のない月はコミットがありません。点線と列車の速度は演出です。

検索は最大1,000件で、SHA の重複を除き UTC で集計します。PARTIAL は一部のみの集計を示します。プロフィールとは件数が異なる場合があります。

アニメーション付き SVG と静止画 PNG を端末で保存できます。

## マップを作成

Node.js 22 以上で起動し、表示された URL を開きます。Windows では Start.cmd も使えます。

~~~sh
node serve.mjs
~~~

## CLI · Node.js 22+

~~~sh
node cli.mjs USER 2025 summer metro.svg on
node cli.mjs --snapshot examples/local.json night map.svg off
node cli.mjs --link examples/local.json night on
node --test test.cjs
~~~

`summer` · `paper` · `night` · `sakura` · `mono`

## GitHub Actions

ユーザー名と年を置き換えてください。GitHub Actions で更新するにはワークフローを有効にし、プロフィールの README に画像を追加します。

[.github/workflows/metro.yml](.github/workflows/metro.yml) → Actions → Render GitMetro → Run workflow

~~~md
![GitMetro](./metro.svg)
~~~

## 写真の出典

鄭州のテーマは写真2点を切り抜き、色調を調整して合成しています。クレジットを残し、改変版も同じライセンスで共有してください。

[MIT](LICENSE) · [CC BY-SA 4.0](CREDITS.md)
