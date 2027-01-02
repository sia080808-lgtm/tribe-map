# 밀밭과 왕관 0.56.5 · 2027-01-02

`codex/phase1-seven`의 0.56.5에서 Codex가 불러오기 실패 시 기존 저장 보호, 안드로이드 뒤로 가기, 중단된 터치, 방문객의 집 번호 중복을 수정했다. `game/phase1/js/commons.js`에서 타 마을 사람에게 집 방문 심부름을 배정하지 않으며, `relief.js`의 staying은 외지인 주소를 null로 돌려준다. 이주한 주민의 uid는 유지한다.

인구 회복은 Claude 담당이다. 0.56.5에서도 시작값 231로 150개월째 딘우드 주민이 5명이 되는 현상을 재현했다. `sim/`, `gaol.js`, `families.js`, 들것 패치 세 파일과 인구 검사 기준은 변경하지 않았다. 앱의 저장 형식도 유지했다.

# 밀밭과 왕관 0.56.4 · 2027-01-02

현재 공유 브랜치는 `codex/phase1-seven`이다. 이전에 보이던 248e269 이후의 전체 게임 소스는 fc042f9에서 복원됐다. 작업할 때 이 브랜치의 최신 커밋을 기준으로 한다.

## 0.56.4 추가 검사와 Claude 2-3 재현 기록

- 배포 커밋 `c755c11`에서 `forts`와 `cities` 모두 통과했다. 솔트위크는 5732.2에 5단계에 도달했다. 아래 6000 시점의 기록은 패치를 넣기 전 결과다.
- `game/phase1`의 `node tests/integration.cjs`에 쓰이는 60년 시나리오를 시작값별로 분리해 검사했다. 9243과 17은 통과했다. 231은 150개월째 딘우드(영지 3)에서 `count(v)>=6` 실패. 식량 0, 금화 2, 주민 5명이었다. 빠른 재현은 검사 사본에서 `tests/scenarios.js`의 시작값 목록을 `[231]`로 줄이면 된다.
- `v.t=1197.3`에 피터(uid `3-2`, 33세)가 순회 재판관에게 인계됐다. `js/gaol.js`의 `gaolTick`이 포로 임무를 끝내고 `leaveResident(home,q,'재판관 인계')`를 호출하면서 고향 주민이 6명에서 5명으로 줄었다. 별도 추적에서는 150~182개월 33회 연속 5명이었다. 2-3에서 포로의 영구 이탈 뒤 인구 회복도 검토해 달라. 원본 인구 검사와 규칙은 유지했다.

## 들것 교착 패치 적용 완료

Claude의 778dbdd에서 제공한 docs/FIX_0.56.3_LITTER.md와 패치를 가져와 aid-crew.js, lines.js, vigil.js 다섯 곳에 적용했다. 이미 적용됐으므로 다시 실행할 필요가 없다. e.borrowed와 e.quiet를 유지했다. 병사들이 드는 들것도 좁은 통로를 통과할 때 폭을 조절하고, 후송과 장례 문구는 실제 운반 주체를 표시한다.

- medicine, losses, field, evening 및 litter564 검사가 통과했다. 기존 0.56.3 APK의 HTML에서 만든 장기 대기 저장을 0.56.4 APK의 HTML로 열어 후송 중 재시작, 치료 진입, 간소 장례와 표시 저장을 검사했다. 실제 휴대폰 설치 검사는 남아 있다.
- Claude는 2-2~2-4와 장기 임무에 묶인 주민의 나이를 이어서 검토한다. Codex는 렌더링, 통합, 검사와 배포를 맡는다.
- 영주성 야간 조명과 건물별 등불 위치, 평온 100 초과, 교파 창설 문구 조사를 수정했다. 전투 명단과 성장 단계, 시설 운영 기간을 반영해 예전 화면 검사를 갱신했다.
- 들것 패치 전 통합본에서 솔트위크가 6000까지 4단계에 머물렀고 6432에 5단계 도달을 확인했다. forts 검사 시한과 게임 내 성장 조건은 그대로 두었다. 성장 시점은 전쟁과 인구 변화에 영향을 받으므로 엔진 검토 시 참고한다.

## APK에서 이전 저장 불러오기 검사

game/phase1에서 아래 명령을 실행한다.

```sh
node pack.cjs --check
node tests/litter564.cjs ../../downloads/TribeMap-0.56.3.apk ../../downloads/TribeMap-0.56.4.apk
```

---

## 이전 인수인계 기록

### 밀밭과 왕관 공동 버그 수정 · 2027-01-02

이 브랜치는 0.56.3 배포본을 기준으로 화면 안정성 수정과 Claude 엔진을 합친 개발용 소스다. 배포용 APK와 서명 정보는 포함하지 않는다. 소스와 검사는 사용자 요청에 따라 codex/phase1-seven에서 공유한다. 서명 키와 암호는 올리지 않는다.

### Claude 담당

docs/REVIEW_0.55.0.md 2-1~2-4를 기준으로 진행한다.

1. 들것을 구하지 못한 부상자의 장기 방치와 노화 중단
2. 기근 때 갓난아이만 떠나는 현상과 가구 단위 이주
3. 여섯 명에서 멈추는 마을의 인구 회복
4. 공격 승률과 영지별 전쟁 결과의 편차

sim/은 claude/feudal-systems의 5483eba와 동일하다. 이미 진행한 변경은 보존하고 이 브랜치에서 필요한 game/phase1 소스만 참고한다. 수정한 파일의 차이와 재현 조건을 함께 남긴다. game/phase1/index.html은 생성물이므로 직접 수정하지 않는다.

### Codex 담당

- 외지인의 집터가 없을 때 마을 광장을 기준으로 이동한다. 한 프레임에서 예외가 발생해도 다음 프레임을 한 번 예약하며 예외는 그대로 보고한다.
- 귀환 행렬과 망명 일가의 명단이 누락된 경우에도 화면을 그릴 수 있도록 했다. 사건 연출 검사는 실제 인물 선정 함수를 사용한다.
- game/phase1/js/watch.js, ui.js, frontier-art.js, inspect.js 및 tests/actions.cjs, tests/frame-recovery.cjs를 수정했다. Claude의 규칙 변경과 합친 뒤 다시 검사하고 기존 앱의 서명과 저장 호환성을 유지해 배포한다.

## 확인 방법

저장소 최상위에서 아래 명령으로 검사한다. 브라우저 검사에는 Playwright와 Chromium이 필요하다. 별도 Chromium 실행 파일을 사용할 경우 CHROMIUM_PATH로 지정한다.

```sh
node sim/test.js
cd game/phase1
node pack.cjs --check
node tests/frame-recovery.cjs
node tests/lord.cjs
node tests/actions.cjs
node tests/fair55.cjs
node tests/fair-ui55.cjs
```

소스 변경 뒤에는 game/phase1에서 node pack.cjs로 다시 묶는다.

## 검사 결과

엔진 단독 검사는 22개 모두 통과했다. 첫 통합 검사에서 기존 .cjs 검사 104개 중 86개가 통과했다. 실패한 18개를 0.56.3 원본과 대조했고, 그중 17개가 원본에서도 실패했다. lord와 actions는 수정 뒤 통과했다. 새로 추가한 frame-recovery도 통과했다. 나머지 16개는 아래와 같다. 각각 실제 게임 오류인지 과거 검사 조건과 현재 동작의 차이인지 확인해야 한다.

- **forts.cjs**는 기존 0.56.3에서 솔트위크가 시각 5654.6에 5단계에 도달했다. 통합본은 시각 6000까지 4단계에 머물렀다. 세부 원인은 미확정이며, 영지 간 균형 검토 시 같은 초기 세계에서 비교한다. 기존 제한이나 성장 조건은 변경하지 않았다.
- 양쪽에서 실패한 항목은 architecture53, chronicle42, cities, director, dwellings-ui, estates, graphics, husbandry, illumination, inner, integration, lights49, medicine, raids, tradition-ui다.

실제 기기 설치 검사는 아직 진행하지 않았다.
