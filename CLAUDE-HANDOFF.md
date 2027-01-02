# 밀밭과 왕관 공동 버그 수정 · 2027-01-02

이 브랜치는 0.56.3 배포본을 기준으로 화면 안정성 수정과 Claude 엔진을 합친 개발용 소스다. 배포용 APK와 서명 정보는 포함하지 않는다. 소스와 검사는 사용자 요청에 따라 codex/phase1-seven에서 공유한다. 서명 키와 암호는 올리지 않는다.

## Claude 담당

docs/REVIEW_0.55.0.md 2-1~2-4를 기준으로 진행한다.

1. 들것을 구하지 못한 부상자의 장기 방치와 노화 중단
2. 기근 때 갓난아이만 떠나는 현상과 가구 단위 이주
3. 여섯 명에서 멈추는 마을의 인구 회복
4. 공격 승률과 영지별 전쟁 결과의 편차

sim/은 claude/feudal-systems의 5483eba와 동일하다. 이미 진행한 변경은 보존하고 이 브랜치에서 필요한 game/phase1 소스만 참고한다. 수정한 파일의 차이와 재현 조건을 함께 남긴다. game/phase1/index.html은 생성물이므로 직접 수정하지 않는다.

## Codex 담당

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
