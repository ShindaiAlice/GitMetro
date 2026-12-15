# GitMetro

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

Informe um usuário e o ano para ver até cinco repositórios com mais commits públicos. O exemplo inicial é fictício.

![Mapa de contribuições do GitHub](examples/summer.svg)

## Como ler o mapa

De janeiro a dezembro, cada linha representa um repositório e cada estação um mês ativo. Estações maiores indicam mais commits. Conexões brancas unem linhas vizinhas ativas no mesmo mês. Selecione a estação para ver o total.

O traço contínuo vai do primeiro ao último mês ativo. Meses sem estação não têm commits. O pontilhado e a velocidade dos trens são decorativos.

A busca lê até 1.000 resultados em UTC e remove duplicatas por SHA. PARTIAL indica dados incompletos. Os números podem diferir do perfil.

Exporte localmente um SVG com animação opcional ou um PNG estático.

## Criar mapa

Use o Node.js 22 ou superior e abra o endereço exibido. No Windows, você também pode executar Start.cmd.

~~~sh
node serve.mjs
~~~

## CLI · Node.js 22+

~~~sh
node cli.mjs USER 2025 summer metro.svg on
node --test test.cjs
~~~

`summer` · `paper` · `night` · `sakura` · `mono`

## GitHub Actions

Substitua o usuário e o ano. Para atualizar o mapa com o GitHub Actions, ative o fluxo de trabalho e adicione a imagem ao README do perfil.

[.github/workflows/metro.yml](.github/workflows/metro.yml) → Actions → Render GitMetro → Run workflow

~~~md
![GitMetro](./metro.svg)
~~~

## Créditos

Zhengzhou combina duas fotos recortadas e tonalizadas. Mantenha os créditos e compartilhe as adaptações sob a mesma licença.

[MIT](LICENSE) · [CC BY-SA 4.0](CREDITS.md)
