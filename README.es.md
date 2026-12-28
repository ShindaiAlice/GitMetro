# GitMetro

[Probar en el navegador](https://shindaialice.github.io/GitMetro/) · [Ejemplo local](https://shindaialice.github.io/GitMetro/?example=weekcard) · [ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

Introduce un usuario y un año para ver hasta cinco repositorios con más commits públicos. El ejemplo inicial es ficticio.

![Mapa de contribuciones de GitHub](examples/summer.svg)

**[Póster anual](https://shindaialice.github.io/GitMetro/?example=poster)** · Guarda las líneas visibles, los totales mensuales y el mes con más actividad en SVG o PNG. Los nombres se ocultan por defecto. [SVG](examples/year-poster.svg) · `node cli.mjs --poster examples/local.json summer poster.svg`

**Pase mensual** · Selecciona un mes bajo el mapa o reproduce el año. El [pase mensual](examples/november-ticket.svg) permite guardar las líneas activas del mes en SVG o PNG. Los nombres se ocultan de forma predeterminada. Sin selección, se muestra el mes con más commits. El enlace para compartir conserva el mapa anual.

Elige el año e importa de uno a cinco archivos de fechas de Git. Se procesan en el navegador. Puedes guardar y volver a abrir el JSON, u ocultar los nombres antes de exportar el mapa.

**Compartir mapa** crea un enlace sin usuario, nombres de repositorios ni lenguajes. Quien lo tenga podrá ver el año, las cifras mensuales y el tema.

~~~sh
git log --no-merges --format=%aI > dates.txt
~~~

## Cómo leer el mapa

De enero a diciembre, cada línea representa un repositorio y cada estación un mes activo. Cuanto mayor sea la estación, más commits habrá. Los enlaces blancos unen líneas vecinas activas el mismo mes. Selecciona una estación para ver el total.

El tramo continuo va del primer al último mes activo. Sin estación no hay commits. Las líneas discontinuas y la velocidad son decorativas.

La búsqueda lee hasta 1.000 resultados en UTC y elimina duplicados por SHA. PARTIAL indica datos incompletos. Las cifras pueden diferir de las del perfil.

Exporta localmente un SVG con animación opcional o un PNG estático.

## Crear mapa

Usa Node.js 22 o posterior y abre la URL que aparece en la terminal. En Windows también puedes ejecutar Start.cmd.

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

Sustituye el usuario y el año. Para actualizar el mapa con GitHub Actions, activa el flujo de trabajo y añade la imagen al README de tu perfil.

[.github/workflows/metro.yml](.github/workflows/metro.yml) → Actions → Render GitMetro → Run workflow

~~~md
![GitMetro](./metro.svg)
~~~

## Créditos

Zhengzhou combina dos fotos recortadas y teñidas. Conserva los créditos y comparte las adaptaciones con la misma licencia.

[MIT](LICENSE) · [CC BY-SA 4.0](CREDITS.md)
