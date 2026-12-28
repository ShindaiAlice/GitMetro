# GitMetro

Turn a year of GitHub or local Git commits into a subway map. Each line follows a repository. Each station marks an active month.

[Open the live map](https://shindaialice.github.io/GitMetro/) · [Try a local year](https://shindaialice.github.io/GitMetro/?example=weekcard) · [Download the offline ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip) · [49s demo · 中文](https://github.com/ShindaiAlice/GitMetro/releases/download/v0.5.0/GitMetro-zh.mp4)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

[Zhengzhou](examples/summer.svg) · [Bernina](examples/paper.svg) · [Tokyo Station](examples/night.svg) · [Nogawa](examples/sakura.svg) · [Enoden](examples/mono.svg)

![Animated GitMetro map with five repositories and 44 active repository-months](examples/paper.svg)

The browser opens on **Zhengzhou**. This theme pairs a real Xiaoqiao Station arrival with sunlit leaves. Keep the photo credits on exports and share adaptations under [CC BY-SA 4.0](CREDITS.md). To render it from the command line, use `node cli.mjs --demo 2025 summer summer.svg on`. The CLI and workflow still default to paper.

## Make a portrait year poster

[Try the poster](https://shindaialice.github.io/GitMetro/?example=poster) · [Git Weekcard sample](examples/year-poster.svg) · [Full-size PNG](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-poster.png)

Pick a railway theme and open **Year poster** next to the months. Read the annual total, active months and busiest month above the map. Each column ends with the monthly total. The list below ranks repositories while keeping their original line numbers. Counts cover up to five displayed lines. Ties highlight the earliest peak.

Names and language metadata start hidden on every visit. Turn masking off in both the map and the preview to show names. Monthly activity is still visible when masked. Selecting a month or playing the map leaves the poster unchanged.

```sh
node cli.mjs --poster examples/local.json summer poster.svg
```

The browser saves a 1080 × 1440 SVG or 2160 × 2880 PNG. The CLI reads a local snapshot, always hides names and refuses to overwrite an existing file. Its default output is `poster.svg`. The Git Weekcard sample has 467 annual commits, including the same 83 as the November pass.

<a href="https://shindaialice.github.io/GitMetro/?example=poster"><img src="examples/year-poster.svg" width="432" alt="A train arriving at Xiaoqiao above a year of activity on four lines"></a>

## Replay the year and save a month pass

Choose a month under the map, select a station, or press play to step through the year. Arrow keys move between months. Counts cover only the routes on this map.

Open **Month pass** to save that month's active lines as an SVG or a 2240 × 1120 PNG with the current railway photograph. Without a selection, the pass opens on the busiest month. Names are hidden by default. To include names, turn off masking on the main map and in the pass preview. The main SVG, PNG and shared map links continue to cover the full year.

[November sample pass](examples/november-ticket.svg) · [Explore the Git Weekcard example](https://shindaialice.github.io/GitMetro/?example=weekcard)

```sh
node cli.mjs --ticket examples/local.json 11 summer november.svg
```

The CLI accepts months 1–12, always hides names and creates a new file (default `ticket.svg`). With `playwright-core` and a local Chromium browser, run `node scripts/months.cjs` to exercise playback, keyboard navigation and all five ticket themes. Set `BROWSER_CHANNEL` to override the default browser.

## Share a map by link

[Open a shared Tokyo night map](https://shindaialice.github.io/GitMetro/#map=1.2025.night.3.12-15-21-0-32-17-0-15-36-19-41-21.0-0-12-11-8-20-18-7-0-18-24-7.6-13-0-0-11-12-7-9-0-4-11-3.0-0-0-5-4-0-6-2-8-5-7-0). Choose **Share map** to preview the result, then **Copy link**. Links always use project numbers, even when **Hide names** is off. The preview omits the account name, repository names and languages, so route colors may change.

Anyone with the link can read the year, monthly counts, display settings and sample or partial flags. The data lives after `#map=` in the URL. Creating the link does not upload a snapshot. The recipient opens the hosted page and can inspect stations or download a copy without querying GitHub for contributions. Share only counts you are comfortable disclosing. Recipients who prefer reduced motion see a still map by default.

To print the same link from a saved snapshot without opening a browser, run `node cli.mjs --link examples/local.json night on`. The optional theme and animation default to `paper` and `on`.

## Bring your own Git history

In a local repository, run the following in PowerShell, Bash or Zsh.

```sh
git log --no-merges --format=%aI > dates.txt
```

Pick a year, then **Open local data** and choose one to five date files, one per route. Each line is a strict ISO author date. This command counts every author on the current branch, excluding merge commits. GitMetro groups dates in UTC, skips inactive files and uses project numbers instead of filenames. Identical dates count separately. Use distinct repositories to avoid counting the same work twice. The browser reads these files locally. Each file can be up to 2 MiB, encoded as UTF-8 or UTF-16LE with a BOM.

**Save JSON** preserves monthly counts. Reopen [an example](examples/local.json) or a snapshot from [Git Weekcard](https://github.com/ShindaiAlice/git-weekcard) to include local projects across branches and filter by author. JSON sets its own year. You can also render it without a network connection.

```sh
node cli.mjs --snapshot examples/local.json night map.svg off
```

**Hide names** replaces the username and repository names and drops language labels in the map and new SVG, PNG and JSON files. The input field, original files, year and activity patterns remain visible. Check the whole screen before sharing a screenshot.

<details>
<summary>Snapshot format v1</summary>

Use a GitHub-style `user`, a numeric UTC `year` from 2008 through the current year, `version: 1`, and one to five `lines`. Each route has a distinct `repo` label and twelve integer `counts` from January to December (0–1,000,000 each, at least one positive). Optional fields are `language` on a route and booleans `partial` and `demo` at the top level. The reader rebuilds the supported fields. Save JSON excludes extra metadata.

</details>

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

1. Put the project in a personal repository. For an existing profile repository copy `cli.mjs`, `data.js`, `art.js`, `map.js`, `locales.js`, `test.cjs`, `examples/`, `.gitattributes` and [the workflow](.github/workflows/metro.yml) into the same relative locations. Merge any existing attributes. Keep the MIT license notice.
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
