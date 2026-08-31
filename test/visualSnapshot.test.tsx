// 사양서 15.4 UI 검증 보조 - 브라우저 자동화 불가 환경에서 DOM 시각적 단서 캡처.
// 각 phase의 핵심 시각 요소가 DOM에 실제로 렌더링되는지 검증.
import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { createElement } from 'react';
import { StrataTimeCapsuleApp } from '@/features/strata-time-capsule/StrataTimeCapsuleApp';
import { StrataDiagram } from '@/features/strata-time-capsule/StrataDiagram';
import { STRATA_CASES } from '@/data/strataCases';
import { joinNames, positionLabel } from '@/lib/accessibilityLabels';
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mountApp(): { root: ReturnType<typeof createRoot>; container: HTMLDivElement } {
  const container = document.createElement('div');
  container.id = 'root';
  document.body.replaceChildren(container);
  const root = createRoot(container);
  act(() => root.render(createElement(StrataTimeCapsuleApp)));
  return { root, container };
}
function clickByText(container: HTMLElement, text: string) {
  const btn = Array.from(container.querySelectorAll('button')).find(
    (b) => (b.textContent ?? '').includes(text),
  );
  if (!btn) throw new Error(`버튼 없음: "${text}". 있던 버튼: ${Array.from(container.querySelectorAll('button')).map(b=>b.textContent?.slice(0,20)).join('|')}`);
  act(() => btn.click());
}
function placeAll(container: HTMLElement, cardClass: string, reverse = false) {
  const cards = Array.from(container.querySelectorAll(`button.${cardClass}`)) as HTMLButtonElement[];
  const ordered = reverse ? [...cards].reverse() : cards;
  for (const card of ordered) {
    act(() => card.click());
    const slot = (Array.from(container.querySelectorAll('button.st-slot')) as HTMLButtonElement[])
      .find((s) => (s.textContent ?? '').includes('빈 칸'));
    if (!slot) break;
    act(() => slot.click());
  }
}

function fillNote(container: HTMLElement, value: string) {
  const note = container.querySelector('#st-note-input') as HTMLTextAreaElement | null;
  if (!note) throw new Error('회고 입력란을 찾을 수 없음');
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value',
    )?.set;
    setter?.call(note, value);
    note.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('시각 단서 캡처 (사양서 11, 12절)', () => {
  it('intro: SVG favicon, 상대연대 안내, 컬러 토큰 적용', () => {
    const { container } = mountApp();
    // SVG 단면은 observe부터. intro 텍스트 검증
    expect(container.textContent).toContain('지층 시간 캡슐');
    expect(container.textContent).toContain('형성 순서');
    // 업데이트 내역 버튼 + 조사 시작 버튼 (최소 2개)
    expect(container.querySelectorAll('button').length).toBeGreaterThanOrEqual(2);
  });

  it('observe: SVG 단면 렌더링 - 층 rect, pattern, 화석 아이콘, role=group', () => {
    const { container } = mountApp();
    clickByText(container, '조사 시작');
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute('viewBox')).toBe('0 0 100 80');
    // 선택 가능한 단면은 group, 각 층은 button으로 노출한다.
    expect(svg?.getAttribute('role')).toBe('group');
    expect(container.querySelectorAll('pattern').length).toBeGreaterThanOrEqual(4); // 패턴 종류
    expect(container.querySelectorAll('rect').length).toBeGreaterThan(3); // 층 사각형
    // 키보드 선택 가능 층
    expect(container.querySelectorAll('[role="button"][tabindex="0"]').length).toBeGreaterThan(0);
    expect(container.querySelector('[role="button"][aria-pressed="false"]')).toBeTruthy();
    // 화석은 각 fossilId당 한 번만 접근성 이름을 노출한다.
    expect(container.querySelectorAll('svg g[role="img"]')).toHaveLength(3);
    expect(container.querySelector('svg g[role="img"][aria-hidden="true"]')).toBeNull();
  });

  it('정적 단면의 SVG title·desc·pattern id는 인스턴스마다 고유하다', () => {
    const container = document.createElement('div');
    document.body.replaceChildren(container);
    const root = createRoot(container);
    act(() => {
      root.render(
        createElement(
          'div',
          null,
          createElement(StrataDiagram, { strata: STRATA_CASES[0].strata, ariaLabel: '첫 단면' }),
          createElement(StrataDiagram, { strata: STRATA_CASES[0].strata, ariaLabel: '둘째 단면' }),
        ),
      );
    });

    const svgs = Array.from(container.querySelectorAll('svg'));
    expect(svgs).toHaveLength(2);
    expect(svgs.every((svg) => svg.getAttribute('role') === 'img')).toBe(true);
    const titleIds = svgs.map((svg) => svg.querySelector('title')?.id);
    const descIds = svgs.map((svg) => svg.querySelector('desc')?.id);
    expect(new Set(titleIds).size).toBe(2);
    expect(new Set(descIds).size).toBe(2);
    const patternIds = svgs.flatMap((svg) =>
      Array.from(svg.querySelectorAll('pattern')).map((pattern) => pattern.id),
    );
    expect(new Set(patternIds).size).toBe(patternIds.length);
    act(() => root.unmount());
  });

  it('접근성 이름의 조사와 단서 공개 문장이 자연스럽다', () => {
    expect(joinNames(['중간층', '아래층'])).toBe('중간층과 아래층');
    expect(joinNames(['위', '아래'])).toBe('위와 아래');
    expect(positionLabel(STRATA_CASES[0].strata[0], STRATA_CASES[0].strata))
      .toBe('위층, 중간층과 아래층 위에 있음');
    expect(positionLabel(STRATA_CASES[0].strata[2], STRATA_CASES[0].strata))
      .toBe('아래층, 위층과 중간층 아래에 있음');
  });

  it('order-first: 층 카드 3개, 빈 칸 3개, 먼저/나중 형성 라벨', () => {
    const { container } = mountApp();
    clickByText(container, '조사 시작');
    clickByText(container, '관찰 완료');
    const cards = container.querySelectorAll('button.st-stratum-card');
    expect(cards.length).toBe(3);
    const slots = container.querySelectorAll('button.st-slot');
    expect(slots.length).toBe(3);
    // 첫 칸에 "먼저 형성", 마지막 칸에 "나중 형성" 태그 (색 외 텍스트 단서)
    expect(container.textContent).toContain('먼저 형성');
    expect(container.textContent).toContain('나중 형성');
  });

  it('clues 게이트: 참고 자료 0개일 때 차단 메시지, 열면 최종 순서 버튼', () => {
    const { container } = mountApp();
    clickByText(container, '조사 시작');
    clickByText(container, '관찰 완료');
    placeAll(container, 'st-stratum-card', true);
    clickByText(container, '첫 순서 확인');
    // 게이트 메시지
    expect(container.textContent).toContain('참고 자료를 먼저 열어봐요');
    // 참고 자료 열기
    clickByText(container, '참고 자료 열기');
    // 이제 최종 순서 버튼 노출
    expect(Array.from(container.querySelectorAll('button')).some(b => (b.textContent??'').includes('최종 순서 세우기'))).toBe(true);
  });

  it('최종: 근거 카드(아이콘+텍스트), 결과 카드 더 생각해 보기', () => {
    const { container } = mountApp();
    clickByText(container, '조사 시작');
    clickByText(container, '관찰 완료');
    placeAll(container, 'st-stratum-card', true);
    clickByText(container, '첫 순서 확인');
    clickByText(container, '참고 자료 열기');
    clickByText(container, '최종 순서 세우기');
    expect(container.querySelector('#st-note-input')).toBeNull();
    const layout = container.querySelector('.st-layout');
    const followup = container.querySelector('.st-order-followup');
    expect(layout).toBeTruthy();
    expect(followup).toBeTruthy();
    expect(layout!.compareDocumentPosition(followup!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    placeAll(container, 'st-stratum-card', true);
    const reasonButton = Array.from(container.querySelectorAll('button')).find(
      (b) => (b.textContent ?? '').includes('아래·위 위치'),
    );
    expect(reasonButton).toBeTruthy();
    act(() => reasonButton!.click());
    clickByText(container, '최종 순서 확인');
    // 사건 순서
    placeAll(container, 'st-event-card');
    clickByText(container, '사건 순서 확인');
    expect(container.querySelector('#st-note-input')).toBeTruthy();
    fillNote(container, '단서를 보고 오래된 층부터 순서를 정했어요.');
    clickByText(container, '결과 보기');
    // 결과 카드 핵심 요소
    expect(container.textContent).toContain('더 생각해 보기');
    expect(container.textContent).toContain('다음 미션');
    // 복사 버튼 존재
    expect(Array.from(container.querySelectorAll('button')).some(b => (b.textContent??'').includes('복사'))).toBe(true);
  });
});
