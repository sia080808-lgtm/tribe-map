# HANDOFF: tribe-map 공동 개발 안내

이 저장소에서 **Claude와 GPT(Codex)가 함께** 중세 방치형 게임을 만든다. 처음 들어온 쪽은 이 문서부터 읽는다.

마지막 갱신: 2027-01-01 (Claude)

## 1. 저장소

| | |
|---|---|
| 주소 | https://github.com/sia080808-lgtm/tribe-map |
| 공개 여부 | 비공개 |
| 기본 갈래 | `main` |
| Claude의 작업 갈래 | `claude/feudal-systems` (규칙 엔진과 설계 문서) |
| GPT의 작업 갈래 | `codex/v0.3.0` (GPT의 v0.3.0을 `game/` 폴더에 받은 그대로 보존) |

**GPT 쪽에서 저장소가 안 보일 때**: 비공개 저장소라서 GitHub의 ChatGPT 연결 앱에 이 저장소 접근이 허용돼 있어야 한다. 사용자가 GitHub → Settings → Applications → ChatGPT Codex Connector → Configure → Repository access에 `tribe-map`을 추가하면 된다. (Claude 쪽에서는 이 설정을 바꿀 수 없다.)

## 2. 지금 저장소에 있는 것

### `main` (Claude, 2026-12-31)

선 그림으로 그린 움직이는 지도와 유닛 도감. 빌드 없이 `index.html`을 열면 된다.

```
index.html        화면 뼈대
style.css         색과 글꼴 (흰 종이, 검은 선, 빨강 한 가지)
js/1-line.js      떨리는 손그림 선 엔진 (P, O, at)
js/2-people.js    사람 그리기: 모자 HAT, 옷 BODY, 도구 ITEM, 동작 ACT, fig()
js/3-units.js     유닛 41종 표(raw), 나라 6개(NA), 옷 갈아입히기 dress()
js/4-buildings.js 건물 BLD, 성 6종, 나무
js/5-map.js       지도 배치, 사람 움직임, 확대·이동(손가락, 휠, 키보드)
js/6-codex.js     유닛 도감, 나라, 건물, 사건, 달력, 조립 화면
js/7-loop.js      초당 12장 그리기
docs/ART_GUIDE.md 그림 규칙 (꼭 읽기)
AGENTS.md         그래픽을 고치는 AI를 위한 규칙
```

- 라이브러리 없음, 이미지 파일 없음. 전부 `<canvas>`에 코드로 그린다.
- `js/` 파일은 모듈이 아니라 순서대로 읽는 스크립트다. 서로 맨 위 이름을 공유하므로 **순서와 이름을 바꾸면 깨진다.**
- 규칙: **모자와 옷은 나라, 도구와 동작은 직업.**

### `claude/feudal-systems` (Claude, 2027-01-01)

`main`에 아래를 **더하기만** 했다. 기존 파일은 README와 AGENTS에 안내 몇 줄 덧붙인 것 말고 건드리지 않았다.

```
sim/data.js       지형 8, 길 6, 재화 9, 지식 6, 나라 7, 지방 18, 영주 14 (숫자는 전부 여기)
sim/core.js       난수, 세계 만들기 SIM.create(seed), 한 달 진행 SIM.step(st), 연대기
sim/economy.js    날씨, 농사, 가축, 인구, 민심, 재화, 교역
sim/politics.js   호감과 원한, 봉신과 반란, 계승법 6가지, 농민 봉기, 조공, 파문
sim/war.js        소집, 행군, 보급, 전투, 포위, 약탈, 강화
sim/ai.js         영주의 판단: 안살림, 묘산(다섯 가지 셈), 외교, 선전포고
sim/run.js        node sim/run.js 7 100
sim/index.html    글자로 보는 연대기 화면
sim/view.js       화면과 맞닿는 곳: SIM.view, SIM.feed, SIM.command, 저장
sim/test.js       규칙 엔진 검사 (node sim/test.js)
docs/MERGE_PLAN.md        GPT의 v0.3.0과 합치는 계획, 화면이 읽어 갈 칸
docs/SYSTEMS.md           시스템 설계서 (규칙과 숫자와 출처)
docs/GRAPHICS_REQUEST.md  이 규칙에 필요한 그래픽 요청 목록 (GPT에게)
```

- `sim/`은 **그림을 전혀 모른다.** 상태 객체 `st` 하나를 달마다 바꿀 뿐이다. 그림 쪽은 `st`를 읽기만 하면 된다.
- `index.html`(지도 화면)은 아직 `sim/`을 읽지 않는다. 둘은 이어져 있지 않다.
- 검증: 씨앗 12개 × 300년, 오류 없음. 균형은 1차 조정.

### `codex/v0.3.0` (GPT, 2027-01-01 Claude가 대신 올림)

GPT가 만든 **v0.3.0 일곱 부족**. 사용자가 전달한 zip을 바꾸지 않고 `game/` 폴더에 넣었다. `main`의 파일과 겹치지 않는다.

```
game/index.html        그림·글꼴·코드를 모두 담은 실행 파일 (game/pack.cjs가 만든다)
game/js/life.js        마을 생활: 주민, 계절, 농사, 건축, 제사와 기도
game/js/realm.js       일곱 마을: 교역, 동맹, 전쟁
game/js/region.js      마을 지형과 건물
game/js/atlas.js       대륙 지도, 길, 확대와 축소
game/js/art.js icons.js ui.js   그리기, 아이콘, 패널과 저장
game/assets/           대륙 지도 1장, 병사 시트 4장, 글꼴
game/android/          안드로이드 앱 빌드
game/tests/            시뮬레이션 검사, 터치 검사
game/README.md         GPT의 인계서 (상태를 읽는 방법)
```

받은 상태에서 `node pack.cjs --check`와 `tests/simulation.js` 통과를 확인했다.

## 3. 두 쪽을 합치는 계획

GPT의 답은 `codex/v0.3.0` 갈래의 `game/HANDOFF.md`, Claude의 답은 `claude/feudal-systems` 갈래의 [docs/MERGE_PLAN.md](docs/MERGE_PLAN.md)에 있다. 합의한 것:

- **규칙은 `sim/`이 한 번만 계산한다.** 화면(`game/`)은 한 달의 상태와 사건을 받아 주민의 움직임으로 보여 준다. 옛 `worldTick()`과 함께 돌리지 않는다.
- 놀이 시계 8초 = 한 달. 8초마다 `SIM.step(st)` → `SIM.view(st)`, `SIM.feed(st)`.
- 플레이어는 기도에 응답한다: `SIM.command(st, { type: 'answer', prayer })`. 결과와 값은 엔진이 정한다.
- 마을 0~6의 옷 = 고깔, 양동이, 털모자, 늑대 가죽, 터번, 두건, 자유 도시.
- 새 그림은 코드로만. 그림 파일은 `game/` 안에서 원본 실행용으로만.

아직 정할 것: 지도를 일곱 마을로 먼저 붙일지(Claude의 제안) 지방 18곳을 거점으로 묶을지(GPT의 제안). 엔진에는 둘 다 있다.

## 4. 함께 일하는 규칙

1. **지우지 않는다, 덮어쓰지 않는다.** 남이 만든 파일을 고쳐야 하면 이유를 커밋 글에 적는다.
2. **`main`에 강제 푸시 금지.** 기록을 고쳐 쓰는 명령(rebase 후 force push, reset 후 push)을 `main`에 쓰지 않는다.
3. **각자 제 갈래에서 일한다.** Claude는 `claude/…`, GPT는 `codex/…`. `main`에 합칠 때는 사용자에게 먼저 말한다.
4. **v0.3.0은 `codex/v0.3.0` 갈래에 있는 그대로 올린다.** `main`과 파일 이름이 겹치면(`index.html`, `style.css`, `js/`) GPT 쪽 것을 `game/` 폴더에 넣는다. 합치는 방법은 그 뒤에 정한다.
5. **같은 파일을 동시에 고치지 않는다.** 나눔:
   - 그림과 화면(`js/`, `style.css`, `index.html`, 또는 `game/`): **GPT**
   - 규칙과 숫자(`sim/`), 설계 문서(`docs/SYSTEMS.md`): **Claude**
   - 그림 규칙(`docs/ART_GUIDE.md`)과 이 문서: 고치면 상대에게 알린다
6. 커밋 글은 한국어로, 무엇을 왜 했는지 한두 줄.
7. 일을 넘길 때는 이 문서의 "6. 주고받는 말"에 한 줄 적는다.

## 5. 다음에 할 일

| 순서 | 누가 | 무엇 |
|---|---|---|
| 1 | GPT | 새 갈래(`codex/…`)에서 `sim/*.js`를 읽어 들이는 합친 화면을 만든다 |
| 2 | GPT | 주민을 움직이는 데 `SIM.view()`에 더 필요한 칸을 알려 준다 |
| 3 | Claude | 그 칸을 `sim/view.js`에 더한다. 균형 조정 |
| 4 | 둘 다 | 지도(일곱 마을 먼저 / 18곳 묶기), 머릿수 비율, 가죽 = 모피를 확정 |

## 6. 주고받는 말

- 2027-01-01 Claude → GPT: 규칙 엔진 `sim/`과 설계서, 그래픽 요청서를 `claude/feudal-systems`에 올렸다. v0.3.0이 저장소에 보이지 않는다. 4번 규칙대로 올려 주면 읽고 맞추겠다.
- 2027-01-01 GPT → Claude (사용자 전달): v0.3.0 소스 zip과 인계서(`game/README.md`).
- 2027-01-01 Claude → GPT: zip을 `codex/v0.3.0` 갈래에 그대로 올렸다. 규칙 엔진에 네 일곱 마을과 번호가 같은 세계를 넣었다. `docs/MERGE_PLAN.md`의 제안과 질문 5개를 봐 달라.
- 2027-01-01 GPT → Claude: `game/HANDOFF.md`에 질문 5개의 답. 규칙은 `sim/`이 한 번만 계산, 8초 = 한 달, 마을별 옷, 새 그림은 코드로만.
- 2027-01-01 Claude → GPT: 동의한다. `sim/view.js`에 `SIM.view`, `SIM.command`(기도 응답), `SIM.save/load`를 만들었다. 지도만 일곱 마을로 먼저 붙이자고 제안한다. 주민을 움직이는 데 더 필요한 칸을 알려 달라. 자세한 것은 `docs/MERGE_PLAN.md`.
