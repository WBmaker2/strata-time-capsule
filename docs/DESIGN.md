# 화면 설계와 컴포넌트 구조

## 학습 화면 원칙

이 앱의 중심은 지층 단면을 관찰하고 근거를 사용해 상대 순서를 세우는 경험입니다. 화면은 한국어 초등 5~6학년 학습자가 짧은 문장으로 다음 행동을 이해하도록 구성합니다.

- 지층은 색만으로 구분하지 않고 색·패턴·이름·텍스트 설명을 함께 제공합니다.
- 파란색 계열은 조사와 선택 행동, 황금색 계열은 현재 진행해야 할 핵심 행동을 나타냅니다.
- 중요한 다음 단계 버튼에는 `st-button--next-step`을 붙이고 `gi-pulse` 아우라 애니메이션을 적용합니다.
- 주요 조작 대상은 `--st-touch: 44px` 토큰을 기준으로 하며 키보드 포커스 표시를 제공합니다.
- `prefers-reduced-motion: reduce` 환경에서는 진행 애니메이션을 끕니다.

관련 규칙은 `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/strata-components.css`, `src/styles/responsive.css`에 나뉘어 있습니다.

## 화면 책임

`StrataTimeCapsuleApp.tsx`는 상태 훅을 연결하고, 판정 함수를 호출하며, 현재 미션 단계에 맞는 화면과 공통 다이얼로그를 조합합니다. 화면 컴포넌트는 도메인 상태 저장소를 직접 읽지 않고 props로 받은 데이터와 콜백만 사용합니다.

- `IntroScreen.tsx`: 미션 제목·상대 연대 안내·조사 시작
- `ObserveScreen.tsx`: 단면 SVG와 층 카드 관찰
- `FirstOrderScreen.tsx`: 단서 전 1차 층 순서
- `ClueScreen.tsx`: 참고 자료 열기와 최종 순서·근거 선택
- `EventsScreen.tsx`: 지질 사건 순서
- `HypothesisScreen.tsx`: 처음 생각·최종 생각 비교와 회고
- `ResultScreen.tsx`: 판정 요약, 다음 미션, 처음으로 돌아가기
- `MissionHeader.tsx`, `MissionDialogs.tsx`: 공통 진행 헤더와 확인·업데이트·피드백 모달

순서·근거·사건 판정은 `src/lib/strataValidation.ts`와 `src/lib/investigationState.ts`가 담당합니다. 화면은 판정 결과를 액션으로 전달하고, 결과 화면은 저장된 상태를 정직하게 표시합니다.

## 상태와 접근성

진행 상태는 서버나 브라우저 저장소에 기록하지 않습니다. 새로고침은 초기 미션 화면으로 복귀하는 동작입니다. 모달은 Escape, 포커스 순환, 닫힌 뒤 호출 버튼으로의 포커스 복귀를 지원합니다. SVG 단면은 설명 텍스트와 키보드로 선택할 수 있는 층 역할을 함께 제공하며, 카드에는 패턴과 텍스트 이름을 중복으로 제공합니다.

새 화면이나 상호작용을 추가할 때는 기존 한국어 문구, 44px 터치 기준, 색 비의존 표현, reduced-motion 규칙을 함께 확인합니다.
