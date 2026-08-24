// 사양서 15.4절 UI 스모크 - 헤드리스(jsdom) 통합 검증.
// 브라우저 자동화 대신 React DOM에 실제 마운트하여 핵심 흐름·게이트·접근성을 검증.
import { describe, it, expect, beforeEach } from 'vitest';
// act() 경고 제거: 이 환경이 act 환경임을 React에 알림.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { createElement } from 'react';
import { StrataTimeCapsuleApp } from '@/features/strata-time-capsule/StrataTimeCapsuleApp';

// 사양서 15.4: 각 테스트는 깨끗한 DOM에서 시작.
let container: HTMLDivElement;
let root: Root;

function mount() {
  container = document.createElement('div');
  container.id = 'root';
  document.body.replaceChildren(container);
  root = createRoot(container);
  act(() => {
    root.render(createElement(StrataTimeCapsuleApp));
  });
}

function unmount() {
  act(() => {
    root.unmount();
  });
  document.body.replaceChildren();
}

// 텍스트(문자열 포함 매칭) 또는 정규식으로 버튼 찾기.
function findButton(text: string | RegExp): HTMLButtonElement | undefined {
  const buttons = Array.from(container.querySelectorAll('button'));
  return buttons.find((b) => {
    const t = b.textContent ?? '';
    return typeof text === 'string' ? t.includes(text) : text.test(t);
  });
}

function clickButton(text: string) {
  const btn = findButton(text);
  if (!btn) throw new Error(`버튼을 찾을 수 없음: "${text}"`);
  act(() => {
    btn.click();
  });
}

// "빈 칸" 텍스트를 가진(=아직 비어있는) 슬롯 버튼 찾기. 클래스명 의존 없이 안정적.
function clickNextEmptySlot(): boolean {
  const slot = (
    Array.from(container.querySelectorAll('button.st-slot')) as HTMLButtonElement[]
  ).find((s) => (s.textContent ?? '').includes('빈 칸'));
  if (!slot) return false;
  act(() => slot.click());
  return true;
}

// 모든 층 카드를 빈 칸에 배치.
// reverse=true면 아래층부터(정답 순서: 오래된→새로운). DOM은 위→아래 렌더링이므로 역순 순회.
function placeAllLayerCards(reverse = false) {
  const cards = Array.from(
    container.querySelectorAll('button.st-stratum-card'),
  ) as HTMLButtonElement[];
  const ordered = reverse ? [...cards].reverse() : cards;
  for (const card of ordered) {
    act(() => card.click());
    if (!clickNextEmptySlot()) break;
  }
}

// 모든 사건 카드를 빈 칸에 순서대로 배치.
function placeAllEventCards() {
  placeAllEventCardsInOrder(false);
}

function placeAllEventCardsInOrder(reverse = false) {
  const cards = Array.from(
    container.querySelectorAll('button.st-event-card'),
  ) as HTMLButtonElement[];
  const ordered = reverse ? [...cards].reverse() : cards;
  for (const card of ordered) {
    act(() => card.click());
    if (!clickNextEmptySlot()) break;
  }
}

function fillHypothesisNote(value: string) {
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

function reachFinalOrder() {
  clickButton('조사 시작');
  clickButton('관찰 완료');
  placeAllLayerCards(true);
  clickButton('1차 순서 제출');
  clickButton('참고 자료 열기');
  clickButton('최종 순서 세우기');
  placeAllLayerCards(true);
}

function text(): string {
  return container.textContent ?? '';
}

describe('앱 통합 스모크 (사양서 15.4)', () => {
  beforeEach(() => {
    mount();
  });

  it('intro: 제목·상대연대 안내·업데이트 내역·미션 진행 표시', () => {
    expect(text()).toContain('단면 읽기 훈련');
    expect(text()).toContain('형성 순서'); // RELATIVE_AGE_NOTICE
    expect(text()).toMatch(/미션\s*1\s*\/\s*6/);
    // 헤더의 업데이트 내역 버튼 (어느 화면에서나 접근)
    expect(findButton('업데이트 내역')).toBeTruthy();
    expect(findButton('조사 시작')).toBeTruthy();
  });

  it('업데이트 내역 모달 열기/닫기 (헤더 버튼 → 모달)', () => {
    const toggle = findButton('업데이트 내역')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    // 헤더 버튼 클릭 → 모달 열림
    toggle.focus();
    act(() => toggle.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    // 사양서 18절 내역 표시 (최근 변경 + 처음 만든 날)
    expect(text()).toContain('처음으로 돌아가는 버튼'); // 가장 최근
    expect(text()).toContain('처음 만든 날'); // 가장 오래된
    // 닫기 버튼으로 모달 닫기
    clickButton('닫기');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    expect(text()).not.toContain('처음 만든 날');

    // Escape로도 닫히고, 열었던 헤더 버튼으로 포커스가 돌아온다.
    toggle.focus();
    act(() => toggle.click());
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('업데이트 내역은 미션 진행 중 화면에서도 접근 가능 (헤더 고정)', () => {
    // intro → observe로 이동해도 헤더 버튼이 남아있어야 함
    clickButton('조사 시작');
    expect(findButton('업데이트 내역')).toBeTruthy();
    clickButton('관찰 완료'); // order-first
    expect(findButton('업데이트 내역')).toBeTruthy();
    // 진행 중에도 내역 열람 가능
    clickButton('업데이트 내역');
    expect(text()).toContain('처음 만든 날');
  });

  it('핵심 흐름 m0: intro → observe → order-first → clues → events → hypothesis → result', () => {
    // intro → observe
    clickButton('조사 시작');
    expect(text()).toContain('관찰 완료');
    // observe → order-first
    clickButton('관찰 완료');
    expect(text()).toContain('1차 순서 제출');

    // 1차 순서: m0는 3개 층. 정답 순서(아래→중간→위)로 배치.
    const layerCards = Array.from(
      container.querySelectorAll('button.st-stratum-card'),
    ) as HTMLButtonElement[];
    expect(layerCards.length).toBe(3);
    placeAllLayerCards(true);

    // 1차 순서 제출 → clues (정답이므로 피드백 모달 없이 진행)
    clickButton('1차 순서 제출');
    // 사양서 11.2 게이트: 참고 자료 0개일 때 "최종 순서 세우기" 버튼은 안내로 대체됨
    expect(text()).toContain('참고 자료를 먼저 열어봐요');
    expect(findButton('최종 순서 세우기')).toBeFalsy();

    // 참고 자료 하나 열기 (FossilCluePanel의 "참고 자료 열기" 버튼)
    const openClueBtn = findButton(/참고 자료 열기/);
    expect(openClueBtn).toBeTruthy();
    act(() => openClueBtn!.click());
    expect(container.querySelector('.st-fossil-detail')).toBeTruthy();

    // 참고 자료를 열면 게이트 통과 → "최종 순서 세우기" 버튼 노출
    expect(findButton('최종 순서 세우기')).toBeTruthy();

    // 최종 순서 세우기 → final ordering 화면
    clickButton('최종 순서 세우기');
    expect(text()).toContain('최종 순서 제출');

    // 최종 순서도 정답 순서로 배치 (화면 전환으로 초안 초기화)
    placeAllLayerCards(true);

    // m0의 필수 근거와 회고를 실제로 입력해야 결과를 볼 수 있음
    clickButton('아래·위 위치');
    fillHypothesisNote('아래·위 위치 단서로 오래된 층부터 순서를 정했어요.');

    // 최종 순서 제출 → events
    clickButton('최종 순서 제출');
    expect(text()).toContain('사건 순서 제출');

    // 사건 순서 배치: m0는 퇴적 사건 3개
    const eventCards = Array.from(
      container.querySelectorAll('button.st-event-card'),
    ) as HTMLButtonElement[];
    expect(eventCards.length).toBe(3);
    placeAllEventCards();

    clickButton('사건 순서 제출');
    expect(text()).toContain('결과 보기');

    // 가설 → 결과 보기
    clickButton('결과 보기');
    expect(text()).toContain('다음 미션');
    // 결과 카드 핵심 요소 (사양서 17절)
    expect(text()).toContain('더 생각해 보기');
  });

  it('접근성: 선택 가능한 SVG group과 층 선택 상태, 단서/근거 aria 속성 존재', () => {
    clickButton('조사 시작'); // observe 단계에서 단면 렌더링
    expect(container.querySelector('svg[role="group"]')).toBeTruthy();
    // 키보드 선택 가능한 층(role=button + tabIndex) 존재
    const selectableLayers = container.querySelectorAll('[role="button"][tabindex="0"], g[role="button"]');
    expect(selectableLayers.length).toBeGreaterThan(0);
    expect(selectableLayers[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('F1: 순서 틀리면 관찰 유도 피드백 모달 (사양서 10.3)', () => {
    clickButton('조사 시작');
    clickButton('관찰 완료');
    // 역순 아닌 DOM 순서(위→중간→아래) 배치 = 틀린 순서
    placeAllLayerCards(false);
    clickButton('1차 순서 제출');
    // 피드백 모달: 관찰 유도 문구 + 두 버튼
    expect(text()).toContain('순서를 다시 살펴볼까요?');
    expect(text()).toContain('뒤집히지 않았어요'); // pickFeedback 관찰 유도
    expect(findButton('다시 해볼래요')).toBeTruthy();
    expect(findButton('그래도 계속할래요')).toBeTruthy();
    // "그래도 계속할래요" → 다음 단계로 진행 허용 (학습 목적)
    clickButton('그래도 계속할래요');
    expect(text()).toContain('참고 자료'); // clues 단계 진입
  });

  it('필수 근거가 빠지면 최종 순서 제출을 막고 빠진 근거를 안내', () => {
    reachFinalOrder();
    clickButton('최종 순서 제출');
    expect(text()).toContain('빠진 필수 근거: 아래·위 위치');
    expect(container.querySelector('[role="alert"]')).toBeTruthy();
    expect(text()).not.toContain('사건 순서 세우기');
  });

  it('틀린 사건 순서를 저장하고 Hypothesis 단계에서 알려 줌', () => {
    reachFinalOrder();
    clickButton('아래·위 위치');
    fillHypothesisNote('단서를 보고 층의 순서를 다시 생각했어요.');
    clickButton('최종 순서 제출');
    placeAllEventCardsInOrder(true);
    clickButton('사건 순서 제출');
    expect(text()).toContain('앞 단계의 사건 순서가 정답과 달랐어요');
    expect(container.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('C3: "처음부터" 누르면 확인 다이얼로그 (파괴적 액션 보호)', () => {
    clickButton('조사 시작');
    clickButton('관찰 완료');
    placeAllLayerCards(true);
    // 배치 후 "처음부터" 클릭
    const resetButton = findButton('처음부터')!;
    resetButton.focus();
    act(() => resetButton.click());
    // 확인 모달 노출
    expect(text()).toContain('정말 처음부터 다시 할까요?');
    expect(findButton('아니오')).toBeTruthy();
    expect(findButton('네, 처음부터')).toBeTruthy();
    expect(document.activeElement).toBe(findButton('아니오'));
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    });
    expect(document.activeElement).toBe(findButton('네, 처음부터'));
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    });
    expect(document.activeElement).toBe(findButton('아니오'));
    // "아니오" → 모달 닫힘, 배치 유지
    clickButton('아니오');
    expect(findButton('1차 순서 제출')).toBeTruthy();
    expect(text()).not.toContain('정말 처음부터');
  });

  it('새로고침(재마운트) 후 초기 상태로 복원 - 서버 없음', () => {
    // intro에서 진행 후 언마운트-재마운트하면 intro로 돌아감
    clickButton('조사 시작');
    expect(text()).toContain('관찰 완료');
    unmount();
    mount();
    expect(text()).toContain('조사 시작'); // 다시 intro
    expect(text()).toContain('단면 읽기 훈련');
  });

  it('마지막 미션 결과: "처음으로 돌아가기" 버튼 표시 (홈)', async () => {
    // ResultCard를 직접 마운트 - 마지막 미션 결과 화면 시뮬레이션.
    // 상태머신 단위 테스트가 restart-all 전이를 이미 검증하므로, 여기서는 렌더링만 확인.
    const { ResultCard } = await import('@/features/strata-time-capsule/ResultCard');
    const { STRATA_CASES } = await import('@/data/strataCases');
    const lastCase = STRATA_CASES[STRATA_CASES.length - 1];
    const c = document.createElement('div');
    document.body.replaceChildren(c);
    const r = createRoot(c);
    let homeClicked = false;
    act(() => {
      r.render(
        createElement(ResultCard, {
          currentCase: lastCase,
          firstHypothesis: null,
          finalHypothesis: { order: [], reasons: [], note: '' },
          eventOrder: [],
          openedClues: [],
          hypothesisNote: '',
          assessment: {
            firstOrder: { ok: true },
            finalOrder: { ok: true },
            reasons: { ok: true, matched: [], missing: [] },
            eventOrder: { ok: true },
          },
          onNext: () => {},
          onReset: () => {},
          onHome: () => { homeClicked = true; },
          isLastMission: true,
        }),
      );
    });
    const t = c.textContent ?? '';
    expect(t).toContain('처음으로 돌아가기');
    expect(t).not.toContain('다음 미션'); // 마지막이므로 다음 미션 버튼 없음
    // 클릭 시 onHome 호출
    const homeBtn = Array.from(c.querySelectorAll('button')).find((b) =>
      (b.textContent ?? '').includes('처음으로 돌아가기'),
    );
    expect(homeBtn).toBeTruthy();
    act(() => homeBtn!.click());
    expect(homeClicked).toBe(true);
    act(() => r.unmount());
  });
});
