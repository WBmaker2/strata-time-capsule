# 지층 시간 캡슐

초등 5~6학년 과학 수업에서 지층의 상대 연대를 관찰하고 복원해 보는 서버 없는 React SPA입니다. 정확한 연도나 절대 나이를 계산하지 않고, 지층과 지질 사건의 상대적인 형성 순서를 다룹니다.

## 실행

필요 환경은 Bun입니다. 현재 프로젝트의 `package.json`에 기록된 패키지 매니저 버전은 `bun@1.3.11`입니다.

```bash
bun install --frozen-lockfile
bun run dev
```

개발 서버가 출력한 로컬 주소를 브라우저에서 엽니다. 프로덕션 번들은 다음 명령으로 만들고, 결과를 로컬에서 확인할 때는 `bun run preview`를 사용합니다.

```bash
bun run build
bun run preview
```

## 검증 명령

현재 제공되는 명령은 다음과 같습니다.

```bash
bun run test       # Vitest 전체 테스트
bun run test:ci    # dot reporter를 사용하는 CI용 테스트
bun run typecheck  # TypeScript project references 검사
bun run test:watch # 감시 모드
```

`bun run build`는 TypeScript 빌드와 Vite 번들 생성을 함께 수행합니다. 각 명령의 실제 정의는 `package.json`을 기준으로 합니다.

## 학생 흐름

학생은 다음 순서로 한 미션을 탐구합니다.

`관찰 → 1차 순서 → 단서 → 최종 순서·근거 → 사건 → 회고 → 결과`

1. 단면의 위·아래 위치, 색, 무늬, 화석을 관찰합니다.
2. 단서를 열기 전에 오래된 층부터 1차 순서를 세웁니다.
3. 화석 참고 자료를 열고 최종 순서와 필수 근거를 선택합니다.
4. 지질 사건의 순서를 배치하고, 처음 생각과 바뀐 생각을 회고 문장으로 남깁니다.
5. 결과에서 순서·근거·사건·회고의 판정 상태를 확인합니다.

진행 상태는 React 메모리 상태에만 있으며 서버, 인증, 개인정보 수집, 외부 API를 사용하지 않습니다. 따라서 페이지를 새로고침하거나 앱을 다시 마운트하면 현재 진행은 초기 화면으로 돌아갑니다.

## 구조

- `src/types.ts`: 지층·화석·사건·미션 상태 타입
- `src/data/`: 정적 미션 데이터, 피드백 문구, 업데이트 내역
- `src/lib/`: 순수 판정 함수와 상태 전이 함수
- `src/features/strata-time-capsule/`: 상태 훅, 공통 패널, 화면 컴포넌트
- `src/styles/`: 디자인 토큰, 기본 규칙, 컴포넌트 규칙, 반응형 규칙
- `test/`: 순수 함수·상태 전이·React DOM 통합·접근성 회귀 테스트
- `docs/TESTING.md`: 자동 테스트와 브라우저 확인 절차
- `docs/DESIGN.md`: 학습 화면의 시각·상호작용·접근성 원칙

화면 전환과 상태 조합은 `StrataTimeCapsuleApp.tsx`가 담당하고, `IntroScreen.tsx`, `ObserveScreen.tsx`, `ClueScreen.tsx`를 비롯한 화면 컴포넌트는 전달받은 데이터와 콜백만 사용합니다.
