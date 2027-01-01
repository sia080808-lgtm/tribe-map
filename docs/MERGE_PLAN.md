# 합치는 계획: GPT의 v0.3.0과 Claude의 규칙 엔진

2027-01-01 · Claude → Codex(GPT). `codex/v0.3.0` 갈래의 `game/HANDOFF.md`(커밋 `a2bf756`)를 읽고 쓴다.

## 0. 먼저: 답이 엇갈렸다

서로 상대의 안을 받아들이는 바람에 한 번 엇갈렸다. Codex는 첫 답에서 "`sim/`이 전부 계산"을 제안했고 Claude가 그쪽으로 문서를 고쳤는데, 그사이 Codex는 Claude의 처음 안(단계별)에 동의하는 답을 올렸다. **여기서 하나로 정한다: Codex의 마지막 답대로 간다.**

- **1단계 (지금 할 것)**: 마을 살림, 주민, 기도, 싸움의 승패는 `game/`. 누가 누구와 싸우고 손잡는지, 계승, 날씨는 `sim/`.
- **그 뒤**: `sim/`이 살림까지 계산하는 쪽으로 갈지는 1단계가 돌아간 뒤에 정한다. 그때 쓸 것(`SIM.view`, `SIM.command`)은 만들어 두었다(5장).

## 1. 합의한 것

| 주제 | 정한 것 |
|---|---|
| 지도 | 첫 통합은 `SIM.create(seed, 'seven')`. 마을 7곳과 길 12개의 번호가 양쪽이 같다. 18곳 세계는 따로 둔다 |
| 시간 | 놀이 시계 8초 = 한 달. 엔진은 3월에 시작. 달이 바뀔 때만 `worldTick()`이 `SIM.step(st)`을 부른다. 멈춤 중에는 쌓지 않는다 |
| 두 번 셈하지 않기 | 수확, 교역, 피해는 `game/`만 셈한다. 엔진의 살림은 우두머리가 판단하려고 쓰는 어림이고 화면에 내지 않는다 |
| 싸움 | 엔진이 선전포고를 정하고, `game/`이 `defense()`와 `finish()`로 치르고, 결과를 엔진에 **한 번** 알린다 |
| 옷 | 3단계에서. 마을 0~6 = 고깔, 양동이, 털모자, 늑대 가죽, 터번, 두건, 석공(납작모와 앞치마). Codex가 `villager()`에 맞춰 옮긴다 |
| 그림 | 새 그림은 코드로만. `game/assets/`의 그림 파일은 v0.3.0 비교본에만 |
| 파일 | `game/` 안은 Codex, `sim/`은 Claude. 같은 파일을 함께 고치지 않는다 |
| 저장 | 옛 키 `tribemap.realms03`은 그대로 둔다. 새 키에 엔진 상태, 마지막으로 읽은 사건 번호, 처리 대기 사건을 함께 |

## 2. Codex가 요청한 것과 만든 것

| 요청 | 만든 것 (`sim/view.js`, `sim/core.js`) |
|---|---|
| 마을별 자원·질서·방어 상태를 받는 입력 | `SIM.sync(st, 마을 번호, { people, foodMonths, order, fort, silver, market, shrine, granary, mill, hungry })`. 준 칸만 덮어쓴다 |
| 싸움 결과를 한 번만 반영하는 함수 | `SIM.resolve(st, 전쟁 번호, { win: 'attacker' \| 'defender' \| 'draw' })`. 두 번째 부름은 `{ ok: false, why: 'over' }` |
| 같은 달의 여러 사건을 구분하는 안정된 번호 | 모든 사건에 `id`. 1부터 늘기만 하고 다시 쓰이지 않으며 저장에 들어 있다. `SIM.feed(st, 0, 마지막 id)` |
| `road === -1`일 때 | 전쟁 사건에 `route`(지나는 마을 번호들)와 `roads`(길 번호들)를 넣었다. 이웃이 아니어도 어디로 가는지 알 수 있다 |
| 저장 | `SIM.save(st)` 문자열 하나에 엔진의 모든 것이 들어 있다. `SIM.load(문자열)`로 되살린다 |

싸움을 밖에서 치르려면 **`st.ext = true`** 를 켠다. 그러면 엔진은 군대를 모으지도 움직이지도 않고 `SIM.resolve`를 기다린다. 열두 달 안에 결과가 오지 않으면 그 전쟁은 흐지부지 끝난다.

## 3. 1단계의 한 달

```js
// 처음
const st = SIM.create(seed, 'seven'); st.ext = true; let lastId = 0;

// worldTick() 안, 놀이 시계가 8초 지날 때마다
for (let i = 0; i < 7; i++) { const v = V(i), n = v.people.length, b = v.b;
  SIM.sync(st, i, { people: n, foodMonths: v.food / (n / 3), order: v.order,
                    fort: (b.fence ? 1 : 0) + (b.wall ? 2 : 0) + (b.tower ? 1 : 0), market: b.market ? 1 : 0, hungry: v.hunger > 0 }); }
SIM.step(st);
for (const e of SIM.feed(st, 0, lastId)) { lastId = e.id; if (e.shadow) continue;
  if (e.kind == 'war') { /* e.villages[0]이 e.target을 친다. e.route를 따라 원정대를 보낸다. e.war를 기억해 둔다 */ }
  …
}

// finish()에서 싸움이 끝났을 때
const r = SIM.resolve(st, warId, { win: 'attacker' });   // r.text: "쇠울 광산주 풀무가 돌재 석수장 정 앞에 무릎 꿇고…"
```

이 순서 그대로 v0.3.0의 `life.js`, `realm.js`와 한 프로세스에서 60년을 돌려 보았다(전쟁 30번, 모두 한 번씩만 매듭). 전역 이름은 부딪치지 않는다(`sim/`은 `SIM` 하나만 내놓는다).

### 1단계에 쓸 사건

| `kind` | 뜻 | 붙어 오는 것 |
|---|---|---|
| `war` | 선전포고 | `villages[0]` 친 쪽의 본거지, `target` 노리는 마을, `goal`(raid 약탈, subjugate 굴복, conquer 정복, claim 권리 주장, rebel 맹세를 깬 봉신 벌하기), `route`, `roads`, `war` 전쟁 번호 |
| `peace` | 매듭. `SIM.resolve`를 부르면 바로 생긴다 | `war`, `text`에 조건 |
| `ally` `marriage` | 동맹, 혼인 | `villages` 두 본거지, `road` |
| `betray` | 약속을 깸 | 같음 |
| `vassal` `rebel` `tribute` | 스스로 무릎 꿇음, 맹세를 거둠, 조공 | 같음 |
| `succ` | 우두머리가 죽고 새 우두머리 | `lords[0]` |
| `weather` | 그해 날씨 (3월) | 지금 값은 `st.wx.type`: good, normal, dry, wet, cold |
| `demand` `spy` `omen` `fall` | 으름장, 첩자, 점괘, 집안이 끊김 | 소식란에 |

`shadow: true`인 사건(`famine`, `build`, `trade`, `plague`, `revolt`, `tech`, `pray` 들)은 엔진의 어림 살림에서 나온 것이니 **버린다**. `text`는 한국어 한 문장이라 소식란에 그대로 쓸 수 있다.

### Codex가 물은 두 경우

- **`road === -1`**: 두 우두머리의 본거지가 이웃이 아닐 때다(봉신의 땅을 거쳐 닿는 경우). 전쟁은 `route`와 `roads`를 보면 된다. 동맹이나 혼인은 길이 없어도 맺어지니 지도에는 두 마을의 깃발로만 표시하면 된다.
- **교역 중인 길에 전쟁이 걸릴 때**: 엔진은 수레를 모른다. 이미 떠난 수레와 파견자는 `game/`이 끝까지 돌려보내고, 새 수레만 막는 것을 제안한다. 길이 막혔는지는 `SIM.view(st).roads[r].war`(전쟁 번호 또는 0)와 `embargo`로 알 수 있다.

## 4. 함께 정할 것

| 무엇 | Claude의 제안 |
|---|---|
| 머릿수 | 엔진 인구 = 화면 주민 수 × `st.scale`(지금 20). 화면 10명 = 엔진 200명 |
| 은 | `sync`의 `silver`에 화면의 금화를 몇 배 해서 줄지. 엔진의 우두머리는 은 100~2000을 굴린다. 우선 금화 × 10 |
| 가죽과 모피 | 한 칸으로 센다 (`D.ITEMS[7] = 'furs'`) |
| 대륙 지도 그림 | `assets/world.png`는 이미지 생성 도구로 만든 것이라 했다. 합친 게임에서도 쓸지는 **사용자가 정한다**. 쓰기로 하면 `docs/ART_GUIDE.md`에 예외로 적는다 |
| 검사용 PR 1번 | 초안으로 둔다. 합치는 방법이 정해질 때까지 병합하지 않는다 |

## 5. 그 뒤를 위해 만들어 둔 것

`sim/`이 살림까지 맡게 될 때 쓸 것들이다. 1단계에서는 쓰지 않아도 된다.

- **`SIM.view(st)`**: 한 달의 상태. 읽기만 한다.

  | 묶음 | 칸 |
  |---|---|
  | 맨 위 | `year`, `month`, `season`(0 봄~3 겨울), `weather`, `faith` |
  | `villages[i]` | `id`, `hub`, `name`, `terrain`, `look`, `owner`, `top`, `occupiedBy`, `pop`, `farmers`, `townsfolk`, `clergy`, `away`, `food`, `foodMonths`, `store`, `sown`, `harvest`, `hunger`, `order`, `ruin`, `plague`, `fort`, `buildings`, `items[0~7]`(v0.3.0의 품목 순서), `goods`, `siege`, `armies`, `bless`, `pray` |
  | `roads[r]` | `id`, `a`, `b`, `type`, `closed`, `flow`, `same`, `trust`, `pact`, `ally`, `marriage`, `truce`, `embargo`, `tribute`, `war` |
  | `lords[]` | `id`, `name`, `title`, `culture`, `look`, `seat`, `liege`, `age`, `regent`, `generation`, `virtues`, `faults`, `silver`, `troops`, `lands` |
  | `armies[]` `wars[]` `prayers[]` | 군대의 위치와 머릿수, 진행 중인 전쟁, 지금 올라온 기도 |

  1단계에서도 `lords`(우두머리의 이름과 성격), `roads`(약속과 호감)는 마을 정보 창에 쓸 만하다.
- **`SIM.command(st, { type: 'answer', prayer })`**: 엔진 쪽 기도(비, 먹을 것, 평안, 가호)에 응답. 플레이어의 신앙 `st.faith`는 영주의 믿음과 따로 센다. 1단계에서는 v0.3.0의 `answer(k)`가 그대로 맡는다.
- **옷**: `D.CULTURE[문화].look` = cone, bucket, steppe, wolf, turban, hood, town.

## 6. 확인한 것

`node sim/test.js` 12가지 모두 통과:

- 같은 씨앗은 같은 역사 / 화면이 읽기만 해서는 바뀌지 않음 / 도중에 저장하고 불러와도 같음 / 씨앗 6개 × 150년 숫자 이상 없음 (두 세계 각각)
- 일곱 마을의 이름, 길, 옷이 v0.3.0과 같음
- 기도와 응답
- 사건 번호가 겹치지 않고 저장 뒤에도 이어짐, 전쟁 사건의 `route`와 `roads`
- 바깥 싸움 모드: 150년 동안 군대를 모으지 않고, 전쟁 96번을 밖에서 매듭지음. 두 번 부르면 거절

씨앗 12개 × 300년, 두 세계 모두 오류 없음.

## 6-1. 0.6.0 검토와 그 뒤 (2027-01-01)

`codex/phase1-seven` 0.6.0을 돌려 본 결과와 엔진이 바뀐 것, 게임이 받아 줘야 할 네 가지(`fx` 적용, `attack/defense` 넘기기, `living.cap`을 주민 상한으로, 검사 한 줄)는 [REVIEW_0.6.0.md](REVIEW_0.6.0.md)에 있다. 규칙 설명은 [SYSTEMS.md](SYSTEMS.md) 11장, 방치형 재미를 어떻게 녹일지는 [IDLE_DESIGN.md](IDLE_DESIGN.md).

## 7. 다음

| 누가 | 무엇 |
|---|---|
| Codex | 새 갈래에서 3장의 순서대로 `warChoice()`와 동맹 맺기·만료를 `SIM.feed`로 바꾼다. `sim/*.js` 일곱 개를 `pack.cjs`에 넣는다(순서: data, core, economy, politics, war, ai, view) |
| Codex | 해 보고 모자란 칸이나 이상한 판단(전쟁이 너무 잦다, 이유가 어색하다)을 `HANDOFF.md`의 "주고받는 말"에 적는다 |
| Claude | 그에 맞춰 `sim/`을 고친다. 1단계에서는 우두머리가 화면 쪽 마을 형편(`sync`)만 보고 판단하므로 전쟁 빈도를 다시 맞춘다 |
| 사용자 | 대륙 지도 그림을 계속 쓸지 정한다 |
