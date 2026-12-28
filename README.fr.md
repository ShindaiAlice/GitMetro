# GitMetro

[Essayer en ligne](https://shindaialice.github.io/GitMetro/) · [Exemple local](https://shindaialice.github.io/GitMetro/?example=weekcard) · [ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

Indiquez un identifiant et une année pour afficher les cinq dépôts ayant le plus de commits publics. L’exemple initial est fictif.

![Carte des contributions GitHub](examples/summer.svg)

**[Affiche annuelle](https://shindaialice.github.io/GitMetro/?example=poster)** · Exportez les lignes visibles, les totaux mensuels et le mois le plus actif en SVG ou PNG. Les noms sont masqués par défaut. [SVG](examples/year-poster.svg) · `node cli.mjs --poster examples/local.json summer poster.svg`

**Pass mensuel** · Sélectionnez un mois sous la carte ou lancez la lecture de l’année. Le [pass mensuel](examples/november-ticket.svg) exporte les lignes actives en SVG ou PNG. Les noms sont masqués par défaut. Sans sélection, le mois le plus actif est affiché. Le lien de partage conserve l’année entière.

Choisissez une année et importez un à cinq fichiers de dates Git. Le navigateur traite les fichiers localement. Enregistrez et rouvrez le JSON ou masquez les noms avant l’exportation.

**Partager la carte** crée un lien sans nom de compte, nom de dépôt ni langage. Toute personne disposant du lien peut voir l’année, les totaux mensuels et le thème.

~~~sh
git log --no-merges --format=%aI > dates.txt
~~~

## Lire la carte

De janvier à décembre, chaque ligne représente un dépôt et chaque station un mois actif. Plus la station est grande, plus les commits sont nombreux. Les traits blancs relient les lignes voisines actives le même mois. Sélectionnez une station pour afficher le total.

Le trait continu va du premier au dernier mois actif. Un mois sans station ne compte aucun commit. Les pointillés et la vitesse des trains sont décoratifs.

La recherche lit jusqu’à 1 000 résultats en UTC et élimine les doublons par SHA. PARTIAL signale des résultats incomplets. Les chiffres peuvent différer de ceux du profil.

Exportez en local un SVG avec animation facultative ou un PNG fixe.

## Créer la carte

Utilisez Node.js 22 ou plus récent et ouvrez l’adresse affichée. Sous Windows, vous pouvez aussi lancer Start.cmd.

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

Remplacez l’identifiant et l’année. Pour actualiser la carte avec GitHub Actions, activez le workflow puis ajoutez l’image au README du profil.

[.github/workflows/metro.yml](.github/workflows/metro.yml) → Actions → Render GitMetro → Run workflow

~~~md
![GitMetro](./metro.svg)
~~~

## Crédits

Zhengzhou associe deux photos recadrées et teintées. Conservez les crédits et partagez les adaptations sous la même licence.

[MIT](LICENSE) · [CC BY-SA 4.0](CREDITS.md)
