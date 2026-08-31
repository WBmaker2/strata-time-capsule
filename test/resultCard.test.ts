import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { STRATA_CASES } from '@/data/strataCases';
import { ResultCard } from '@/features/strata-time-capsule/ResultCard';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;

function mountResult(props: React.ComponentProps<typeof ResultCard>): HTMLElement {
  const container = document.createElement('div');
  document.body.replaceChildren(container);
  root = createRoot(container);
  act(() => root?.render(createElement(ResultCard, props)));
  return container;
}

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.replaceChildren();
});

describe('ResultCard 판정 표시', () => {
  it('네 판정과 회고가 모두 통과하면 성공 문구를 표시', () => {
    const currentCase = STRATA_CASES[0];
    const container = mountResult({
      currentCase,
      firstHypothesis: {
        order: ['m0-bottom', 'm0-middle', 'm0-top'],
        reasons: [],
        note: '',
      },
      finalHypothesis: {
        order: ['m0-bottom', 'm0-middle', 'm0-top'],
        reasons: ['r-superposition'],
        note: '',
      },
      eventOrder: ['m0-dep-bottom', 'm0-dep-middle', 'm0-dep-top'],
      openedClues: ['f-trilobite'],
      hypothesisNote: '아래층이 먼저 형성되었기 때문에 이 순서로 정했어요.',
      assessment: {
        firstOrder: { ok: true },
        finalOrder: { ok: true },
        reasons: { ok: true, matched: ['r-superposition'], missing: [] },
        eventOrder: { ok: true },
      },
      onNext: () => {},
      isLastMission: false,
    });

    expect(container.textContent).toContain('모든 판정을 통과');
    expect(container.textContent).toContain('멋지게 해냈어요');
    expect(container.textContent).not.toContain('다시 살펴볼 부분:');
  });

  it('판정이 실패하면 실패한 항목과 모호한 순서 안내를 표시', () => {
    const currentCase = STRATA_CASES[2];
    const container = mountResult({
      currentCase,
      firstHypothesis: null,
      finalHypothesis: { order: [], reasons: [], note: '' },
      eventOrder: [],
      openedClues: [],
      hypothesisNote: ' ',
      assessment: {
        firstOrder: { ok: false, reason: 'wrong-order' },
        finalOrder: { ok: false, reason: 'wrong-order' },
        reasons: { ok: false, matched: [], missing: ['r-superposition'], surplus: [] },
        eventOrder: { ok: false, reason: 'wrong-order' },
      },
      onNext: () => {},
      isLastMission: false,
    });

    expect(container.textContent).toContain('다시 살펴볼 부분');
    expect(container.textContent).toContain('1차 층 순서');
    expect(container.textContent).toContain('최종 층 순서');
    expect(container.textContent).toContain('필수 근거');
    expect(container.textContent).toContain('사건 순서');
    expect(container.textContent).toContain('생각 정리 문장');
    expect(container.textContent).toContain('여러 순서가 모두 가능한 구간');
  });
});
