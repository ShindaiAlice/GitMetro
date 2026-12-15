# GitMetro

Your year on GitHub as a subway map. Each line follows a public repository, and each station marks a month you committed to it.

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

[Zhengzhou](examples/summer.svg) · [Bernina](examples/paper.svg) · [Tokyo Station](examples/night.svg) · [Nogawa](examples/sakura.svg) · [Enoden](examples/mono.svg)

![Animated GitMetro map with five repositories and 44 active repository-months](examples/paper.svg)

The browser opens on **Zhengzhou**. This theme pairs a real Xiaoqiao Station arrival with sunlit leaves. Keep the photo credits on exports and share adaptations under [CC BY-SA 4.0](CREDITS.md). To render it from the command line, use `node cli.mjs --demo 2025 summer summer.svg on`. The CLI and workflow still default to paper.

## Try it

Open `index.html` for the offline demo and exports. For live queries use Node.js 22 or newer. No package installation is needed.

```sh
node serve.mjs
```

Open the printed loopback URL, including `?local=1`. On Windows, double-click `Start.cmd`. Enter a GitHub login, pick a year and select **Generate map**. Click a station to read its monthly count. Export an animated or static SVG, or a static 2240 × 1320 PNG. Stop the server with Ctrl+C.

For static hosting keep index.html, style.css, locales.js, app.js, data.js, art.js, map.js, inter.woff2 and Inter-LICENSE.txt together. Direct browser requests depend on GitHub access and CORS. If a request fails, the previous map stays on screen.

## Generate a file

```sh
node cli.mjs --demo 2025 paper demo.svg on
node cli.mjs octocat 2019 night metro.svg off
node --test test.cjs
```

Replace the login and year with your own. Syntax is `node cli.mjs USER [YEAR] [THEME] [OUTPUT.svg] [on|off]`. Defaults are the current UTC year, paper, metro.svg and animation on. The command replaces the specified SVG on success. To use an authenticated GitHub CLI session in Bash, run `GITMETRO_TOKEN="$(gh auth token)" node cli.mjs YOUR_LOGIN`. Keep tokens out of the browser and version control.

## Profile README

1. Put the project in a personal repository. For an existing profile repository copy `cli.mjs`, `data.js`, `art.js`, `map.js`, `test.cjs`, `examples/`, `.gitattributes` and [the workflow](.github/workflows/metro.yml) into the same relative locations. Merge any existing attributes. Keep the MIT license notice.
2. Run **Actions → Render GitMetro → Run workflow** on the default branch. The workflow uses the repository owner's login and the built-in GitHub token. It needs permission to commit `metro.svg`. For an organization, replace the LOGIN value with a user login. For weekly updates uncomment both schedule lines.
3. Embed the file in that repository's README.

```md
![My GitMetro map](./metro.svg)
```

## What is counted

- **Search**, the default, queries public [commit search](https://docs.github.com/en/rest/search/search#search-commits) by author and author date. It reads at most 1,000 matches in descending date order. Each SHA is attributed to its first matching repository, so a mirror may appear. GitHub indexing, search limits and rate limits apply.
- **GraphQL**, used by the workflow or when the CLI or local server has `GITMETRO_TOKEN`, reads [commit contributions by repository](https://docs.github.com/en/graphql/reference/users#contributionscollection) in quarterly windows. It considers up to 25 repositories per quarter and filters out nonpublic repositories. Only the server or CLI handles the token.
- Dates use UTC. The map totals cover at most five displayed repositories. Search results may differ from profile contributions. **PARTIAL** flags incomplete search results or a collection reaching the configured limit. A missing language falls back to a free color.
- The diagram uses preset tracks, adjusted for activity. Colors favor the primary language where possible. Larger stops mean more commits. White interchanges connect adjacent active stops in one month. Solid lines span first to last activity, including any intervening quiet months. Dashed extensions, terrain and train speeds are illustrative.
- The demo is fictional. No analytics, remote fonts or third-party services beyond GitHub.

[Code · MIT](LICENSE) · [Railway photographs and Inter font credits](CREDITS.md)
