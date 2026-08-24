# 지층 시간 캡슐 개선 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 학습 판정의 신뢰성을 회복하고, 단계 전환·접근성·시각화·모바일 UI·코드 구조·CI·문서를 함께 개선하여 학생이 실제로 끝까지 사용할 수 있는 지층 상대 연대 탐구 앱으로 만든다.

**Architecture:** 기존 Vite + React SPA와 정적 미션 데이터를 유지한다. 판정은 `src/lib/`의 순수 함수와 상태머신이 담당하고, UI는 각 제출 전에 판정 결과를 계산해 상태에 저장한다. 현재의 비차단형 순서 피드백은 유지하되 결과 화면에서 층 순서·근거·사건 순서·회고의 상태를 정직하게 보여 주고, 필수 근거와 회고는 제출 게이트로 보강한다. 화면·모달·스타일을 책임별 파일로 분리해 단일 파일 500줄 이하를 지킨다.

**Tech Stack:** React 18, TypeScript strict mode, Vite, Vitest, React Testing Library, Bun, GitHub Pages.

**Spec:** `2026-07-27-strata-time-capsule-mvp.md`와 이번 저장소 분석에서 승인된 개선 목록. 기존 구현 계획 문서는 역사적 초안으로 보존하되 현재 상태를 설명하는 문서를 새로 추가한다.

## Global Constraints

- 백엔드·인증·개인정보 수집·외부 API를 추가하지 않는다.
- 학습 내용은 정확한 연도나 절대 나이를 판정하지 않고, 오래된 순서와 상대 연대만 다룬다.
- 중요한 단계 버튼에는 `gi-pulse` 시각적 진행 신호를 적용하되, 비활성 상태와 `prefers-reduced-motion: reduce`에서는 움직이지 않는다.
- 모든 주요 조작 대상은 최소 44px 터치 영역과 키보드 포커스 표시를 유지한다.
- 지층은 색뿐 아니라 패턴·텍스트·아이콘을 함께 사용한다.
- 한국어 초등 5~6학년 학생이 이해할 수 있는 짧고 자연스러운 문장을 사용한다.
- 수정하는 소스 파일은 500줄을 넘기지 않는다.
- 새 동작에는 순수 함수 또는 컴포넌트 테스트를 추가하고, 버그 수정에는 재현 회귀 테스트를 추가한다.
- `bun install --frozen-lockfile`, `bun run test`, `bun run build`가 모두 통과해야 한다.
- 이번 범위에서는 커밋·푸시·배포를 수행하지 않는다. 최종 외부 작업은 별도 요청을 받은 뒤 진행한다.

## File Map

### Create

- `src/lib/missionAssessment.ts` — 미션 판정 결과의 기본값을 만드는 순수 함수.
- `src/features/strata-time-capsule/MissionHeader.tsx` — 앱 제목, 미션 진행, 업데이트 내역 진입점.
- `src/features/strata-time-capsule/MissionDialogs.tsx` — 리셋·업데이트 내역·순서 피드백 모달과 공통 키보드 동작.
- `src/features/strata-time-capsule/IntroScreen.tsx` — 미션 시작 화면.
- `src/features/strata-time-capsule/ObserveScreen.tsx` — 단면 관찰 화면.
- `src/features/strata-time-capsule/ClueScreen.tsx` — 화석 단서 화면과 최종 순서 진입.
- `src/styles/tokens.css` — 색상·간격·반경·모션·터치 토큰.
- `src/styles/base.css` — 전역 reset, 타이포그래피, 포커스, 공통 버튼.
- `src/styles/strata-components.css` — 단면·카드·슬롯·결과·모달 컴포넌트 스타일.
- `src/styles/responsive.css` — 640px 모바일, 768px 태블릿, reduced-motion 규칙.
- `README.md` — 실행·구조·Pages 경로·학습 흐름.
- `docs/TESTING.md` — 단위·통합·브라우저 QA 절차.
- `docs/DESIGN.md` — 시각적 원칙·상태·모션·접근성 토큰.
- `.github/workflows/test.yml` — push와 pull request에서 테스트하는 검증 workflow.

### Modify

- `src/types.ts` — 미션 판정 상태 타입, 사용하지 않는 `order-final` phase 제거.
- `src/lib/investigationState.ts` — 제출 판정 결과 저장과 미션 초기화.
- `src/features/strata-time-capsule/useStrataInvestigation.ts` — 판정 결과를 포함한 action 래퍼.
- `src/lib/strataValidation.ts` — 입력 중복·허용 순서·근거 결과의 표시용 보조 함수.
- `src/features/strata-time-capsule/StrataTimeCapsuleApp.tsx` — 화면 조합, 필수 근거 게이트, 회고 게이트, 단계 포커스, 상태 초기화.
- `src/features/strata-time-capsule/OrderingPanel.tsx` — 배치 후 선택 해제, 진행 상태와 핵심 버튼 강조.
- `src/features/strata-time-capsule/EventOrderPanel.tsx` — 사건 제출의 판정 상태 전달과 접근성 문구.
- `src/features/strata-time-capsule/HypothesisPanel.tsx` — 필수 근거 표시, 회고 입력 게이트, 설명 연결.
- `src/features/strata-time-capsule/ResultCard.tsx` — 성공을 과장하지 않는 판정 요약과 모호한 구간 설명.
- `src/features/strata-time-capsule/StrataDiagram.tsx` — 중복 낭독 제거, 고유 SVG id, 선택 상태, 단면 여백·라벨 개선.
- `src/features/strata-time-capsule/StratumCard.tsx` — 침식면 비활성 표시와 사용하지 않는 order label 정리.
- `src/features/strata-time-capsule/FossilCluePanel.tsx` — 열린 단서 문구와 설명 공개 흐름 개선.
- `src/lib/accessibilityLabels.ts` — 자연스러운 한국어 조사와 관계 문장.
- `src/main.tsx` — 사용자에게 복구 방법을 제공하는 error boundary.
- `src/index.css` — 새 스타일 파일을 import하는 얇은 entrypoint로 전환.
- `src/data/updateLog.ts` — 이번 개선 날짜와 핵심 변경 내역 기록.
- `vite.config.ts` — 저장소 이름 변경에 덜 취약한 Pages base 설정.
- `package.json` — `typecheck`, `test:ci`, `packageManager` 스크립트와 버전 명시.
- `.github/workflows/deploy.yml` — 배포 전에 테스트 실행.
- `test/investigationState.test.ts` — 판정 결과 저장·리셋 테스트.
- `test/strataValidation.test.ts` — 입력과 표시 결과 회귀 테스트.
- `test/appSmoke.test.tsx` — 필수 근거·회고·잘못된 사건 순서의 실제 흐름 테스트.
- `test/visualSnapshot.test.tsx` — 필수 근거 표시와 접근성 속성 테스트.
- `test/dataIntegrity.test.ts` — 화석·사건·허용 순서 데이터 무결성 강화.
- `test/resultCard.test.tsx` — 결과 판정 요약 컴포넌트 테스트.

---

### Task 1: 판정 계약과 상태머신을 먼저 고정

**Files:**

- Modify: `src/lib/missionAssessment.ts`
- Modify: `src/types.ts`
- Modify: `src/lib/investigationState.ts`
- Modify: `src/features/strata-time-capsule/useStrataInvestigation.ts`
- Modify: `src/lib/strataValidation.ts`
- Test: `test/investigationState.test.ts`
- Test: `test/strataValidation.test.ts`

**Interfaces:**

- `MissionAssessment`는 다음 네 결과를 가진다.

```ts
export type MissionAssessment = {
  firstOrder: OrderCheckResult | null;
  finalOrder: OrderCheckResult | null;
  reasons: ReasonCheckResult | null;
  eventOrder: OrderCheckResult | null;
};
```

- 상태 초기값은 `emptyMissionAssessment()`가 제공한다.
- `submit-first-order`는 `{ order, check }`를 저장한다.
- `submit-final-order`는 `{ order, reasons, orderCheck, reasonCheck }`를 저장한다.
- `submit-events`는 `{ eventOrder, check }`를 저장한다.
- 화면은 `checkOrder`와 `checkReasons`를 호출한 뒤 결과를 action으로 전달한다.

- [x] **Step 1: 판정 실패 테스트를 먼저 추가한다.**

  - 잘못된 사건 순서를 `submit-events`로 저장해도 `eventOrder`가 틀린 상태로 보존되는지 확인한다.
  - 최종 근거 판정 결과에 누락된 근거가 저장되는지 확인한다.
  - `reset`, `next-mission`, `restart-all`에서 네 판정 결과가 모두 `null`로 초기화되는지 확인한다.

- [x] **Step 2: 테스트를 실행해 새 테스트가 실패하는지 확인한다.**

```bash
bun run test -- test/investigationState.test.ts test/strataValidation.test.ts
```

Expected: 새 필드와 action 계약이 없어서 실패한다.

- [x] **Step 3: `MissionAssessment`와 action payload를 구현한다.**

  - `MissionPhase`에서 실제로 전이되지 않는 `order-final`을 제거한다.
  - `resetPerMission`이 `assessment: emptyMissionAssessment()`를 반환하게 한다.
  - 판정 함수는 UI를 import하지 않고 순수 함수로 유지한다.

- [x] **Step 4: 전용 테스트를 다시 실행한다.**

```bash
bun run test -- test/investigationState.test.ts test/strataValidation.test.ts
```

Expected: 해당 테스트가 모두 통과한다.

### Task 2: 제출 게이트와 결과 정직성 구현

**Files:**

- Create: `src/lib/missionAssessment.ts`
- Modify: `src/features/strata-time-capsule/StrataTimeCapsuleApp.tsx`
- Modify: `src/features/strata-time-capsule/HypothesisPanel.tsx`
- Modify: `src/features/strata-time-capsule/EventOrderPanel.tsx`
- Modify: `src/features/strata-time-capsule/ResultCard.tsx`
- Modify: `src/features/strata-time-capsule/OrderingPanel.tsx`
- Test: `test/appSmoke.test.tsx`
- Test: `test/visualSnapshot.test.tsx`
- Create: `test/resultCard.test.tsx`

**Behavior contract:**

- 1차 순서가 틀리면 기존처럼 피드백 모달을 보여 주고 계속할 수 있다. 단, `firstOrder.ok`는 `false`로 보존한다.
- 최종 순서가 틀리면 같은 방식으로 계속할 수 있다. 단, 결과 카드가 성공으로 표현되지 않는다.
- 최종 순서 제출은 `requiredReasonIds`를 모두 선택하기 전에는 진행되지 않는다. 누락된 근거의 한국어 이름을 `role="alert"`로 안내한다.
- 사건 순서가 틀려도 탐구 흐름은 계속되지만 `eventOrder.ok=false`를 저장하고 가설·결과 단계에서 다시 확인할 부분을 표시한다.
- 회고 문장은 공백만 입력한 경우 제출할 수 없다. 결과에는 실제 학생 입력만 보존한다.
- 네 가지 판정이 모두 `ok: true`이고 회고가 비어 있지 않을 때만 성공 문구를 표시한다.

- [x] **Step 1: 실패하는 통합 테스트를 추가한다.**

  - m0 최종 화면에서 근거를 선택하지 않으면 `사건 순서 제출`로 넘어가지 않는지 확인한다.
  - 사건 순서를 역순으로 제출한 뒤 결과에 “다시 살펴볼 부분”이 표시되는지 확인한다.
  - 회고가 공란이면 `결과 보기`가 disabled인지 확인한다.
  - 올바른 근거와 회고를 입력한 흐름만 성공 문구를 받는지 확인한다.

- [x] **Step 2: 현재 테스트를 실행해 실패를 확인한다.**

```bash
bun run test -- test/appSmoke.test.tsx test/visualSnapshot.test.tsx test/resultCard.test.tsx
```

- [x] **Step 3: `StrataTimeCapsuleApp`에 제출 헬퍼를 구현한다.**

  - `submitFinalOrderWithFeedback()`가 순서·근거를 순서대로 검사한다.
  - `REASON_BY_ID`로 누락된 근거의 화면 이름을 만든다.
  - `actions.submitFirstOrder`, `actions.submitFinalOrder`, `actions.submitEvents`에 판정 결과를 전달한다.
  - 단계가 바뀔 때 `selectedStratumId`, `selectedEventId`를 초기화한다.

- [x] **Step 4: `HypothesisPanel`에 필수 근거와 회고 게이트를 구현한다.**

  - `requiredReasonIds`를 prop으로 받고 필수 카드에는 “필수” 텍스트를 표시한다.
  - `aria-describedby`가 가리키는 설명은 `aria-hidden`이 아니어야 한다.
  - 회고 입력이 공백이면 제출 버튼을 비활성화하고 진행 안내를 표시한다.

- [x] **Step 5: `ResultCard`에 판정 요약을 구현한다.**

  - `층 순서`, `사건 순서`, `필수 근거`, `회고`를 각각 맞음·다시 확인 상태로 표시한다.
  - `hasAmbiguity`인 미션은 가능한 순서가 여러 개인 이유와 관련 층 이름을 표시한다.

- [x] **Step 6: 테스트를 실행해 녹색을 확인한다.**

```bash
bun run test -- test/appSmoke.test.tsx test/visualSnapshot.test.tsx test/resultCard.test.tsx
```

### Task 3: 접근성·단계 전환·모달 안정성 개선

**Files:**

- Create: `src/features/strata-time-capsule/MissionHeader.tsx`
- Create: `src/features/strata-time-capsule/MissionDialogs.tsx`
- Modify: `src/features/strata-time-capsule/StrataTimeCapsuleApp.tsx`
- Modify: `src/features/strata-time-capsule/StrataDiagram.tsx`
- Modify: `src/features/strata-time-capsule/FossilCluePanel.tsx`
- Modify: `src/lib/accessibilityLabels.ts`
- Modify: `src/main.tsx`
- Test: `test/appSmoke.test.tsx`
- Test: `test/visualSnapshot.test.tsx`

**Behavior contract:**

- SVG의 정적 설명과 선택 가능한 카드 목록을 보조기술이 모두 이해할 수 있어야 한다.
- 같은 화석을 시각적으로 반복할 수 있어도 보조기술에는 한 번만 노출한다.
- SVG title/description/pattern id는 `useId()` 기반으로 미션마다 고유하다.
- 선택 가능한 층에는 `aria-pressed`에 준하는 선택 상태가 노출된다.
- 모든 모달은 Escape, 포커스 순환, 닫힌 뒤 원래 버튼 복귀를 지원한다.
- phase heading이 바뀌면 해당 heading에 포커스가 이동하거나 `aria-live`로 전환이 안내된다.

- [x] **Step 1: 접근성 회귀 테스트를 추가한다.**

  - 화석 이름이 같은 단면에서 중복된 접근성 이름으로 노출되지 않는지 확인한다.
  - textarea의 `aria-describedby` 대상이 `aria-hidden`이 아닌지 확인한다.
  - 업데이트 모달에서 Escape로 닫히고 버튼으로 포커스가 복귀하는지 확인한다.

- [x] **Step 2: SVG와 라벨을 수정한다.**

  - `FossilIcon`의 보조 복사본에 `aria-hidden="true"`를 적용한다.
  - 정적 SVG 안의 interactive group 의존을 줄이고, 카드 목록과 역할이 일치하도록 한다.
  - `joinNames`를 자연스러운 한국어 조사 규칙으로 교체한다.
  - `연 단서`를 `열린 단서`로 수정한다.

- [x] **Step 3: 공통 모달과 error boundary를 구현한다.**

  - `MissionDialogs`가 `onClose`, `titleId`, `initialFocusRef`를 받는다.
  - `main.tsx`에는 오류 발생 시 “새로고침하거나 처음부터 다시 시작해 보세요” 화면을 제공한다.

- [x] **Step 4: 테스트를 실행한다.**

```bash
bun run test -- test/appSmoke.test.tsx test/visualSnapshot.test.tsx
```

### Task 4: 시각화와 UI 진행 신호 개선

**Files:**

- Modify: `src/features/strata-time-capsule/StrataDiagram.tsx`
- Modify: `src/features/strata-time-capsule/StratumCard.tsx`
- Modify: `src/features/strata-time-capsule/OrderingPanel.tsx`
- Modify: `src/features/strata-time-capsule/EventOrderPanel.tsx`
- Modify: `src/features/strata-time-capsule/FossilCluePanel.tsx`
- Modify: `src/index.css`
- Create: `src/styles/tokens.css`
- Create: `src/styles/base.css`
- Create: `src/styles/strata-components.css`
- Create: `src/styles/responsive.css`
- Test: `test/visualSnapshot.test.tsx`

**Visual thesis:** 흙·암석·종이 표본의 차분한 질감 위에, 파란 조사 행동과 황금색 진행 신호를 한 가지 행동 강조색으로 사용한다. 단면은 관찰의 중심이고 나머지 UI는 그 관찰을 보조한다.

**Interaction thesis:** 선택된 카드가 슬롯으로 이동할 때 선택 상태를 즉시 해제하고, 현재 단계의 다음 행동에만 짧은 `gi-pulse`를 준다. 모달은 부드럽게 나타나되 reduced-motion 환경에서는 정적인 상태로 유지한다.

- [x] **Step 1: 시각 회귀 기준을 정한다.**

  - m0, m2, m4, m5 단면에서 실제 콘텐츠가 단면 높이를 과도하게 남기지 않는지 확인한다.
  - 화석 하나가 의도하지 않은 중복 표본처럼 보이지 않는지 확인한다.
  - 침식면은 카드와 SVG에서 같은 “경계/기록 단절” 의미로 보이는지 확인한다.

- [x] **Step 2: 단면 여백과 화석 표현을 수정한다.**

  - 데이터 영역에 맞춘 내부 canvas 또는 명시적 “기록이 없는 공간” 라벨을 사용한다.
  - 장식용 중복 화석은 하나의 접근성 표현만 가진다.
  - 침식면 카드는 선택되지 않는 설명 항목으로 표시한다.

- [x] **Step 3: CSS를 토큰·기본·컴포넌트·반응형 파일로 나눈다.**

  - `src/index.css`는 네 개의 `@import`만 남긴다.
  - 기존 44px 터치, 색+패턴, 포커스, reduced-motion 규칙을 보존한다.
  - 768px 태블릿에서 단면과 측면이 겹치지 않도록 중간 breakpoint를 추가한다.

- [x] **Step 4: `gi-pulse`를 구현한다.**

```css
@keyframes gi-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgb(37 99 235 / 0); }
  50% { box-shadow: 0 0 0 6px rgb(37 99 235 / 0.18); }
}

.st-button--primary.st-button--next-step:not(:disabled) {
  animation: gi-pulse 1.8s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .st-button--primary.st-button--next-step:not(:disabled) {
    animation: none;
  }
}
```

  - 현재 단계의 핵심 버튼에만 `st-button--next-step`를 붙인다.

- [x] **Step 5: 테스트와 정적 확인을 실행한다.**

```bash
bun run test -- test/visualSnapshot.test.tsx
wc -l src/features/strata-time-capsule/*.tsx src/styles/*.css src/index.css
```

Expected: 수정한 소스 파일은 500줄 이하이고, reduced-motion 규칙과 `gi-pulse` 클래스가 존재한다.

### Task 5: 앱 구성과 문서를 현재 상태에 맞게 정리

**Files:**

- Modify: `src/features/strata-time-capsule/StrataTimeCapsuleApp.tsx`
- Create: `src/features/strata-time-capsule/IntroScreen.tsx`
- Create: `src/features/strata-time-capsule/ObserveScreen.tsx`
- Create: `src/features/strata-time-capsule/ClueScreen.tsx`
- Create: `README.md`
- Create: `docs/TESTING.md`
- Create: `docs/DESIGN.md`
- Modify: `2026-07-27-strata-time-capsule-mvp.md`
- Modify: `docs/superpowers/plans/2026-07-27-strata-time-capsule-implementation.md`
- Modify: `src/data/updateLog.ts`

- [x] **Step 1: App route 조합을 화면 컴포넌트로 이동한다.**

  - App에는 상태 연결, 단계 선택, 공통 다이얼로그만 남긴다.
  - 각 screen 컴포넌트는 데이터와 callback을 props로 받고 도메인 상태를 직접 import하지 않는다.
  - 모든 TSX 파일의 줄 수를 확인한다.

- [x] **Step 2: 문서를 작성한다.**

  - README에 `bun install`, `bun run dev`, `bun run test`, `bun run build`를 기록한다.
  - 학생 흐름을 `관찰 → 1차 순서 → 단서 → 최종 순서·근거 → 사건 → 회고 → 결과`로 설명한다.
  - 로컬 상태만 사용하며 새로고침 시 진행이 초기화된다는 점을 명시한다.
  - TESTING.md에 단위·통합·브라우저 확인 기준을 기록한다.
  - DESIGN.md에 `gi-pulse`, 44px, 색+패턴+텍스트, reduced-motion 기준을 기록한다.

- [x] **Step 3: 과거 계획 문서의 상태를 갱신한다.**

  - “구현 전·배포 전” 문구를 당시 계획의 역사적 상태로 명시한다.
  - 현재 구현과 검증 명령을 문서 상단에 연결한다.

- [x] **Step 4: 업데이트 내역에 이번 개선을 추가한다.**

  - 날짜는 `2026-08-22`로 기록한다.
  - 판정 연결, 접근성, 모바일 UI, 파일 구조 개선을 짧게 적는다.

### Task 6: CI·패키지 재현성과 안전성 보강

**Files:**

- Modify: `package.json`
- Modify: `vite.config.ts`
- Modify: `.github/workflows/deploy.yml`
- Create: `.github/workflows/test.yml`
- Test: `bun.lock`

- [x] **Step 1: 패키지 명령을 명시한다.**

  - `typecheck`: `tsc -b --pretty false`
  - `test:ci`: `vitest run --reporter=dot`
  - `packageManager`: 현재 확인한 Bun 버전을 기록한다.

- [x] **Step 2: PR 테스트 workflow를 추가한다.**

  - `push`와 `pull_request`에서 실행한다.
  - `oven-sh/setup-bun`, `bun install --frozen-lockfile`, `bun run typecheck`, `bun run test:ci`를 실행한다.

- [x] **Step 3: Pages 배포 workflow에 테스트를 추가한다.**

  - build job에서 typecheck와 test:ci를 build보다 먼저 실행한다.
  - 현재 `base` 경로가 `dist/index.html`에서 올바르게 `/strata-time-capsule/`로 생성되는지 빌드 후 확인한다.

- [x] **Step 4: 설정 검증을 실행한다.**

```bash
bun install --frozen-lockfile
bun run typecheck
bun run test:ci
bun run build
```

### Task 7: 전체 검증과 브라우저 회귀 QA

**Files:**

- Modify: 필요할 때만 실패한 소스·테스트 파일
- Create: `.gstack/qa-reports/qa-report-strata-time-capsule-2026-08-22.md` (QA 결과가 저장소에 남아야 하는 경우)

- [x] **Step 1: 전체 테스트와 빌드를 새로 실행한다.**

```bash
bun run test
bun run build
```

- [x] **Step 2: 실제 브라우저에서 다음 화면 크기를 확인한다.**

  - 375×812: 세로 흐름, 스크롤, 44px 조작 영역, 최종 화면 밀도
  - 768×1024: 태블릿 단면·측면 배치
  - 1280×720: 데스크톱 두 열과 빈 공간
  - 1440×900: 최대 폭과 중앙 정렬

- [x] **Step 3: 실제 학습 흐름을 확인한다.**

  - m0: 올바른 순서·필수 근거·회고로 성공 결과
  - m0: 역순 사건·근거 누락·회고 공란이 성공으로 오인되지 않음
  - m2: 허용된 두 순서가 모두 통과하고 모호한 구간이 표시됨
  - m4: 침식면이 층으로 배치되지 않고 사건 순서는 검증됨
  - m5: 마지막 결과에서 처음으로 돌아가기와 업데이트 내역이 작동함

- [x] **Step 4: 콘솔·키보드·모달을 확인한다.**

  - 브라우저 error/warn 0건
  - Tab으로 모든 핵심 버튼 탐색
  - Space/Enter로 SVG 선택
  - Escape로 모달 닫기
  - 모달 닫힌 뒤 원래 버튼으로 포커스 복귀

- [x] **Step 5: 최종 체크리스트를 문서와 대조한다.**

  - 승인된 P0/P1/P2 항목이 모두 구현되었는지 확인한다.
  - 테스트 수와 빌드 산출물을 실제 실행 결과로 기록한다.
  - 공개 URL·Actions run·커밋·푸시는 이번 범위 밖임을 보고서에 명시한다.

## Completion Criteria

- 사건 순서와 필수 근거가 더 이상 무조건 성공으로 처리되지 않는다.
- 회고가 공란인 결과를 성공 학습 결과로 표시하지 않는다.
- 단계 전환 뒤 이전 카드 선택 상태가 남지 않는다.
- SVG·모달·textarea가 키보드와 보조기술에 일관된 상태를 제공한다.
- 중요한 다음 단계 버튼에 `gi-pulse`가 적용되고 reduced-motion을 존중한다.
- 단면의 화석·침식면·빈 공간 의미가 학생에게 명확하다.
- App 및 CSS 책임 파일이 500줄 이하이다.
- README·TESTING·DESIGN과 업데이트 내역이 현재 구현 상태를 설명한다.
- `bun run typecheck`, `bun run test:ci`, `bun run build`가 최신 소스에서 통과한다.
- 브라우저에서 m0·m2·m4·m5 핵심 흐름과 375/768/1280/1440 화면을 확인한다.

## 완료 결과(2026-08-22)

아래 Task별 완료 결과를 추가했으며, 위 단계에 남아 있는 `Expected`와 예상 실패 기록은 당시 TDD 계획의 역사적 실행 의도로 보존합니다.

- **Task 1**: `MissionAssessment` 계약과 상태 전이·리셋 판정 보존을 구현하고, `src/lib/missionAssessment.ts`의 순수 초기화 함수를 상태머신에서 사용하도록 연결했습니다.
- **Task 2**: 1차·최종 순서, 필수 근거, 사건 순서, 회고 제출 게이트와 결과 판정 요약을 구현했습니다.
- **Task 3**: SVG·모달·오류 화면의 키보드/보조기술 지원과 단계 전환 포커스 처리를 구현했습니다.
- **Task 4**: 단면 시각화, 색·패턴·텍스트 병용, `gi-pulse`, 터치 영역, reduced-motion 규칙을 반영했습니다.
- **Task 5**: 화면 컴포넌트 분리, `README.md`, `docs/TESTING.md`, `docs/DESIGN.md`, 역사 문서 상단 상태 안내, 업데이트 로그를 반영했습니다.
- **Task 6**: `typecheck`·`test:ci` 명령, 테스트 workflow, 배포 전 검증 설정을 반영했습니다.
- **Task 7 브라우저 QA 실행 메모**: 375×812, 768×1024, 1280×720, 1440×900에서 확인했으며, m0·m2·m4·m5 핵심 흐름, 업데이트/확인 모달, Tab·Enter·Space·Escape 키보드 동작, 모달 닫힘 후 포커스 복귀, 브라우저 콘솔 error/warn 0건을 점검했습니다.
