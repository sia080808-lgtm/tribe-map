# 움직이는 부족 지도

러프한 검은 선으로 그린 중세 지도 위에서 작은 부족이 알아서 살아가는 방치형 게임의 그래픽 시연입니다.
멀리서는 옛날 지도, 확대하면 고깔 쓴 사람들이 팔을 휘적거리며 농사짓고, 성을 짓고, 제사를 지내고, 싸웁니다.

![전체 지도](docs/map.png)
![여섯 나라](docs/nations.png)

## 실행

설치할 것이 없습니다. 내려받아 `index.html`을 브라우저로 열면 됩니다.

## 그림을 고치려면

먼저 [그림 규칙](docs/ART_GUIDE.md)을 읽고, 아래 표에서 고칠 파일을 고르세요.

| 고치고 싶은 것 | 파일 |
|---|---|
| 선 굵기, 떨림, 거친 정도 | `js/1-line.js` |
| 사람, 모자, 옷, 도구, 동작, 동물, 불 | `js/2-people.js` |
| 유닛 목록과 설명, 나라별 복장 | `js/3-units.js` |
| 집, 성, 나무, 산 | `js/4-buildings.js` |
| 지도 배치와 확대 조작 | `js/5-map.js` |
| 도감 화면 | `js/6-codex.js`, `index.html`, `style.css` |

## 지금 상태

- 유닛 41종, 나라 6개, 건물 12종, 성 4단계가 그려져 있습니다.
- 움직임만 보여주는 시연입니다. 식량과 인구 같은 게임 계산은 아직 없습니다.
- 유닛 설명의 게임 규칙은 제안이며 정해진 것이 아닙니다.

## 규칙 엔진 (새로 더한 것)

`sim/` 폴더에 그림 없이 돌아가는 규칙이 있습니다. 농사, 교역, 주군과 봉신, 전쟁, 외교, 스스로 판단하는 영주들.

- 보기: `sim/index.html`을 열면 연대기가 글자로 나옵니다.
- 돌리기: `node sim/run.js 7 100` (씨앗 7번 세계를 100년), `node sim/run.js 7 100 seven` (GPT의 v0.3.0과 같은 일곱 마을)
- 검사: `node sim/test.js`
- GPT의 게임과 합치는 계획: [docs/MERGE_PLAN.md](docs/MERGE_PLAN.md)
- 설명: [docs/SYSTEMS.md](docs/SYSTEMS.md) (11장: 전쟁의 끝, 폐허와 새 나라, 돈의 쓰임, 새 가르침, 살림 밑천)
- GPT 0.6.0 검토와 게임이 받아 줄 것: [docs/REVIEW_0.6.0.md](docs/REVIEW_0.6.0.md)
- GPT 0.8.0 검토와 전쟁의 계책: [docs/REVIEW_0.8.0.md](docs/REVIEW_0.8.0.md)
- 줌인하면 보이는 장면과 조짐, GPT에게 부탁한 것: [docs/SCENES.md](docs/SCENES.md)
- GPT 0.10.0~0.13.0 검토(가족, 감독 카메라, 설치 파일): [docs/REVIEW_0.13.0.md](docs/REVIEW_0.13.0.md)
- GPT 0.14.0~0.18.0 검토(일터 교대, 공성, 습격): [docs/REVIEW_0.18.0.md](docs/REVIEW_0.18.0.md), 줌인하면 나타나는 사람: [docs/FIX_0.18.0_SIGNS.md](docs/FIX_0.18.0_SIGNS.md)
- 밀밭과 왕관 0.19.0~0.55.0 검토(0.55.0의 멈춤, 들것 교착, 굶어 떠나는 아이, 여섯 명에서 멈춘 마을): [docs/REVIEW_0.55.0.md](docs/REVIEW_0.55.0.md)
- 들것 교착 고침(부상자가 싸움터에 몇십 년 누워 있던 것): [docs/FIX_0.56.3_LITTER.md](docs/FIX_0.56.3_LITTER.md), 넣는 스크립트 `docs/patches/0.56.3-litter.py`
- 굶어 떠나는 규칙 고침(갓난아이가 혼자 떠나던 것을 한 집이 함께, 이웃 마을로): [docs/FIX_0.56.4_HUNGER.md](docs/FIX_0.56.4_HUNGER.md), 규칙은 `game/phase1/js/hardship.js`
- 여섯 명에 묶인 마을 고침(남는 땅의 덤, 작은 마을은 다툼에 일손을 내지 않음): [docs/FIX_0.56.6_SIXFOLK.md](docs/FIX_0.56.6_SIXFOLK.md)
- 임무에 묶여 늙지 않는 사람 고침(수비대도 늙고, 잠시 묶였던 사람은 다음 철에): [docs/FIX_0.56.7_AGEING.md](docs/FIX_0.56.7_AGEING.md)
- 전쟁 균형 다시 재기(공격 승률, 마을별 치우침, 성의 값): [docs/WAR_BALANCE_0.56.8.md](docs/WAR_BALANCE_0.56.8.md)
- 방치형 재미 설계: [docs/IDLE_DESIGN.md](docs/IDLE_DESIGN.md)
- 필요한 그림 목록: [docs/GRAPHICS_REQUEST.md](docs/GRAPHICS_REQUEST.md)
- 함께 일하는 규칙: [HANDOFF.md](HANDOFF.md)

지도 화면(`index.html`)은 아직 이 규칙을 읽지 않습니다.
