# Tribe Map v0.3.0 · 일곱 부족 인계서

배포 APK의 실행 화면을 재현하는 독립 버전이다. 웹 실행 파일과 게임 로직은 배포판을 유지하고, 소스에서 다시 빌드할 수 있도록 그림·글꼴·스크립트 경로를 이 폴더 안으로 모았다. 다른 시뮬레이터와의 통합은 아직 진행하지 않았다.

## 실행과 빌드

압축을 풀고 브라우저에서 `game/index.html`을 연다. 가로 화면에서 마을을 탭하거나 두 손가락으로 확대한다. 축소하면 대륙으로 돌아온다. 저장 데이터를 일관되게 유지하려면 같은 브라우저에서 아래 서버를 사용해 [게임 열기](http://127.0.0.1:8080/)로 접속한다.

```sh
cd game
python3 -m http.server 8080 --bind 127.0.0.1
```

| 경로 | 역할 |
| --- | --- |
| `index.html` | 그림과 글꼴, 코드까지 내장한 오프라인 실행 파일 |
| `page.tpl`, `crest.txt`, `pack.cjs` | 화면 뼈대, 문양, 단일 HTML 조립기 |
| `js/life.js`, `js/realm.js` | 마을 생활과 계절, 일곱 마을의 교역·외교·전쟁 |
| `js/region.js`, `js/atlas.js` | 지형·중심 건물, 대륙 지도·경로·확대와 축소 |
| `js/art.js`, `js/icons.js`, `js/ui.js` | 주민·마을·전투 그리기, 아이콘, 패널·시간 제어·저장 |
| `assets/` | 대륙 지도, 흑백 병사 보행·찌르기 시트 4장, 글꼴과 이용 조건 |
| `android/`, `tests/` | Android WebView 앱과 빌드 스크립트, 시뮬레이션·터치 테스트 |

소스를 고친 뒤 `game/`에서 `node pack.cjs`로 실행 파일을 다시 만든다. 다음 검사는 소스를 변경하지 않는다.

```sh
node pack.cjs --check
cat js/life.js js/realm.js tests/simulation.js | node
# Playwright와 Chromium을 설치한 환경에서 실행
node tests/mobile.cjs
```

검증 환경은 Node.js 24와 Chromium이다. 브라우저 경로는 `CHROMIUM_PATH`로 지정할 수 있다. 시뮬레이션은 12년씩 16회 실행하고 관찰 마을을 바꿔도 같은 세계의 사건이 유지되는지 확인한다. 터치 테스트는 일곱 마을 진입, 확대와 축소, 기도 응답, 전투 중 저장과 복원, 초기화, 이전 저장 불러오기를 확인한다.

Android는 JDK, Python 3, Node.js, unzip, Android SDK Platform 35와 Build Tools 35.0.0이 필요하다. `ANDROID_SDK_ROOT`를 지정하고 `bash android/build.sh`를 실행하면 `android/out/TribeMap-0.3.0-unsigned.apk`가 생성된다. 패키지는 `game.tribemap.seven`, 버전 코드는 3이다. 설치에는 별도 서명이 필요하다. 키와 비밀번호는 배포 소스에 포함하지 않는다.

## 일곱 부족의 구분

`js/realm.js`의 `villages[i]`, `places[i]`, `items[i]`가 아래 순서로 대응한다. 대륙에서는 마을 위치와 이름, 마을 안에서는 지형·건물·생산물이 단서다.

| i | 마을 | 지형 | 특산물 | 그림에서 보이는 단서 |
| --- | --- | --- | --- | --- |
| 0 | 여울목 | 강변 평야 | 밀 | 밭과 성채 |
| 1 | 쇠울 | 북서 광산 | 철 | 산지와 갱도 |
| 2 | 바람벌 | 북쪽 초원 | 말 | 천막과 말 |
| 3 | 솔고개 | 침엽수림 | 목재 | 빽빽한 숲과 통나무 |
| 4 | 소금포 | 해안 염전 | 소금 | 등대와 돛단배, 소금 더미 |
| 5 | 물안개 | 남쪽 습지 | 약초 | 물가와 갈대 |
| 6 | 돌재 | 서쪽 채석장 | 석재 | 채석장과 돌 블록 |

**부족별 모자·옷·지정색은 없다.** 주민은 종이색 `#fcf8f0`과 먹색 `#27231e`을 공유한다. `villager(p)`는 보통 삼각모를 그리고 사냥꾼은 먹색 모자와 활로 구별한다. 아이는 더 작다. 마을 다리 전투의 흰 병사와 검은 병사는 각각 수비와 침입을 뜻한다. 대륙의 원정대는 흰 병사를 쓴다. 소속 판정에는 색 대신 마을 ID를 사용한다.

## 상태를 읽는 방법

`world.v[i]` 또는 `V(i)`가 마을이다. 아래에서 `v`는 마을, `p`는 주민, `r`은 길이다. `chosen`은 보고 있는 마을 번호, `view`는 대륙 1 또는 마을 0이다. `worldTick()`은 시뮬레이션 시간 0.1초마다 일곱 마을을 모두 갱신한다. 전역 `s`는 갱신 중 마을마다 바뀌고 마지막에 `V(chosen)`으로 돌아온다. 외부에서 상태를 읽을 때는 마을 ID를 명시한다.

| 영역 | 상태와 의미 |
| --- | --- |
| 주민 | `v.people.length`가 인구다. 주민 식별자는 `(v.i, p.id)` 쌍이다. `p.name, job, phase, x, y, path, until, child`에 이름·직업·동작·위치·이동 경로와 시각이 담긴다. `p.child > v.t`이면 아이다. |
| 파견 | `p.mission`은 수레 `cart` 또는 군대 `army`, `p.route`는 길 번호다. `p.station`인 파견 주민은 마을 화면에 보이지 않아도 인구에 포함된다. |
| 계절과 농사 | `v.t` 기준 한 계절은 24초, 1년은 96초다. `v.crops, harvest, food, weather, factor, hunger`가 농작물·수확·식량·날씨·작황·굶주림을 나타낸다. |
| 건설과 내정 | `v.b`는 완공 시설, `v.build`는 공사, `v.goal`은 건설 목표다. `v.gold, wood, stone, hides`는 보유 자원, `v.order, feud`는 질서와 다툼, `v.lore, history, records, years, log`는 지식·기술 발견과 기록이다. |
| 무역과 동맹 | `world.roads`의 길 12개에 `r.a, b, trust, ally, peace`가 있다. 교역 중인 `r.trip`은 `{a,b,g,n,fee,at,end,worker}`다. 출발지·목적지·품목·수량·대금·출발과 도착 시각·상인 ID를 뜻한다. 방향은 `trip.a → trip.b`로 읽는다. |
| 전쟁 | `r.war`에 `{a,b,size,siege,at,arrive,end,support,extra,reason,n}`이 있다. `a`는 공격자, `b`는 수비자다. 도착하면 수비 마을에 `v.raid = {at,size,extra,from}`이 생긴다. `defense()`는 방어력을 계산하고 `finish(r)`가 결과를 처리한다. |
| 신앙 | `v.faith`는 신앙, `v.ritual`은 제사 종료 시각, `v.pray`는 대기 중인 기도 `{ask,voice,at}`다. `answer(k)`가 신앙 1을 쓰며 `rain` 단비, `peace` 화해, `food` 양식, `shield` 가호로 응답한다. 지속 효과는 `v.bless, v.until`로 읽는다. |
| 사건과 저장 | `world.news`는 최근 사건, `world.trades, fights, pacts`는 누적 횟수다. 저장 키는 `tribemap.realms03`, 내용은 `{world,chosen,view,atlasMode}`다. 이전 `tribemap.hearth01` 저장은 여울목으로 가져온다. |

`p.job`은 0부터 차례로 농사, 벌목, 채석, 사냥, 건축, 장사, 기록, 제사, 경비, 휴식, 다툼, 놀이, 장작 패기, 원정, 특산물 생산이다. 배정 중에는 -1일 수 있다. `phase`는 0 이동, 1 작업, 2 복귀다.

품목 재고는 `stock(v,g)`로 읽는다. 품목 번호 0~7은 밀, 철, 말, 목재, 소금, 약초, 석재, 가죽이다. 밀은 `food`, 목재는 `wood`, 석재는 `stone`, 가죽은 `hides`를 쓰고 나머지만 `stores[g]`에 들어간다.

## 통합 검토 제안

먼저 양쪽의 마을 ID와 시간 단위, 파견 주민 처리, 전쟁 시작·도착·종료 시점, 신앙 응답 방식을 대조한다. 하나의 엔진에서만 시간을 진행하고 그림 쪽은 같은 시점의 상태를 읽도록 한다. 두 엔진을 동시에 갱신하면 수확과 전투가 중복 처리될 수 있다. 이 버전은 독립 실행과 비교 검증을 위해 보존한다.
