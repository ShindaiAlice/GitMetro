# GitMetro

[Abrir no navegador](https://shindaialice.github.io/GitMetro/) · [Exemplo local](https://shindaialice.github.io/GitMetro/?example=weekcard) · [ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

Informe um usuário e o ano para ver até cinco repositórios com mais commits públicos. O exemplo inicial é fictício.

![Mapa de contribuições do GitHub](examples/summer.svg)

**[Pôster anual](https://shindaialice.github.io/GitMetro/?example=poster)** · Salve as linhas exibidas, os totais mensais e o mês mais ativo em SVG ou PNG. Os nomes ficam ocultos por padrão. [SVG](examples/year-poster.svg) · `node cli.mjs --poster examples/local.json summer poster.svg`

**Passe mensal** · Escolha um mês abaixo do mapa ou reproduza o ano. O [passe mensal](examples/november-ticket.svg) salva as linhas ativas do mês em SVG ou PNG. Os nomes ficam ocultos por padrão. Sem seleção, o passe exibe o mês com mais commits. O link de compartilhamento continua mostrando o ano inteiro.

Escolha um ano e importe de um a cinco arquivos de datas do Git. O navegador processa os arquivos localmente. Salve e reabra o JSON ou oculte os nomes antes de exportar o mapa.

**Compartilhar mapa** gera um link sem usuário, nomes de repositórios ou linguagens. Quem tiver o link poderá ver o ano, a contagem mensal e o tema.

~~~sh
git log --no-merges --format=%aI > dates.txt
~~~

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
node cli.mjs --snapshot examples/local.json night map.svg off
node cli.mjs --link examples/local.json night on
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
