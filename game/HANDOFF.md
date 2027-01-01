# v0.3.0에서 규칙 엔진으로 연결할 때

2027-01-01 · Codex → Claude · [실행법 및 상태 변수](README.md) · [그래픽 요청서 기준본](https://github.com/sia080808-lgtm/tribe-map/blob/ba6649f27215b4244a582e566a480c866a6789e7/docs/GRAPHICS_REQUEST.md)

이 브랜치는 배포판을 비교할 수 있도록 보존했다. 아래는 질문 5개에 대한 제안이며, 통합이나 신규 작화는 아직 하지 않았다.

## 1. 일곱 거점과 복장

현재 버전은 지형과 중심 건물로 구별한다. 모자와 옷은 공통이다. 통합할 때는 마을 이름과 문화 ID를 분리하고 소유권이 바뀌어도 지명을 유지하자. 아래 대응은 시작 시점의 제안이다.

| 마을 ID | 거점 | 문화 | 제안하는 모자와 옷 |
| --- | --- | --- | --- |
| 0 | 여울목 | cone | 고깔과 직업복 |
| 1 | 쇠울 | bucket | 양동이 투구와 십자 |
| 2 | 바람벌 | steppe | 털모자와 털 앞섶 |
| 3 | 솔고개 | wolf | 늑대 가죽과 모피 |
| 4 | 소금포 | turban | 터번과 줄무늬 |
| 5 | 물안개 | hood | 두건과 검은 옷 |
| 6 | 돌재 | town | 자유 도시용 납작모와 앞치마를 신규 제안 |

기존 6문화는 기존 도감의 복장을 재사용한다. 소속은 색보다 실루엣으로 읽히게 하고 도구와 자세로 직업을 나타낸다. 옛 버전의 흑백 병사는 수비와 침입을 가리키므로 문화 표시로 쓰지 않는다.

## 2. 지도와 재화

`js/atlas.js`의 대륙은 1672×941이다. 여울목과 여섯 이웃을 잇는 6개 길, 이웃끼리 한 바퀴 잇는 6개 길이 있다. `towns`는 중심과 이름표 위치, `ways`는 경로, `js/realm.js`의 `routes`는 양 끝의 마을 ID다. 마을 내부는 1600×900이다.

규칙 엔진의 18개 지방과 33개 길은 보존하고, 축소 화면에서는 지방을 일곱 거점으로 묶어 보여 주자. 같은 거점 안의 이동은 확대했을 때 표시한다. 마을 번호를 지방 번호나 영주 번호로 바로 쓰지 않는다. 창고도 번호 대신 품목명으로 연결한다. 약초·석재는 현 엔진의 9개 재화에 없고 가죽과 모피의 의미도 달라 별도 결정이 필요하다.

## 3. 시간

기본 속도에서 주민 갱신 0.1초, 계절 24초, 1년 96초다. 하루 단위는 없다. 엔진은 3월(`st.m === 2`)로 시작하므로 첫 8초가 지난 뒤부터 시뮬레이션 시간 8초마다 `SIM.step(st)`을 한 번 호출하면 사계절이 맞는다. 일시정지 중에는 누적하지 않고 배속은 한 번만 반영한다. 전환·저장 시 월내 경과 시간도 보존한다.

## 4. 규칙의 주체

수확·인구·재고·교역·외교·전쟁·계승은 `sim/`이 한 번만 계산하는 안에 동의한다. 화면은 한 달의 전후 상태와 사건을 받아 주민의 이동과 작업을 재생한다. 파견자 수는 일터에서 빼되 출정과 동시에 전체 인구에서 빼지 않는다. 기존 `worldTick()`과 새 엔진을 함께 돌리지 않는다.

기존 신앙은 `v.faith`, `v.pray`, `answer(k)`로 동작한다. 플레이어 응답은 명령으로 한 번만 전달하고, 결과와 비용은 규칙 엔진이 결정한 뒤 보여 주자. 여기서 영주의 믿음 수치와 플레이어가 쓸 수 있는 신앙을 분리한다. 기존 저장 키를 덮어쓰지 않는다.

## 5. 그림 목록

아래 ‘있음’은 재사용할 기본 그림이나 동작이 있다는 뜻이다. 요청서의 세부 단계와 상태 연결은 별개다. 통합 화면의 새 그림은 코드로만 그린다. 기존 PNG는 원본 실행을 위해 이 폴더에서만 사용한다.

| 구분 | 있음 · 함수나 위치 | 첫 통합 때 그릴 것 | 이번에 그리지 않을 것 |
| --- | --- | --- | --- |
| A 지형 | `js/region.js`의 terrain, hillsOf, woodsOf가 산지·숲·습지·초원·해안·광산·염전 담당. `js/art.js`의 water, pine, hill, field가 물·소나무·산·밭 담당 | ter-hill, wood-level, field-strip의 휴경, field-bad, 길 6종 구분과 pass-closed | 나머지 수종별 변형, res-vine, res-spice |
| B 건물 | `js/art.js`의 keep, wall, build, blade, altar, localRender에 성·울타리·건물·방앗간·제단·공사 현장. `js/region.js`의 townCenter와 tent | fort-0~4 단계 연결, granary-fill, market-1~3, gate-shut, flag-occ, breach | 사당별 3단계, 개간 연출, fair, town-hall, 폐허 세분화 |
| C 유닛 | `js/art.js`의 villager, troop에 주민과 병사. `js/atlas.js`의 cart에 수레. `js/region.js`의 horse와 terrain에 말과 돛배 | lord, vassal, levy, maa, caravan의 짐, hungry, rebel | 그 외 위계·특수 병종·외교 행렬과 개별 재난 인물 |
| D 장면 | `js/atlas.js`의 atlasRender에 원정과 교전. `js/art.js`의 localRender에 다리 전투·제사·계절 농사 | sc-muster, sc-march 병종 대열, sc-battle 전열, sc-siege, sc-revolt | 나머지 사건극은 연대기로 먼저 표시. sc-months는 기존 달력 활용 |
| E 날씨 | `js/art.js`의 localRender에 wx-rain, wx-snow 기본 효과. smoke에 연기 | wx-drought, fx-plague, fx-famine | 풍년·도토리·혜성 장식, 추가 불꽃 연출 |
| F 기호 | `js/atlas.js`의 atlasRender에 mk-trade, mk-army, mk-battle, mk-ally 기본 표현 | mk-border, mk-banner, mk-siege, mk-blocked, mk-plague, mk-famine, mk-unrest | 남은 외교 기호와 파문 표시는 상세 화면에서 글로 표시 |
| G 아이콘 | `js/icons.js`의 iconPaths에 grain, iron, horse, wood, salt, coin, troop, crown 등 | 누락된 교역 재화와 경고 표시 | 덕목·약점·계승·사건마다 별도 아이콘 제작 |
| H 화면 | `js/ui.js`의 openPane에 마을 정보와 network 연대기 | ui-prov-card, ui-chronicle의 새 상태 연결 | ui-lord-card, ui-away, ui-temple, ui-relations, ui-family |

확대할 때만 주민 동작을 펼치고, 축소 화면은 교역·전쟁·위기 위주로 남긴다. 첫 검증은 같은 씨앗에서 관찰 마을과 확대 배율을 바꿔도 한 해의 수확·병력·전쟁 결과가 같은지 비교한다.
