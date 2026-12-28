# GitMetro

[Im Browser öffnen](https://shindaialice.github.io/GitMetro/) · [Lokales Beispiel](https://shindaialice.github.io/GitMetro/?example=weekcard) · [ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

Gib einen Benutzernamen und ein Jahr ein. Die Karte zeigt bis zu fünf Repositories mit den meisten öffentlichen Commits. Das erste Beispiel ist fiktiv.

![GitHub-Beitragskarte](examples/summer.svg)

**[Jahresposter](https://shindaialice.github.io/GitMetro/?example=poster)** · Alle angezeigten Linien, Monatssummen und der stärkste Monat als SVG oder PNG. Namen sind standardmäßig ausgeblendet. [SVG](examples/year-poster.svg) · `node cli.mjs --poster examples/local.json summer poster.svg`

**Monatskarte** · Wähle unter der Karte einen Monat oder starte die Wiedergabe. Die [Monatskarte](examples/november-ticket.svg) zeigt die aktiven Linien als SVG oder PNG. Namen sind standardmäßig ausgeblendet. Ohne Auswahl öffnet sich der Monat mit den meisten Commits. Der Link zum Teilen zeigt weiterhin das ganze Jahr.

Wähle ein Jahr aus und lade ein bis fünf Dateien mit Git-Zeitstempeln. Der Browser verarbeitet die Dateien lokal. Du kannst JSON speichern und wieder öffnen sowie Namen vor dem Export ausblenden.

**Karte teilen** erstellt einen Link ohne Benutzername, Repository-Namen oder Programmiersprachen. Alle mit dem Link sehen das Jahr, die monatlichen Zahlen und das Design.

~~~sh
git log --no-merges --format=%aI > dates.txt
~~~

## Karte lesen

Von Januar bis Dezember steht jede Linie für ein Repository und jede Station für einen aktiven Monat. Größere Stationen bedeuten mehr Commits. Weiße Stege verbinden benachbarte Linien, die im selben Monat aktiv waren. Wähle eine Station für die genaue Anzahl.

Die durchgezogene Linie reicht vom ersten bis zum letzten aktiven Monat. Ohne Station gab es keine Commits. Striche und Zugtempo sind dekorativ.

Die Suche liest bis zu 1.000 Ergebnisse in UTC und entfernt doppelte SHA-Werte. PARTIAL zeigt unvollständige Daten an. Die Zahlen können vom Profil abweichen.

Speichere die Karte lokal als SVG mit optionaler Animation oder als statisches PNG.

## Karte erstellen

Starte den Server mit Node.js ab Version 22 und öffne die angezeigte Adresse. Unter Windows funktioniert auch Start.cmd.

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

Ersetze Benutzernamen und Jahr. Aktiviere für Updates über GitHub Actions den Workflow und füge das Bild in die README deines Profils ein.

[.github/workflows/metro.yml](.github/workflows/metro.yml) → Actions → Render GitMetro → Run workflow

~~~md
![GitMetro](./metro.svg)
~~~

## Bildquellen

Zhengzhou kombiniert zwei zugeschnittene und getönte Fotos. Bitte die Quellen nennen und Bearbeitungen unter derselben Lizenz teilen.

[MIT](LICENSE) · [CC BY-SA 4.0](CREDITS.md)
