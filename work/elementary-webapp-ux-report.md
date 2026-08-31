# 지층 시간 캡슐 UX 개선 결과 보고서

## 결과 요약

- 모드: `full`
- 날짜: 2026-08-31
- 대상: `/Volumes/ External Drive 256G/Dev2/z-ai/strata-time-capsule`
- 기준선: 77/100, P1 1개로 `fail`
- 수정 후: 92/100, P0/P1 0개
- 최종 판정: `conditional`
- 조건 사유: 실제 브라우저의 키 입력 전송이 Enter 활성화를 재현하지 못해 전체 키보드 경로의 수동 증거가 `partial`; 그 외 필수 경로는 통과
- VoiceOver: 제외

## Stage 0와 전문 경로

```text
route=design-system
observed-statuses=ui-ux-pro-max:filesystem-only, design-system:runtime-available, impeccable:filesystem-only, product-design:audit:missing-optional, design-review:filesystem-only, qa:filesystem-only, built-in:built-in
action=continue
fallback-reason=ui-ux-pro-max가 현재 런타임에서 호출 가능하지 않아 첫 runtime-available 후보인 design-system을 선택함
```

- 필수 browser-evidence: ready (`browser:control-in-app-browser`, `playwright`)
- 구현 경로: `redesign-existing-projects`
- 설치·새 패키지: 없음

## 개선 전후 흐름

```text
전: 긴 안내 → 조사 시작 → [최종 화면에서 근거·설명이 순서 조작보다 먼저]
후: 이번 미션 + 조사 로드맵 → 조사 시작 → 순서 조작 → 근거 → 사건 → 내 생각 설명
```

## 반영 내용

1. 층의 위·아래 접근성 문장을 화면 좌표와 일치하도록 바로잡음.
2. 최종 순서 화면을 `층 카드/칸 → 근거 → 확인` 순서로 재배치함.
3. 설명 입력은 사건 순서 뒤 생각 정리 단계에서만 노출함.
4. `1차·제출·회고`를 `첫·확인·생각 정리` 문구로 바꿈.
5. 인트로에 `관찰 → 순서 → 근거 → 설명` 로드맵을 추가하고 중복 진행 표기를 제거함.
6. 단계 전환 때 main으로 포커스를 옮기고 스크롤을 맨 위로 복원함.
7. primary/soft/focus/button 토큰을 계층화하고 기존 `gi-pulse`와 reduced-motion을 유지함.
8. 업데이트 내역에 2026-08-31 개선 기록을 추가함.

## 수정 후 점수

| 영역 | 점수 | 확인 결과 |
| --- | ---: | --- |
| 학습 목표·과제 명료성 | 14/15 | 첫 화면에 미션 목표와 4단계 조사 순서 제공 |
| 언어적 가독성·인지부하 | 18/20 | 학생 행동 중심 문구로 통일; 교과 용어·판정 보존 |
| 화면 구조·행동 위계 | 11/12 | 순서 조작 다음에 근거와 확인이 이어짐 |
| 피드백·오류 회복 | 12/13 | 의도적 오답→단서→재시도 통과 |
| 시각적 가독성 | 9/10 | 데스크톱 위계 보강, 모바일 로드맵 2×2 압축 |
| 키보드·의미·기본 접근성 | 8/10 | 의미·포커스·핸들러 확인, 실제 Enter 전송은 partial |
| 반응형 학습 흐름 | 10/10 | 320/375/1280px 가로 넘침 0, 320px CTA 전체 노출 |
| 런타임 안정성 | 5/5 | 테스트·빌드·콘솔 통과 |
| 맥락적 시각자료·자산 안전 | 5/5 | 과학 증거는 SVG/DOM/검증된 데이터에 유지 |
| **합계** | **92/100** | P0/P1 0, 키보드 수동 확인만 후속 필요 |

## 검증 증거

- `bun run test:ci`: 8개 파일, 61/61 테스트 통과
- `bun run build`: TypeScript와 Vite 프로덕션 빌드 통과
- `git diff --check`: 통과
- 최대 수정 대상 소스 파일: 347줄, 500줄 제한 이내
- 1280×900: 정상·오답·회복·완료·다음 미션 경로 통과, 콘솔 warning/error 0
- 320×800: `scrollWidth-clientWidth=0`, 조사 시작 버튼 44px, 하단 670px로 첫 화면 전체 노출
- 375×812: 관찰 화면 가로 넘침 0, 핵심 버튼 44px
- 단계 전환: active element `MAIN`, `scrollY=0`
- 최종 순서: 설명 입력 0개, 순서 조작 뒤 근거 패널 확인
- 업데이트 모달: 2026-08-31 항목 표시, 닫기 후 포커스 복귀

## 이미지·시뮬레이션 결정

- 이미지: `not-needed`. 새 생성 이미지는 과학적 단서의 사실 근거가 될 수 없고 기존 SVG가 더 정확함.
- 시뮬레이션: `not-needed`. 현재 DOM/SVG 카드 순서 활동이 학습 목표를 직접 충족함.
- pause/step/seed/time: N/A.

## 남은 수동 확인

- 실제 하드웨어 키보드로 `Tab → Enter/Space` 전체 미션 경로를 한 번 확인하면 `conditional`을 `pass`로 닫을 수 있음.
- 커밋·푸시·배포·HVC 갱신은 이번 요청 범위에서 수행하지 않음.
