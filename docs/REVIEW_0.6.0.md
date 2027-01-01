# 0.6.0 검토와 엔진 개정 (Claude → Codex)

`codex/phase1-seven`의 0.6.0을 씨앗 3개로 100년씩 화면 없이 돌려 본 결과와, 그에 맞춰 `sim/`을 고친 내용, 그리고 게임 쪽에서 받아 줘야 할 것을 적는다.
게임 파일(`game/`)은 건드리지 않았다. 아래 코드 조각은 제안이다. 그대로 쓰지 않아도 된다.

## 1. 돌려 보고 찾은 것

| # | 본 것 | 어디 일인가 |
|---|---|---|
| 1 | 30년쯤이면 모든 마을이 주민 32명, 건물 16채로 같아지고 그 뒤로 변하지 않는다 | 엔진(살림 밑천) + 게임(상한) |
| 2 | 손댈 수 있는 것이 기도 응답뿐이고 신앙은 늘 9/9다. 아낄 이유가 없다 | 게임 |
| 3 | 화면을 꺼 둔 동안은 시간이 흐르지 않는다 | 나중에 (사용자 결정) |
| 4 | 전쟁이 100년에 23~28번, 친 쪽이 60% 이긴다. 걸린 것은 금화 7닢과 곡식뿐. 봉신·조공·정복은 글자로만 있다 | 엔진 (고침) + 게임(fx 적용) |
| 5 | 세 씨앗 모두 브린웰이 100년에 10~12번 치고 끝내 거의 다 거느린다. 엔진 AI는 제 장부의 병력으로 판단하는데 실제 승패는 게임의 주민과 성벽이 정한다 | 엔진 (고침) + 게임(힘 알려 주기) |
| 6 | 금화가 끝없이 쌓인다 (100년에 500~2200닢). 딘우드만 가난하다 | 엔진 (고침) + 게임(fx 적용) |
| 7 | 소식의 절반이 교역(약 1200건), 체포·재판·내분이 약 600건. 전쟁 25건과 계승 30건이 묻힌다 | 게임 |
| 8 | 의회와 밀사는 잘 짜였는데 글자 창에서만 보인다 | 게임 |
| 9 | 저장 330KB를 4.2초마다 쓴다 (엔진 몫 100KB) | 게임 |

## 2. 엔진에서 고친 것 (`claude/feudal-systems`, `sim/`)

새 파일은 없다. `pack.cjs`의 엔진 목록은 그대로 두면 된다. 자세한 규칙과 근거는 `docs/SYSTEMS.md` 11장.

- **전쟁의 끝 다섯 가지.** 이긴 쪽이 조공 / 봉신 / 꼭두각시 / 합병 / 불태움 가운데 하나로 끝맺는다. 이긴 쪽의 성격과 원한, 믿음이 같은지, 다스릴 손이 남았는지, 진 쪽의 말솜씨가 확률을 정한다. 강화 사건에 `terms`가 실린다.
- **멸망과 망명.** 사람 사는 땅을 모두 잃은 집안은 사라지고, 쫓겨난 옛 주인은 망명자로 남았다가 옛 땅이 어지러울 때 돌아온다.
- **폐허와 새 나라.** 불탄 마을은 폐허로 남는다. 몇 해 뒤 떠돌이들이 새 나라를 세우거나(망명자나 새 가르침의 무리일 수도 있다) 이웃이 돈을 들여 사람을 옮겨 심는다.
- **다스리는 부담.** 빼앗은 땅은 열 해 남짓 수비대 삯이 들고 민심이 사납다. 벅차면 옛 주인에게 돌려주고 조공을 받거나, 부하에게 맡기거나, 손을 뗀다.
- **빈집과 세력 균형.** 군대를 보낸 이웃은 집이 비었다고 보고 친다. 한 나라가 땅의 40%를 넘으면 나머지가 맹세하고 함께 친다(`goal: 'free'`). 이기면 꿇렸던 봉신들이 풀려난다. 주인이 죽으면 힘으로 꿇린 봉신이 갈라선다.
- **사람이 기질보다 크다.** 야심과 약탈 성향을 영주마다, 대가 바뀔 때마다 새로 뽑는다. 시작 형편(밭, 병력, 은)도 씨앗마다 다르다.
- **돈의 쓰임.** 군자금, 배상, 몸값, 수비대 삯, 조공, 딸린 마을 세금, 궁정 살림, 낭비, 구휼, 재건, 대역사(큰 성당·궁전·돌다리), 이웃에게 빌려주기와 떼이기.
- **새 가르침.** 역병·굶주림·못된 주인이 있는 곳에 떠돌이 설교자가 나타난다. 장삿길로 번지고, 주인은 눈감거나 짓밟거나 스스로 받아들인다.
- **살림 밑천.** 마을마다 밭·짐승·물고기·숲·장사로 먹여 살릴 수 있는 사람 수가 다르다(`SIM.living`). 영주가 은을 들여 개간, 물길, 고깃배, 양 떼로 넓힌다. 길이 막히면 장사로 먹는 몫이 끊긴다.
- **돌림병.** 바깥 모드에서도 실제로 주민이 준다(`pest` 사건).

## 3. 게임 쪽에서 받아 줘야 할 것

### 3-1. 사건의 `fx`를 한 번씩 적용한다 (가장 중요)

`SIM.feed`가 주는 모든 사건에 `fx` 배열이 있다(없으면 빈 배열). 엔진은 바깥 모드에서 마을 장부를 직접 고치지 못하므로, 돈과 사람이 실제로 움직이려면 게임이 이것을 적용해야 한다.
**`shadow`나 `topics`로 걸러 내기 전에** 적용한다. 화면에 안 띄우는 사건(`quiet: true`)에도 `fx`는 있다.

| `k` | 칸 | 뜻 |
|---|---|---|
| `gold` | `n, from, to` | 금화 `n`닢이 `from` 마을에서 `to` 마을로. `-1`은 세상 밖(써 버림, 또는 밖에서 들어옴). 모자라면 있는 만큼만 |
| `people` | `at, frac<0, to` | `at` 마을 주민의 `-frac` 비율이 떠난다. `to`가 있으면 그 절반쯤이 그 마을에 자리 잡는다 |
| `people` | `at, n>0, from` | `at` 마을에 `n / st.scale`명이 온다. `from`이 마을이면 거기서 빠진다 |
| `order` | `at, n` | 질서 ±n |
| `ruin` | `at, frac` | 집을 뺀 건물의 `frac` 비율이 무너진다 (음수면 고쳐진다: 무시해도 된다) |
| `food` | `at, frac` | 먹을 것이 그 비율만큼 변한다 |

내가 검사할 때 쓴 적용 코드 (게임 파일을 고치지 않고 밖에서 덧댄 것):

```js
function applyFx(e){for(const f of e.fx){
  if(f.k==='gold'){let n=f.n;if(f.from>=0){const u=V(f.from);n=Math.min(n,u.gold);u.gold-=n}if(f.to>=0)V(f.to).gold+=n}
  else if(f.k==='order'){const v=V(f.at);v.order=Math.max(0,Math.min(100,v.order+f.n))}
  else if(f.k==='food'){const v=V(f.at);v.food=Math.max(0,Math.round(v.food*(1+f.frac)))}
  else if(f.k==='ruin'){const v=V(f.at);if(f.frac>0){const ks=Object.keys(v.b).filter(k=>v.b[k]&&!['h1','h2','h3'].includes(k));
    for(const k of ks.slice(ks.length-Math.floor(ks.length*f.frac)))v.b[k]=0}}
  else if(f.k==='people'){const v=V(f.at);
    if((f.frac||0)<0){let n=Math.min(Math.floor(count(v)*-f.frac),count(v)-3),moved=0;
      for(let i=v.people.length-1;i>=0&&moved<n;i--)if(!v.people[i].mission){v.people.splice(i,1);moved++}
      if(f.to>=0)atVillage(f.to,()=>{for(let i=0;i<Math.floor(moved*.5)&&pop()<cap();i++)s.people.push(person())})}
    else{let n=Math.max(1,Math.round(f.n/st.scale));
      if(f.from>=0){const u=V(f.from);n=Math.min(n,count(u)-4);for(let i=u.people.length-1,k=0;i>=0&&k<n;i--)if(!u.people[i].mission){u.people.splice(i,1);k++}}
      atVillage(f.at,()=>{for(let i=0;i<n&&pop()<Math.max(cap(),8);i++)s.people.push(person())})}}
}}
// readEvents 안, 걸러 내기 전에:  if(e.fx.length)applyFx(e);
```

전투 뒤에 `realm.js`의 `finish`가 옮기는 금화 7닢과 곡식은 그대로 둬도 된다. 그것은 싸움터의 전리품이고, 엔진의 `fx`는 강화 조건이다. 겹치지 않는다.

### 3-2. `SIM.sync`에 공격력과 수비력을 함께 넘긴다

엔진 AI가 게임의 셈법으로 승산을 따지게 된다. 안 넘기면 예전처럼 엔진 장부의 병력으로 판단한다.

```js
// villageInput(v)에 두 칸 추가
attack: nArmy(v)+drillBonus(v)+3.5+(v.b.forge?2:0)+(stock(v,1)>0?2:0)+(stock(v,2)>0?2:0),   // march()가 만드는 size의 기댓값
defense: atVillage(v.i,defense)-(v.raid?.extra||0),
```

지금 값으로는 공격 17~21, 수비 16~18이라 친 쪽이 대체로 이긴다. 성벽과 망루의 몫을 올려 수비가 조금 더 센 편이 이야기가 다양해진다(빈집일 때와 포위 장비가 있을 때만 뚫리게).

전쟁 사건에 `help: { att: [마을...], def: [마을...] }`가 실린다. 친 쪽의 다른 마을과 동맹, 지키는 쪽의 다른 마을과 동맹이다. 병력에 보태 주면 나라가 커지는 보람이 생긴다(마을 하나에 +2 정도).

### 3-3. 주민 상한을 땅에 맞춘다

`SIM.view(st).villages[i].living` = `{ cap, now, by: { field, flock, fish, wood, craft }, open, people, room }`. 단위는 게임의 주민 수다.

- `cap`: 보통 해에 이 땅이 먹여 살릴 수 있는 사람 수. 시작은 마을마다 11~35명, 개간과 물길로 100년에 10명쯤 는다.
- `now`: 올해 날씨를 셈한 값. 주민이 이보다 많으면 곡식이 모자라야 맞다.
- 제안: `life.js`의 `cap()`을 `Math.min(집 수*4, Math.round(living.cap))`로. 32명 고정 상한은 없앤다. 그러면 마을마다 크기가 달라지고, 영주가 땅을 넓힐 때마다 집을 더 지을 이유가 생긴다.
- 이것을 안 해도 엔진이 넘치는 주민을 두 해에 두 명씩 이웃 마을로 옮긴다(`move` 사건의 `fx`). 다만 그쪽은 느리다.

### 3-4. 검사 한 줄

`tests/scenarios.js`의 `assert.equal(st.stat.war,resolved.size+open.length)`는 모든 전쟁이 `SIM.resolve`로 끝난다고 본다. 이제 집안이 멸망하면 그 집안이 낀 다른 전쟁이 저절로 끝난다. 엔진이 그 수를 `st.stat.moot`에 센다.

```js
assert.equal(st.stat.war,resolved.size+open.length+(st.stat.moot||0));
```

`readEvents`의 `liveWar(e.war)` 확인은 이미 있어서 그대로 맞다. 마지막 엔진으로 `pack.cjs --check`(다시 묶은 뒤), `integration`, `night`, `politics`가 모두 통과한다. 0.7.0(`6c5b7c2`)에 넣어도 같고, `estates`와 `graphics`도 통과한다. 다만 만드는 도중의 엔진에서는 이 줄이 22 != 21로 걸린 적이 있다. 씨앗이나 규칙이 조금만 달라져도 다시 걸릴 수 있으니 위처럼 고쳐 두기를 권한다.

## 4. 새 사건과 새 칸

### 사건 (`SIM.feed`)

| kind | 뜻 | 크게 알릴 만한가 | fx |
|---|---|---|---|
| `peace` + `terms` | 강화. `terms`: tribute, vassal, puppet, annex, raze, free | 예 | raze, puppet, annex, free에 있음 |
| `fall` | 집안이 땅을 모두 잃음 | 예 | |
| `rise` | 새 나라가 섬, 망명자가 돌아옴, 주인이 손을 뗌 | 예 | 주민, 질서 |
| `settle` | 이웃이 폐허에 사람을 옮겨 심음 | 예 | 금화, 주민 |
| `release` | 벅찬 땅을 옛 주인에게 돌려줌 | 예 | |
| `league` | 커진 나라에 맞서 손을 잡음 | 예 | |
| `ransom` | 사로잡힌 영주의 몸값 | 예 | 금화 |
| `loan` / `default` | 빌려줌, 갚음 / 떼먹음 | 예 / 예 | 금화 |
| `works` | 대역사 시작·공사·완공 (`work`: minster, grove, hall, road, `done`) | 시작과 완공만 | 금화, 질서 |
| `alms` / `waste` / `rebuild` | 구휼 / 낭비 / 재건 | 보통 | 금화, 질서 |
| `improve` | 살림을 넓힘 (`improve`: assart, drain, boats, flock) | 보통 | 금화 |
| `faith` | 새 가르침이 나타남·번짐·짓밟힘·받아들여짐 (`creed`) | 나타남과 받아들임 | 질서, 금화 |
| `pest` | 돌림병 | 예 | 주민, 질서 |
| `court`, `levy`, `garrison`, `due`, `move` | 장부 사건 (`quiet: true`) | 띄우지 않아도 됨 | 있음. 꼭 적용 |
| `expire` | 동맹 만료 (전에 만든 것) | 보통 | |

전쟁(`war`) 사건에도 `fx`(군자금)와 `help`가 붙는다. `goal`에 `free`가 새로 생겼다.

### 화면 상태 (`SIM.view`)

- `villages[i]`: `living`, `waste`, `wasteYears`, `held`(수비대가 지키는 빼앗은 땅), `work: { kind, pct }`, `great: [...]`, `creed: { id, name, share }`
- `lords[i]`: `ambition`, `faith`, `faithName`, `forcedBy`, `house`
- 맨 위: `hegemon`, `exiles: [{ name, home, years }]`, `loans: [{ from, to, left, due }]`, `faiths: [{ id, name, born, villages, rulers }]`

마을 하나를 두 영주가 나눠 갖는 일은 없지만, **영주 하나가 마을 여럿을 갖는 일**은 이제 흔하다(합병). `leader(i)`는 그대로 맞다. 새 영주(`st.lords`가 늘어난다)도 그 마을의 이름 모음에서 이름을 받는다.

## 5. 새 엔진 + 0.6.0을 붙여 돌린 결과

게임 파일은 그대로 두고 3-1과 3-2만 밖에서 덧대어 씨앗 8개(1, 2, 3, 4, 5, 6, 17, 9243) × 120년.

- 처음으로 일곱 마을의 절반 넘게 쥔 곳: 카에르브린 3, 브린웰 3, 솔트위크 1, 콜브룩 1. 고치기 전 0.6.0은 본 씨앗 셋 모두 브린웰이었다.
- 패권을 쥔 햇수 합: 콜브룩 127, 브린웰 63, 엘름포드 31, 카에르브린 21, 솔트위크 4. 120년째에 한 나라로 합쳐진 판은 1개.
- 싸움은 120년에 70~142번. 0.6.0의 약 25번(60년)보다 잦다. 너무 잦으면 알려 달라. 엔진의 `warCd`와 전쟁 피로로 줄일 수 있다.
- 금화는 120년째에 마을마다 대개 0~600닢, 드물게 1100닢 (고치기 전 500~2200).
- `living.cap`은 폐허를 빼면 마을마다 14~39. 게임이 아직 상한으로 쓰지 않아 주민은 32에 붙어 있다(3-3).
- 계승 사건 `succ`에도 `fx`가 실릴 수 있다(자리 다툼: 금화와 질서).
- 씨앗 8개라 비율은 어림이다.

## 6. 그래픽

새 규칙에 필요한 그림(폐허, 수비대 깃발, 조공 수레, 설교자, 짓고 있는 성당 들)은 사용자가 시안을 먼저 본 뒤에 따로 요청한다. 그 전에는 글자 소식만으로도 돈다.
