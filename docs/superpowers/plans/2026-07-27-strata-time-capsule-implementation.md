# 지층 시간 캡슐 구현 계획

> **현재 상태(2026-08-22)**: 이 문서는 당시의 역사적 설계·구현 계획으로 보존합니다. 현재 구현과 문서 기준은 `README.md`, `docs/TESTING.md`, `docs/DESIGN.md`, `docs/superpowers/plans/2026-08-22-strata-time-capsule-improvement-plan.md`입니다. 현재 검증 명령은 `bun run typecheck`, `bun run test:ci`, `bun run build`입니다.

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans 로 이 계획을 task별로 구현. 단계는 체크박스(`- [ ]`)로 추적.

**Goal:** 초등 5~6학년 과학용 "지층 시간 캡슐" — 가상 지층 단면을 관찰하고 단서(누중·화석·암맥·침식)로 상대 연대 순서를 복원하는 서버 없는 SPA.

**Architecture:** 명세서 14절의 구조 + 두 형제 앱(`food-web`, `graph-scale`)의 확립된 패턴. `src/types.ts`(단일 타입 소스) → `src/lib/`(순수 함수·테스트 대상, TDD 우선) → `src/data/`(정적 콘텐츠) → `src/features/strata-time-capsule/`(React 컴포넌트·훅). 단면은 라이브러리 없이 직접 SVG로 렌더링.

**Tech Stack:** React 18.3 + Vite 5.4 + TypeScript 5.6(strict) + Vitest 2.1 + jsdom, ESM, 의존성 최소, **bun** 패키지 매니저.

**참조:** 명세서 `2026-07-27-strata-time-capsule-mvp.md`. 코드 주석은 `사양서 N절` 형태로 명세 추적(형제 앱 규칙).

---

## 파일 구조 (명세서 14절 + 형제 앱 패턴)

```
strata-time-capsule/
├── index.html                       # <html lang="ko">, 한글 title/meta
├── package.json                     # bun, React18 + Vite5 + TS5.6 + Vitest2
├── vite.config.ts                   # @/* alias, react 플러그인, vitest 인라인(jsdom)
├── tsconfig.json                    # project references root (app + node)
├── tsconfig.app.json                # strict, @/* path, jsx: react-jsx
├── tsconfig.node.json
├── .gitignore
├── public/favicon.svg
├── src/
│   ├── main.tsx                     # createRoot, index.css import
│   ├── index.css                    # 전역 CSS + `st-` 접두사 디자인 토큰
│   ├── types.ts                     # 모든 도메인 타입 (사양서 7.2절)
│   ├── data/
│   │   ├── fossilClues.ts           # 화석 단서 카드
│   │   ├── geologicalEvents.ts      # 지질 사건 라벨
│   │   ├── strataCases.ts           # 6개 미션 단면 데이터 (사양서 9절)
│   │   ├── updateLog.ts             # 업데이트 내역 (사양서 18절)
│   │   └── feedbackRules.ts         # 피드백 문구 + 근거 템플릿 (사양서 10.3)
│   ├── lib/
│   │   ├── relativeDating.ts        # 순수: 위아래 순서, 암맥 겹침, 침식 분류 (사양서 5절)
│   │   ├── strataValidation.ts      # 순수: 순서/근거 판정 (사양서 10절)
│   │   ├── investigationState.ts    # 순수: 단계 전이 + 게이트 검증 (사양서 8, 11.2절)
│   │   └── accessibilityLabels.ts   # 순수: 위치 관계 aria 라벨 (사양서 12절)
│   └── features/strata-time-capsule/
│       ├── useStrataInvestigation.ts # 상태 관리 훅 (단계 게이트)
│       ├── StrataDiagram.tsx         # SVG 단면 렌더링
│       ├── StratumCard.tsx           # 층 카드 (터치 44px)
│       ├── FossilCluePanel.tsx       # 화석 단서 패널
│       ├── EventOrderPanel.tsx       # 사건 순서 패널
│       ├── HypothesisPanel.tsx       # 1차/최종 가설 패널
│       ├── ResultCard.tsx            # 결과 카드 (사양서 17절)
│       └── StrataTimeCapsuleApp.tsx  # 최상위 + 화면 전환
└── test/
    ├── relativeDating.test.ts        # 순서/암맥/침식 단위 검증 (사양서 15.1, 15.2)
    ├── strataValidation.test.ts      # 판정 단위 검증 (사양서 10, 15.2)
    ├── investigationState.test.ts    # 단계 전이·게이트 검증 (사양서 8, 11.2, 15.4)
    └── dataIntegrity.test.ts         # 콘텐츠 검증 (사양서 15.3)
```

**파일 책임 분리 원칙:** 단일 파일 500줄 이하(사양서 7.2, 14절). `lib/`는 React/DOM 의존성 없는 순수 함수. 데이터와 판정 로직 분리.

---

## 구현 단계

### Task 1: 프로젝트 스캐폴드

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.gitignore`, `public/favicon.svg`

- [ ] **Step 1: `package.json` 작성**

```json
{
  "name": "strata-time-capsule",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "description": "지층 시간 캡슐 - 초등 5~6학년 과학 지층 상대 연대 복원 교육용 웹앱 (서버 없는 SPA)",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.11",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: 나머지 설정 파일 작성**

`index.html` (`lang="ko"`, 한글 title):
```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="description" content="지층 시간 캡슐 - 지층 단면을 관찰하고 상대 연대 순서를 복원하는 과학 탐구 웹앱" />
    <title>지층 시간 캡슐</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`vite.config.ts` (alias + vitest 인라인, 형제 앱 graph-scale과 일치시키되 vitest.config.ts로 분리):
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
```

`vitest.config.ts` (jsdom 환경 - 컴포넌트 훅 테스트 지원):
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['test/**/*.test.{ts,tsx}'],
  },
});
```

`tsconfig.json` (project references):
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`tsconfig.app.json` (strict, alias, 사양서 따라 형제 앱 graph-scale과 동일):
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] },
    "types": ["vitest/globals", "jsdom"]
  },
  "include": ["src", "test"]
}
```

`tsconfig.node.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts", "vitest.config.ts"]
}
```

`.gitignore`: `node_modules`, `dist`, `.DS_Store`, `*.local`

`public/favicon.svg`: 단순 지층 아이콘 (가로 줄무늬 사각형).

- [ ] **Step 3: 의존성 설치**

Run: `bun install`
Expected: `node_modules` 생성, lockfile 생성.

- [ ] **Step 4: 빈 엔트리로 부팅 확인**

`src/main.tsx` (임시):
```tsx
import { createRoot } from 'react-dom/client';
createRoot(document.getElementById('root')!).render(<div>지층 시간 캡슐</div>);
```

Run: `bun run dev` → 브라우저에서 "지층 시간 캡슐" 표시 확인 → 중단.

---

### Task 2: 도메인 타입 (`src/types.ts`, TDD)

**Files:**
- Create: `src/types.ts`

사양서 7.2절의 자료 모델을 그대로 타입으로 옮긴다. 두 형제 앱 규칙대로 `type` 별칭 + 문자열 리터럴 유니온 + 판별 유니온. 각 필드에 한글 JSDoc.

- [ ] **Step 1: `src/types.ts` 작성 (사양서 7.2절)**

핵심 타입:
```ts
// 사양서 7.2절 자료 모델 계약. 화면 컴포넌트와 lib/ 순수 함수가 모두 참조.
export type StratumKind = 'layer' | 'intrusion' | 'erosionSurface';

// 사양서 5.2절: 변형 여부. 'undisturbed'|'tilted' 는 누중 원리 적용 가능, 'overturned'는 별도 조건, 'cut-away'는 침식.
export type StratumCondition = 'undisturbed' | 'tilted' | 'overturned' | 'cut-away';

// 사양서 5.3절: 화석은 비교 단서. reliability로 단서 강도 표시.
export type FossilReliability = 'supporting' | 'strong' | 'insufficient-alone';

export type FossilClue = {
  id: string;
  label: string;
  description: string;
  appearsIn: string[]; // stratum id 목록
  reliability: FossilReliability;
};

export type StratumPosition = { x: number; y: number; width: number; height: number };

export type Stratum = {
  id: string;
  name: string;
  kind: StratumKind;
  visualPattern: string; // CSS 클래스 또는 SVG 패턴 식별자
  colorVar: string; // CSS 커스텀 프로퍼티 (--st-layer-a 등) - 색 외에도 패턴·글자 병용(사양서 12절)
  fossilIds: string[];
  position: StratumPosition;
  condition: StratumCondition;
};

// 사양서 10.2절: 근거 종류. 판정에서 부분 인정 기준.
export type ReasonKind =
  | 'superposition'      // 누중 원리
  | 'fossil-match'       // 화석 비교
  | 'cross-cutting'      // 관입 관계
  | 'erosion-gap'        // 침식 구분
  | 'condition-check'    // 조건 인식(기울어짐·뒤집힘)
  | 'insufficient'       // 판단 보류
  ;

export type GeologicalEvent = {
  id: string;
  label: string;
  orderIndex: number; // 정답 상대 순서 (0 = 가장 오래)
  evidenceIds: string[]; // 관련 stratum/fossil id
  explanation: string;
  reasonKind: ReasonKind;
};

// 사양서 9절: 미션 단계. 튜토리얼(m0) + 5개 미션.
export type MissionPhase =
  | 'intro'          // 조사 안내
  | 'observe'        // 단면 관찰
  | 'order-first'    // 1차 순서 (단서 열기 전)
  | 'clues'          // 단서 보관소
  | 'order-final'    // 최종 순서 (단서 적용)
  | 'events'         // 사건 순서
  | 'hypothesis'     // 가설 비교·근거 문장
  | 'result'         // 결과 카드
  ;

// 사양서 10.1절: 허용된 순서는 ID 배열의 배열. 자료 부족 시 여러 정답 허용.
export type StrataCase = {
  id: string;
  title: string;
  brief: string; // 조사 안내
  strata: Stratum[];
  fossils: FossilClue[];
  events: GeologicalEvent[];
  requiredReasonIds: string[]; // 필수 근거 reason id (feedbackRules에 정의)
  acceptedOrders: string[][]; // stratum id 배열, 오래된→새로운 순
  acceptedEventOrders: string[][]; // event id 배열, 오래된→새로운 순
  hasAmbiguity: boolean; // 판단 보류 허용 구간 존재 (사양서 10.2 판단 보류)
  isTutorial: boolean;
};

// 사양서 17절: 결과 카드용. 1차/최종 비교 보존.
export type HypothesisEntry = {
  order: string[]; // stratum id 순서
  reasons: string[]; // 선택한 reason id
  note: string; // 학생 설명 문장
};

// 판정 결과 (사양서 10.1절). 사양서는 허용 순서 목록으로 판정 — 부분 점수 없음.
// hasAmbiguity 케이스는 acceptedOrders에 여러 순서를 넣어 처리(별도 partial 상태 불필요).
export type OrderCheckResult =
  | { ok: true }
  | { ok: false; reason: 'wrong-order' | 'incomplete' };

// 사양서 10.2절: 근거 판정 결과
export type ReasonCheckResult =
  | { ok: true; matched: string[]; missing: string[] }
  | { ok: false; matched: string[]; missing: string[]; surplus: string[] };
```

- [ ] **Step 2: 타입 체크**

Run: `bunx tsc --noEmit -p tsconfig.app.json`
Expected: 에러 없음 (타입만 있으므로).

---

### Task 3: 상대 연대 순수 로직 (`src/lib/relativeDating.ts`, TDD)

**Files:**
- Create: `test/relativeDating.test.ts`
- Create: `src/lib/relativeDating.ts`

사양서 5.1~5.5절 핵심 원리를 순수 함수로. **TDD: 테스트 먼저 작성 → 실패 확인 → 구현 → 통과.**

- [ ] **Step 1: 실패 테스트 작성 (사양서 15.1)**

`test/relativeDating.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import {
  inferVerticalOrder,
  canApplySuperposition,
  groupByFossil,
  strataCutByIntrusion,
  classifyAroundErosion,
} from '@/lib/relativeDating';
import type { Stratum, StrataCase } from '@/types';

const layer = (id: string, y: number, condition = 'undisturbed'): Stratum => ({
  id, name: id, kind: 'layer', visualPattern: 'p', colorVar: '--c', fossilIds: [],
  position: { x: 0, y, width: 100, height: 20 }, condition,
});

describe('canApplySuperposition (사양서 5.2, 15.1)', () => {
  it('변형되지 않은 층은 누중 원리 적용 가능', () => {
    expect(canApplySuperposition(layer('a', 0, 'undisturbed'))).toBe(true);
  });
  it('기울어진 층도 위아래 좌표로 판단 가능(뒤집히지 않음)', () => {
    expect(canApplySuperposition(layer('a', 0, 'tilted'))).toBe(true);
  });
  it('뒤집힌 층은 자동 적용 금지', () => {
    expect(canApplySuperposition(layer('a', 0, 'overturned'))).toBe(false);
  });
});

describe('inferVerticalOrder (사양서 5.2, 15.1)', () => {
  it('아래층(y 클수록)이 더 오래된 순서 반환', () => {
    const top = layer('top', 0);    // 위
    const mid = layer('mid', 20);
    const bot = layer('bot', 40);   // 아래 = 가장 오래
    expect(inferVerticalOrder([top, mid, bot])).toEqual(['bot', 'mid', 'top']);
  });
  it('뒤집힌 층이 섞이면 null 반환(자동 판단 불가)', () => {
    expect(inferVerticalOrder([layer('a', 0), layer('b', 20, 'overturned')])).toBeNull();
  });
});

describe('groupByFossil (사양서 5.3, 15.2)', () => {
  it('같은 화석을 가진 층끼리 묶음', () => {
    const strata = [
      { ...layer('a', 0), fossilIds: ['f1'] },
      { ...layer('b', 20), fossilIds: ['f1', 'f2'] },
      { ...layer('c', 40), fossilIds: ['f2'] },
    ] as Stratum[];
    const groups = groupByFossil(strata);
    expect(groups.f1).toEqual(['a', 'b']);
    expect(groups.f2).toEqual(['b', 'c']);
  });
});

// 사양서 5.4, 15.2: 암맥 관입 사건 판정
describe('strataCutByIntrusion (사양서 5.4, 15.2)', () => {
  it('암맥과 사각형이 겹치는 층을 모두 반환 (= 암맥보다 먼저 형성)', () => {
    const top = layer('top', 0);
    const mid = layer('mid', 20);
    const bot = layer('bot', 40);
    const intrusion: Stratum = {
      id: 'dike', name: '암맥', kind: 'intrusion', visualPattern: 'bright-line',
      colorVar: '--c-intrusion', fossilIds: [],
      position: { x: 40, y: 5, width: 8, height: 50 }, // 위아래로 두 층 관통
      condition: 'undisturbed',
    };
    // 암맥은 top, mid와 겹치지만 bot(40~60)과는 y 5~55 → 40<60 겹침 → 모두 겹침
    expect(strataCutByIntrusion(intrusion, [top, mid, bot])).toEqual(['top', 'mid', 'bot']);
  });
  it('암맥과 겹치지 않는 층은 제외', () => {
    const far = { ...layer('far', 0), position: { x: 90, y: 0, width: 10, height: 20 } };
    const intrusion: Stratum = {
      id: 'dike', name: '암맥', kind: 'intrusion', visualPattern: 'bright-line',
      colorVar: '--c-intrusion', fossilIds: [],
      position: { x: 0, y: 0, width: 8, height: 20 }, condition: 'undisturbed',
    };
    expect(strataCutByIntrusion(intrusion, [far])).toEqual([]);
  });
});

// 사양서 5.5, 15.2: 침식면 기준 위/아래 분류 (부정합)
describe('classifyAroundErosion (사양서 5.5, 15.2)', () => {
  it('침식면 아래층은 older(기존), 위층은 newer(새 퇴적)', () => {
    const erosion: Stratum = {
      id: 'erosion', name: '침식면', kind: 'erosionSurface', visualPattern: 'dashed',
      colorVar: '--c-erosion', fossilIds: [],
      position: { x: 0, y: 30, width: 100, height: 5 }, condition: 'cut-away',
    };
    const above = layer('new', 0);   // 위 = 새 퇴적
    const below = layer('old', 50);  // 아래 = 기존
    const result = classifyAroundErosion(erosion, [erosion, above, below]);
    expect(result.older).toEqual(['old']);
    expect(result.newer).toEqual(['new']);
  });
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `bunx vitest run test/relativeDating.test.ts`
Expected: FAIL (모듈 없음).

- [ ] **Step 3: 구현**

`src/lib/relativeDating.ts`:
```ts
// 사양서 5절 핵심 원리. 순수 함수 - React/DOM 의존 없음.
import type { Stratum, StratumCondition } from '@/types';

// 사양서 5.2: 변형되지 않거나 기울어지기만 한 층은 누중 원리 적용 가능.
// 뒤집힌(overturned) 층은 자동 적용 금지 - 별도 조건 필요.
export function canApplySuperposition(stratum: { condition: StratumCondition }): boolean {
  return stratum.condition === 'undisturbed' || stratum.condition === 'tilted';
}

// 사양서 5.2, 15.1: 아래층(y가 클수록 아래)이 더 오래된 순서 반환.
// 뒤집힌 층이 섞이면 null(자동 판단 불가).
export function inferVerticalOrder(strata: Stratum[]): string[] | null {
  const layers = strata.filter((s) => s.kind === 'layer');
  if (layers.some((s) => !canApplySuperposition(s))) return null;
  // y가 클수록 아래 = 더 오래됨. 내림차순 정렬.
  return [...layers]
    .sort((a, b) => b.position.y - a.position.y)
    .map((s) => s.id);
}

// 사양서 5.3, 15.2: 같은 화석 id를 가진 층끼리 묶어 비교 단서 제공.
export function groupByFossil(strata: Stratum[]): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const s of strata) {
    for (const fid of s.fossilIds) {
      (groups[fid] ??= []).push(s.id);
    }
  }
  return groups;
}

// 사양서 5.4, 15.2: 암맥(intrusion)은 가로지른 층보다 나중 사건.
// 암맥의 x/y 범위와 겹치는 층들을 반환(= 암맥보다 먼저 형성된 층).
export function strataCutByIntrusion(intrusion: Stratum, strata: Stratum[]): string[] {
  const ip = intrusion.position;
  return strata
    .filter((s) => s.kind === 'layer')
    .filter((s) => {
      const sp = s.position;
      // 사각형 겹침 검사
      return (
        ip.x < sp.x + sp.width && ip.x + ip.width > sp.x &&
        ip.y < sp.y + sp.height && ip.y + ip.height > sp.y
      );
    })
    .map((s) => s.id);
}

// 사양서 5.5, 15.2: 침식면(erosionSurface/cut-away) 아래에 새 층이 쌓이면 부정합.
// 침식면 위층은 침식 후 새 퇴적, 아래층은 침식 전 기존 층.
export function classifyAroundErosion(
  erosion: Stratum,
  strata: Stratum[]
): { older: string[]; newer: string[] } {
  const layers = strata.filter((s) => s.kind === 'layer');
  return {
    older: layers.filter((s) => s.position.y > erosion.position.y).map((s) => s.id), // 아래 = 기존(오래됨)
    newer: layers.filter((s) => s.position.y < erosion.position.y).map((s) => s.id), // 위 = 새 퇴적
  };
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `bunx vitest run test/relativeDating.test.ts`
Expected: PASS (모든 describe 통과).

---

### Task 4: 판정 순수 로직 (`src/lib/strataValidation.ts`, TDD)

**Files:**
- Create: `test/strataValidation.test.ts`
- Create: `src/lib/strataValidation.ts`

사양서 10절(순서·근거 판정, 부분 인정)을 순수 함수로.

- [ ] **Step 1: 실패 테스트 작성 (사양서 15.2, 15.3)**

`test/strataValidation.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { checkOrder, checkReasons, pickFeedback } from '@/lib/strataValidation';

describe('checkOrder (사양서 10.1)', () => {
  const accepted = [['old', 'mid', 'new']];
  it('허용 순서와 일치하면 통과', () => {
    expect(checkOrder(['old', 'mid', 'new'], accepted)).toEqual({ ok: true });
  });
  it('반대 순서는 wrong-order (부분 인정 없음)', () => {
    expect(checkOrder(['new', 'mid', 'old'], accepted)).toEqual({ ok: false, reason: 'wrong-order' });
  });
  it('불완전(원소 누락)은 incomplete', () => {
    expect(checkOrder(['old', 'mid'], accepted)).toEqual({ ok: false, reason: 'incomplete' });
  });
  it('hasAmbiguity: 허용 순서가 여러 개면 그 중 하나만 맞아도 통과', () => {
    const multi = [['old', 'mid', 'new'], ['old', 'new', 'mid']];
    expect(checkOrder(['old', 'new', 'mid'], multi)).toEqual({ ok: true });
    expect(checkOrder(['new', 'mid', 'old'], multi).ok).toBe(false);
  });
});

describe('checkReasons (사양서 10.2)', () => {
  const required = ['r-superposition', 'r-fossil'];
  it('필수 근거 모두 포함 시 통과', () => {
    expect(checkReasons(['r-superposition', 'r-fossil'], required)).toEqual({
      ok: true, matched: ['r-superposition', 'r-fossil'], missing: [],
    });
  });
  it('누락 시 missing 반환(부분 인정 아님)', () => {
    expect(checkReasons(['r-superposition'], required)).toEqual({
      ok: false, matched: ['r-superposition'], missing: ['r-fossil'], surplus: [],
    });
  });
});

describe('pickFeedback (사양서 10.3)', () => {
  it('위아래 반대 → 누중 원리 유도 문구', () => {
    const fb = pickFeedback({ type: 'order-wrong', condition: 'undisturbed' });
    expect(fb).toContain('뒤집히지');
  });
  it('연도 추정 시도 → 순서만 안내', () => {
    const fb = pickFeedback({ type: 'year-estimate' });
    expect(fb).toContain('연도');
  });
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `bunx vitest run test/strataValidation.test.ts` → FAIL.

- [ ] **Step 3: 구현**

`src/lib/strataValidation.ts`:
```ts
// 사양서 10절 판정 규칙. 순수 함수 - 데이터 기반 판정만.
import type { OrderCheckResult, ReasonCheckResult, StratumCondition } from '@/types';

// 사양서 10.1: 학생 순서가 acceptedOrders 중 하나와 ID 기준 일치하는지.
// 부분 점수 없음. 모호한 구간(hasAmbiguity)은 acceptedOrders에 여러 순서를 넣어 처리.
export function checkOrder(order: string[], acceptedOrders: string[][]): OrderCheckResult {
  if (acceptedOrders.length === 0) {
    return { ok: false, reason: 'incomplete' };
  }
  const expectedLen = acceptedOrders[0].length;
  if (order.length < expectedLen) {
    return { ok: false, reason: 'incomplete' };
  }
  const anyExact = acceptedOrders.some((acc) => sameArray(acc, order));
  return anyExact ? { ok: true } : { ok: false, reason: 'wrong-order' };
}

function sameArray(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// 사양서 10.2: 근거 판정. 부분 인정 - matched/missing/surplus.
export function checkReasons(selected: string[], required: string[]): ReasonCheckResult {
  const matched = selected.filter((r) => required.includes(r));
  const missing = required.filter((r) => !selected.includes(r));
  const surplus = selected.filter((r) => !required.includes(r));
  return missing.length === 0
    ? { ok: true, matched, missing: [] }
    : { ok: false, matched, missing, surplus };
}

// 사양서 10.3: 상황별 피드백 문구 선택. 낙인 없는 표현(사양서 12절).
export type FeedbackRequest =
  | { type: 'order-wrong'; condition: StratumCondition }
  | { type: 'year-estimate' }
  | { type: 'fossil-only-age' }
  | { type: 'intrusion-as-old-layer' }
  | { type: 'gap-as-new-layer' }
  | { type: 'reason-sufficient' };

export function pickFeedback(req: FeedbackRequest): string {
  switch (req.type) {
    case 'order-wrong':
      // 사양서 5.2, 10.3
      return req.condition === 'overturned'
        ? '이 단면은 뒤집혔을 수 있어요. 단면 조건을 먼저 확인해 보세요.'
        : '이 단면은 뒤집히지 않았어요. 아래층과 위층 중 먼저 생긴 층을 다시 찾아보세요.';
    case 'year-estimate':
      // 사양서 5.1, 10.3
      return '이 자료로 정확한 연도는 알 수 없어요. 먼저 생긴 순서만 말해 볼까요?';
    case 'fossil-only-age':
      // 사양서 5.3, 10.3
      return '같은 화석은 층을 비교하는 단서이지만, 정확한 나이를 직접 알려 주지는 않아요.';
    case 'intrusion-as-old-layer':
      // 사양서 5.4, 10.3
      return '암맥이 어느 층의 경계를 가로지르는지 확인해 보세요.';
    case 'gap-as-new-layer':
      // 사양서 5.5, 10.3
      return '빈 공간은 층이 없었다는 뜻이 아니라 기록이 끊겼을 수 있어요.';
    case 'reason-sufficient':
      return '층의 위치와 단서를 함께 사용해 순서를 설명했어요.';
  }
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `bunx vitest run test/strataValidation.test.ts` → PASS.

---

### Task 5: 접근성 라벨 (`src/lib/accessibilityLabels.ts`, TDD)

**Files:**
- Create: `src/lib/accessibilityLabels.ts` (테스트는 dataIntegrity에 통합 또는 별도)

사양서 12절: "B층, C층 아래에 있음" 같은 위치 관계 aria 라벨.

- [ ] **Step 1: 구현 (순수 함수, 사양서 12절)**

```ts
// 사양서 12절 접근성. 화면 낭독기가 위치 관계를 자연스럽게 읽도록.
import type { Stratum } from '@/types';

// "A층, B층과 C층 아래에 있음" 형태 라벨 생성.
export function positionLabel(target: Stratum, all: Stratum[]): string {
  const name = (id: string) => all.find((s) => s.id === id)?.name ?? id;
  const above = all
    .filter((s) => s.kind === 'layer' && s.position.y < target.position.y)
    .map((s) => name(s.id));
  const below = all
    .filter((s) => s.kind === 'layer' && s.position.y > target.position.y)
    .map((s) => name(s.id));
  const parts: string[] = [`${target.name}`];
  if (above.length) parts.push(`${joinNames(above)} 위에 있음`);
  if (below.length) parts.push(`${joinNames(below)} 아래에 있음`);
  return parts.join(', ');
}

function joinNames(names: string[]): string {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]}와(과) ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, 그리고 ${names.at(-1)}`;
}

// 사양서 11.3: 암맥 라벨
export function intrusionLabel(intrusion: Stratum): string {
  return `${intrusion.name}, 여러 층을 가로지름`;
}

// 사양서 11.3: 침식면 라벨
export function erosionLabel(erosion: Stratum): string {
  return `${erosion.name}, 기록이 끊긴 구간(빈 공간)`;
}
```

- [ ] **Step 2: 전체 lib 테스트 통과 확인**

Run: `bunx vitest run` → 모든 lib 테스트 PASS.

---

### Task 6: 피드백 데이터 (`src/data/feedbackRules.ts`)

**Files:**
- Create: `src/data/feedbackRules.ts`

사양서 10.2절 근거 카드 정의 + 5.1절 반복 안내문.

- [ ] **Step 1: 작성**

```ts
// 사양서 10.2절 근거 종류 + 5.1절 반복 안내문. 색 외에 아이콘·글자 병용(사양서 12절).
import type { ReasonKind } from '@/types';

export type ReasonCard = {
  id: string;
  kind: ReasonKind;
  label: string;       // 학생용 짧은 라벨
  icon: string;        // emoji (색 외 단서)
  description: string; // 언제 쓰는지
};

export const REASON_CARDS: ReasonCard[] = [
  { id: 'r-superposition', kind: 'superposition', label: '아래·위 위치', icon: '↕️',
    description: '변형되지 않은 단면에서 아래층이 더 먼저 형성되었음을 근거로 써요.' },
  { id: 'r-fossil', kind: 'fossil-match', label: '같은 화석', icon: '🦴',
    description: '같은 화석이 들어 있는 층끼리 비슷한 시기일 수 있음을 근거로 써요.' },
  { id: 'r-cross-cutting', kind: 'cross-cutting', label: '가로지름', icon: '⚡',
    description: '암맥이 층을 가로지르면 암맥이 더 나중임을 근거로 써요.' },
  { id: 'r-erosion', kind: 'erosion-gap', label: '깎임(빈틈)', icon: '📉',
    description: '잘린 부분은 기록이 끊긴 것이지 새 층이 아님을 근거로 써요.' },
  { id: 'r-condition', kind: 'condition-check', label: '단면 조건', icon: '🔍',
    description: '기울어짐·뒤집힘 여부를 먼저 확인했음을 근거로 써요.' },
  { id: 'r-insufficient', kind: 'insufficient', label: '판단 보류', icon: '🤔',
    description: '자료가 부족해 순서를 확정할 수 없는 구간임을 근거로 써요.' },
];

export const REASON_BY_ID: Record<string, ReasonCard> = Object.fromEntries(
  REASON_CARDS.map((r) => [r.id, r]),
);

// 사양서 5.1절 반복 안내문 - 상대 연대임을 강조.
export const RELATIVE_AGE_NOTICE =
  '이 앱에서 오래되었다는 말은 정확한 나이가 아니라 형성 순서가 앞선다는 뜻입니다.';

// 사양서 17절 결과 카드 "더 생각해 보기" 질문 템플릿
export const REFLECTION_PROMPTS = [
  '내가 처음에 세운 순서와 다른 점은 무엇인가요?',
  '어떤 단서가 내 생각을 바꾸게 했나요?',
  '자료가 부족해 확정할 수 없었던 구간은 어디인가요?',
];
```

---

### Task 6.5: 업데이트 내역 데이터 (`src/data/updateLog.ts`)

**Files:**
- Create: `src/data/updateLog.ts`

사양서 18절의 4행 표를 데이터로. Task 12 시작 화면의 "업데이트 내역" 버튼이 참조.

- [ ] **Step 1: 작성 (사양서 18절 전사)**

```ts
// 사양서 18절 업데이트 내역. 시작 화면 버튼이 표시.
export type UpdateEntry = { date: string; content: string };

export const UPDATE_LOG: UpdateEntry[] = [
  { date: '2026-07-27', content: '최초 MVP 설계: 지층 단면과 상대 연대 복원' },
  { date: '구현일', content: '세 층 훈련·화석 비교·암맥 사건 미션 추가' },
  { date: '개선일', content: '침식면과 판단 보류 선택 보강' },
  { date: '개선일', content: '모바일 단면 관찰과 키보드 접근성 개선' },
];
```

---

### Task 7: 화석·사건 데이터 (`src/data/fossilClues.ts`, `src/data/geologicalEvents.ts`)

**Files:**
- Create: `src/data/fossilClues.ts`, `src/data/geologicalEvents.ts`

사양서 7.1절 층 카드(화석 부분) + 사건 정의.

- [ ] **Step 1: 화석 단서 작성 (사양서 7.1)**

```ts
// 사양서 7.1, 5.3절 화석 단서. 모양·무늬·이름 함께(사양서 11.3).
import type { FossilClue } from '@/types';

export const FOSSIL_CLUES: FossilClue[] = [
  { id: 'f-trilobite', label: '삼엽충 화석', description: '둥근 몸이 여러 마디로 된 바다 생물.', reliability: 'supporting' },
  { id: 'f-shell', label: '조개 화석', description: '둥근 조개 껍데기 모양.', reliability: 'supporting' },
  { id: 'f-leaf', label: '식물 잎 화석', description: '잎맥이 선명한 식물 잎.', reliability: 'supporting' },
  { id: 'f-fish', label: '작은 물고기 화석', description: '지느러미가 있는 작은 물고기.', reliability: 'supporting' },
];

export const FOSSIL_BY_ID: Record<string, FossilClue> = Object.fromEntries(
  FOSSIL_CLUES.map((f) => [f.id, f]),
);
```

- [ ] **Step 2: 이벤트는 미션 데이터에 인라인으로 포함 (geologicalEvents.ts는 공통 이벤트 라벨만)**

```ts
// 사양서 5.4, 5.5절 사건 종류 라벨. 개별 미션의 이벤트는 strataCases.ts에 인라인.
export const EVENT_LABELS = {
  deposition: '퇴적(층이 쌓임)',
  erosion: '침식(층이 깎임)',
  intrusion: '관입(암맥이 지나감)',
  gap: '휴지(기록이 끊김)',
} as const;
```

---

### Task 8: 미션 데이터 (`src/data/strataCases.ts`)

**Files:**
- Create: `src/data/strataCases.ts`

사양서 9절의 6개 미션(m0~m5). 각 미션은 `StrataCase`. **가장 중요한 콘텐츠 — 과학 검수 기준(13절) 준수.**

- [ ] **Step 1: 6개 미션 작성 (사양서 9절)**

핵심 설계 (각 미션의 학습 목표 + 단서 + 정답):
- **m0 (튜토리얼)**: 수평 3층. 누중 원리만. `acceptedOrders: [['bottom','middle','top']]`. `requiredReasonIds: ['r-superposition']`.
- **m1 (세 층 복원)**: A/B/C 층, undisturbed. 누중 원리 첫 성공. `hasAmbiguity: false`.
- **m2 (화석 비교)**: 두 단면 나란히. 같은 화석으로 층 연결. 화석만으로 절대 나이 아님 경고. `hasAmbiguity: true`(화석만으로 일부 미확정).
- **m3 (암맥)**: 층 + 암맥. 사건 순서: 퇴적→관입. `requiredReasonIds: ['r-superposition','r-cross-cutting']`.
- **m4 (침식)**: cut-away 층 + 위 새 층. 사건: 퇴적→침식→휴지→새 퇴적. 판단 보류 허용. `hasAmbiguity: true`.
- **m5 (최종)**: 기울어진 층 + 2 화석 + 암맥 + 침식면. 모든 단서. 1차(단서 전)→최종(단서 후) 비교.

**정확한 position 좌표 체계:** `y`는 위에서 아래로 증가(0=맨 위). 층은 가로 전체 폭(width=100). 높이(height)는 층 두께.

데이터 파일 전체는 구현 단계에서 작성 (약 250줄 예상, 500줄 이하). 각 미션의 `acceptedOrders`는 사양서 10.1절대로 ID 기준, `hasAmbiguity`인 미션은 2개 이상 허용 순서 포함.

- [ ] **Step 2: 데이터 무결성 테스트 (사양서 15.3)**

`test/dataIntegrity.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { STRATA_CASES } from '@/data/strataCases';
import { FOSSIL_BY_ID } from '@/data/fossilClues';
import { REASON_BY_ID, RELATIVE_AGE_NOTICE } from '@/data/feedbackRules';

describe('콘텐츠 무결성 (사양서 15.3)', () => {
  it('미션은 정확히 6개(m0~m5)', () => {
    expect(STRATA_CASES).toHaveLength(6);
    expect(STRATA_CASES[0].isTutorial).toBe(true);
  });
  it('모든 미션 id 고유', () => {
    const ids = STRATA_CASES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('모든 화석 id가 단면에 존재하거나 참조 가능', () => {
    for (const c of STRATA_CASES) {
      for (const s of c.strata) {
        for (const fid of s.fossilIds) {
          expect(FOSSIL_BY_ID[fid] ?? c.fossils.find((f) => f.id === fid), `미션 ${c.id}의 화석 ${fid}`).toBeTruthy();
        }
      }
    }
  });
  it('requiredReasonIds가 모두 REASON_CARDS에 정의됨', () => {
    for (const c of STRATA_CASES) {
      for (const rid of c.requiredReasonIds) {
        expect(REASON_BY_ID[rid], `미션 ${c.id}의 근거 ${rid}`).toBeTruthy();
      }
    }
  });
  it('acceptedOrders 원소 수가 층(layer) 수와 일치', () => {
    for (const c of STRATA_CASES) {
      const layerCount = c.strata.filter((s) => s.kind === 'layer').length;
      for (const order of c.acceptedOrders) {
        expect(order.length, `미션 ${c.id}`).toBe(layerCount);
      }
    }
  });
  // 사양서 13절/19절: 역사·유물 탐구로 혼동할 문구 회피.
  // 주의: '연도'는 안내문("연도는 알 수 없어요")에 정당하게 쓰이므로 title에만 금지.
  // brief는 검사 제외.
  it('미션 제목에 유물·박물관·역사 연표 오혼용 단어 없음 (사양서 13, 19절)', () => {
    for (const c of STRATA_CASES) {
      expect(c.title).not.toMatch(/유물|박물관|연표|역사 사건/);
    }
  });
  it('상대 연대 안내문(RelativeAgeNotice)이 명세 5.1절 문구 포함', () => {
    // feedbackRules에서 export한 상수 확인
    expect(RELATIVE_AGE_NOTICE).toContain('형성 순서');
  });
});
```

- [ ] **Step 3: 테스트 실행 → 통과 확인**

Run: `bunx vitest run test/dataIntegrity.test.ts` → PASS (데이터 작성 후).

---

### Task 9: 상태 관리 훅 (`src/features/strata-time-capsule/useStrataInvestigation.ts`, TDD)

**Files:**
- Create: `src/features/strata-time-capsule/useStrataInvestigation.ts`
- Create: `test/useStrataInvestigation.test.ts`

사양서 8절 학습 흐름 + 11.2절 단계 게이트("단서 열기 전 결과 순서 숨김"). React `useState` 기반. jsdom 환경 훅 테스트.

- [ ] **Step 1: 순수 상태 전이 로직 — 실패 테스트 작성 (사양서 8, 11.2, 15.4)**

상태 전이를 순수 함수로 분리(`src/lib/investigationState.ts`)하여 DOM/React 없이 테스트. `@testing-library/react`는 의존성에 없으므로 이 방식이 형제 앱 graph-scale의 패턴.

`test/investigationState.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { createInitialState, transition } from '@/lib/investigationState';
import { STRATA_CASES } from '@/data/strataCases';

describe('investigationState 단계 전이 (사양서 8, 15.4)', () => {
  const base = () => createInitialState(STRATA_CASES);

  it('intro → observe → order-first 전이', () => {
    const s0 = base();
    const s1 = transition(s0, { type: 'observe' });
    expect(s1.phase).toBe('observe');
    const s2 = transition(s1, { type: 'finish-observe' });
    expect(s2.phase).toBe('order-first');
  });

  it('order-first 제출 후 clues 단계로 (1차 가설 보존)', () => {
    const s0 = transition(base(), { type: 'observe' });
    const s1 = transition(s0, { type: 'finish-observe' });
    const s2 = transition(s1, { type: 'submit-first-order', order: ['bot', 'mid', 'top'] });
    expect(s2.phase).toBe('clues');
    expect(s2.firstHypothesis.order).toEqual(['bot', 'mid', 'top']);
  });

  // 사양서 11.2: 단서 열기 전 결과 순서 숨김 — 게이트 검증
  it('게이트: 단서를 하나도 안 열면 order-final 제출 거부', () => {
    const s0 = transition(base(), { type: 'observe' });
    const s1 = transition(s0, { type: 'finish-observe' });
    const s2 = transition(s1, { type: 'submit-first-order', order: ['bot', 'mid', 'top'] });
    const res = transition(s2, { type: 'submit-final-order', order: ['bot', 'mid', 'top'] });
    // 단서 0개 → 거부, phase 유지
    expect(res.phase).toBe('clues');
  });

  it('게이트: 단서 1개 이상 열면 order-final 제출 허용', () => {
    const s0 = transition(base(), { type: 'observe' });
    const s1 = transition(s0, { type: 'finish-observe' });
    const s2 = transition(s1, { type: 'submit-first-order', order: ['bot', 'mid', 'top'] });
    const s3 = transition(s2, { type: 'open-clue', clueId: 'c1' });
    const s4 = transition(s3, { type: 'submit-final-order', order: ['bot', 'mid', 'top'], reasons: ['r-superposition'] });
    expect(s4.phase).toBe('events');
  });

  it('최종 결과에 1차·최종 가설 모두 보존 (사양서 9.m5, 17)', () => {
    let s = transition(base(), { type: 'observe' });
    s = transition(s, { type: 'finish-observe' });
    s = transition(s, { type: 'submit-first-order', order: ['bot', 'mid', 'top'] });
    s = transition(s, { type: 'open-clue', clueId: 'c1' });
    s = transition(s, { type: 'submit-final-order', order: ['mid', 'bot', 'top'], reasons: ['r-fossil'] });
    expect(s.firstHypothesis.order).toEqual(['bot', 'mid', 'top']);
    expect(s.finalHypothesis.order).toEqual(['mid', 'bot', 'top']);
  });
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `bunx vitest run test/investigationState.test.ts` → FAIL (모듈 없음).

- [ ] **Step 3: `src/lib/investigationState.ts` 구현**

상태 타입 `InvestigationState`(missionIndex, phase, firstHypothesis, finalHypothesis, selectedReasons, openedClues, eventOrder, hypothesisNote) + `createInitialState(cases)` + `transition(state, action): InvestigationState`. 게이트: `submit-final-order`은 `openedClues.length >= 1`일 때만 phase 변경(사양서 11.2). 순수 함수 — useReducer에서 호출.

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `bunx vitest run test/investigationState.test.ts` → PASS.

- [ ] **Step 5: `useStrataInvestigation.ts` 훅 작성 (얇은 래퍼)**

```ts
import { useReducer, useCallback, useMemo } from 'react';
import { createInitialState, transition } from '@/lib/investigationState';
import { STRATA_CASES } from '@/data/strataCases';
// reducer = (s, a) => transition(s, a); 액션들을 useCallback 래핑해 반환.
// currentCase = STRATA_CASES[state.missionIndex]
```
훅 자체는 전이 로직이 없으므로 별도 테스트 불필요(전이는 investigationState.test.ts가 커버).

---

### Task 10: UI 컴포넌트 — 리프 (`StrataDiagram`, `StratumCard`)

**Files:**
- Create: `src/features/strata-time-capsule/StrataDiagram.tsx`, `StratumCard.tsx`

사양서 11.3절 시각 언어 + 12절 접근성. SVG 직접 렌더링(라이브러리 없음, 형제 앱 graph-scale 패턴).

- [ ] **Step 1: `StrataDiagram.tsx`**

SVG로 단면 렌더링. 각 층은 `<rect>` + `visualPattern` 패턴 + `colorVar`. 암맥은 세로 `<rect>` 밝은 선. 침식면은 점선 경계 + 빈 영역. `role="img"` + `<title>`/`<desc>` (aria). 확대는 `viewBox` 조정 (단위 표시 안 함, 사양서 11.2). `aria-labelledby`로 positionLabel 연결.

- [ ] **Step 2: `StratumCard.tsx`**

층 카드. 터치 영역 ≥44px. 선택 시 `aria-pressed`. 색(`colorVar`) + 무늬 아이콘 + 이름 + "먼저 형성/나중 형성" 텍스트(사양서 11.3). 키보드 선택 가능.

---

### Task 11: UI 컴포넌트 — 패널 (`FossilCluePanel`, `EventOrderPanel`, `HypothesisPanel`)

**Files:**
- Create: 해당 3개 패널

- [ ] **Step 1: `FossilCluePanel.tsx`** (사양서 9.m2, 11.1 단서 보관소)
화석 카드 나열. "같은 화석이 어떤 비교를 돕는가" 선택지. 화석만으로 절대 나이 아님 경고 카드.

- [ ] **Step 2: `EventOrderPanel.tsx`** (사양서 9.m3/m4, 11.1 사건 순서)
퇴적·침식·관입 카드 배열. 드래그 대신 클릭→위치 선택(사양서 11.2). 되돌리기 버튼.

- [ ] **Step 3: `HypothesisPanel.tsx`** (사양서 8절, 9.m5)
1차 생각(단서 전) 표시 → 최종 순서 배열 → 근거 카드 다중 선택 → "나는 ___ 단서 때문에 ___의 순서를 ___에서 ___로 바꾸었습니다" 문장 완성(사양서 9.m5).

---

### Task 12: 결과 카드 + 최상위 앱

**Files:**
- Create: `src/features/strata-time-capsule/ResultCard.tsx`, `StrataTimeCapsuleApp.tsx`

- [ ] **Step 1: `ResultCard.tsx`** (사양서 17절)
복원 순서, 사용 단서, 1차 vs 최종 차이, 판단 보류 구간, "더 생각해 보기" 질문. 텍스트 복사 버튼(클립보드 API). 개인정보 저장 없음.

- [ ] **Step 2: `StrataTimeCapsuleApp.tsx`** (사양서 11.1)
시작 화면(제목, 조사 안내, RELATIVE_AGE_NOTICE, 업데이트 내역 버튼) → phase별 화면 전환 → 미션 이동. `useStrataInvestigation` 사용. 모바일 세로 레이아웃(사양서 12절). `업데이트 내역` 모달은 `UPDATE_LOG`(`src/data/updateLog.ts`, 사양서 18절) 렌더링.

---

### Task 13: 스타일 (`src/index.css`)

**Files:**
- Create: `src/index.css`

- [ ] **Step 1: 작성**

`st-` 접두사 전역 CSS. CSS 커스텀 프로퍼티로 색 토큰. 사양서 11.3(오래됨/새로움 표시 색+텍스트), 12절(44px, 모션 줄이기 `prefers-reduced-motion`, `.st-sr-only`). 다크모드 불필요(MVP). 반응형: 좁은 화면은 세로 스택.

---

### Task 14: 엔트리 + 전체 검증

**Files:**
- Modify: `src/main.tsx`, Create: `test/smoke` 검증

- [ ] **Step 1: `main.tsx` 완성** — `createRoot`, `<StrataTimeCapsuleApp/>`, `index.css` import.

- [ ] **Step 2: 빌드 확인**

Run: `bun run build` (tsc + vite build) → 에러 없음.

- [ ] **Step 3: 전체 테스트**

Run: `bun run test` → 모든 테스트 PASS.

- [ ] **Step 4: 브라우저 스모크 (사양서 15.4)**

`bun run dev` 후 웹앱 스킬로: 시작→관찰→순서→단서→사건→결과 흐름, 되돌리기, 키보드 포커스, 업데이트 내역 열기/닫기, 새로고침 후 초기화 확인.

- [ ] **Step 5: 완료 조건 점검 (사양서 19절 12항목)**

체크리스트 대조. 파일 500줄 이하 확인 (`wc -l src/**/*.ts src/**/*.tsx`).

---

## 테스트 전략 요약 (사양서 15절)
- **15.1 순서 단위**: `relativeDating.test.ts` — 누중 원리, 기울어짐, 뒤집힘, 위아래 ID 순서.
- **15.2 단서 단위**: `relativeDating.test.ts`(암맥 겹침→나중 사건, 침식 위/아래 분류) + `strataValidation.test.ts`(순서 판정, 근거 부분 인정, 피드백 선택, 판단 보류 via acceptedOrders 다중).
- **15.3 콘텐츠**: `dataIntegrity.test.ts` — 미션 수(6), id 고유, 정답·근거 일치, 오혼용 문구 없음, 상대 연대 안내문 포함.
- **15.4 UI 스모크**: 브라우저 수동(전 흐름·키보드·되돌리기·업데이트 내역·새로고침) + `investigationState.test.ts`(단계 전이·게이트).

## 품질 게이트 (사양서 19절)
- 서버 없이 6개 미션 실행 ✓
- 상대/절대 연대 구분 안내 ✓ (RELATIVE_AGE_NOTICE)
- 판단 보류 가능 ✓ (m2, m4, m5)
- 1차/최종 가설 결과 카드 보존 ✓
- 색 의존 없음(패턴+텍스트) ✓
- 44px/키보드/모바일 ✓
- 업데이트 내역 ✓
- 파일 500줄 이하 ✓
- 과학 검수 (데이터 검토 단계) ✓
