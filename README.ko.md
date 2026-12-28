# GitMetro

[웹에서 사용하기](https://shindaialice.github.io/GitMetro/) · [로컬 예제](https://shindaialice.github.io/GitMetro/?example=weekcard) · [ZIP](https://github.com/ShindaiAlice/GitMetro/releases/latest/download/GitMetro-offline.zip)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md)

사용자 이름과 연도를 입력하면 공개 커밋이 많은 저장소를 최대 5개까지 표시합니다. 첫 화면은 가상 예시입니다.

![GitHub 기여 지도](examples/summer.svg)

**[연간 포스터](https://shindaialice.github.io/GitMetro/?example=poster)** · 표시된 노선과 월별 합계, 커밋이 가장 많은 달을 세로형 SVG 또는 PNG로 저장합니다. 이름은 기본적으로 숨겨집니다. [SVG](examples/year-poster.svg) · `node cli.mjs --poster examples/local.json summer poster.svg`

**월간 승차권** · 지도 아래에서 월을 선택하거나 한 해를 재생하세요. [월간 승차권](examples/november-ticket.svg)으로 해당 월의 활성 노선을 SVG 또는 PNG로 저장할 수 있습니다. 이름은 기본적으로 숨겨집니다. 선택한 월이 없으면 커밋이 가장 많은 달이 열립니다. 공유 링크에는 연간 지도가 담깁니다.

연도를 선택하고 Git 날짜 파일을 1~5개 불러오세요. 파일은 브라우저 안에서 처리됩니다. JSON을 저장하거나 다시 열 수 있고, 이름을 숨긴 지도를 내보낼 수도 있습니다.

**지도 공유**로 사용자 이름, 저장소 이름과 언어를 제외한 링크를 만듭니다. 링크를 가진 사람은 누구나 연도, 월별 커밋 수와 테마를 볼 수 있습니다.

~~~sh
git log --no-merges --format=%aI > dates.txt
~~~

## 지도 읽는 법

왼쪽부터 1월에서 12월까지입니다. 노선은 저장소, 역은 활동한 달을 뜻합니다. 역이 클수록 커밋이 많습니다. 같은 달에 활동한 이웃 노선은 흰 선으로 이어집니다. 역을 선택해 횟수를 확인하세요.

실선은 첫 활동 달부터 마지막 활동 달까지 이어집니다. 역이 없는 달에는 커밋이 없습니다. 점선과 열차 속도는 장식입니다.

검색 결과는 최대 1,000건입니다. SHA 중복을 제거하고 UTC 기준으로 집계합니다. PARTIAL은 일부 결과만 포함했다는 뜻입니다. 프로필과 다를 수 있습니다.

기기에 애니메이션 SVG 또는 정적 PNG를 저장할 수 있습니다.

## 지도 만들기

Node.js 22 이상에서 실행하고 출력된 주소를 여세요. Windows에서는 Start.cmd로도 실행할 수 있습니다.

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

사용자 이름과 연도를 바꾸세요. GitHub Actions로 업데이트하려면 워크플로를 활성화하고 프로필 README에 이미지를 추가하세요.

[.github/workflows/metro.yml](.github/workflows/metro.yml) → Actions → Render GitMetro → Run workflow

~~~md
![GitMetro](./metro.svg)
~~~

## 사진 출처

정저우 테마는 사진 두 장을 자르고 색을 조정해 합성했습니다. 출처를 유지하고 수정본에도 같은 라이선스를 적용하세요.

[MIT](LICENSE) · [CC BY-SA 4.0](CREDITS.md)
