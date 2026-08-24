import { describe, it, expect } from 'vitest';
import { createInitialState, transition } from '@/lib/investigationState';
import { emptyMissionAssessment } from '@/lib/missionAssessment';
import { STRATA_CASES } from '@/data/strataCases';
import type { OrderCheckResult, ReasonCheckResult } from '@/types';

const orderOk: OrderCheckResult = { ok: true };
const orderWrong: OrderCheckResult = { ok: false, reason: 'wrong-order' };
const reasonsOk: ReasonCheckResult = {
  ok: true,
  matched: ['r-superposition'],
  missing: [],
};
const reasonsMissing: ReasonCheckResult = {
  ok: false,
  matched: ['r-superposition'],
  missing: ['r-fossil'],
  surplus: [],
};

const emptyAssessment = emptyMissionAssessment();

const firstOrder = ['m0-bottom', 'm0-middle', 'm0-top'];
const eventOrder = ['m0-dep-bottom', 'm0-dep-middle', 'm0-dep-top'];

function atFirstOrder() {
  let state = transition(createInitialState(STRATA_CASES), { type: 'observe' });
  return transition(state, { type: 'finish-observe' });
}

function atClues() {
  const state = atFirstOrder();
  return transition(state, { type: 'submit-first-order', order: firstOrder, check: orderOk });
}

function atEvents() {
  let state = transition(atClues(), { type: 'open-clue', clueId: 'f-trilobite' });
  return transition(state, {
    type: 'submit-final-order',
    order: firstOrder,
    reasons: ['r-superposition'],
    orderCheck: orderOk,
    reasonCheck: reasonsOk,
  });
}

describe('investigationState 단계 전이 (사양서 8, 15.4)', () => {
  it('초기 phase와 판정 상태는 intro, 0, empty', () => {
    const state = createInitialState(STRATA_CASES);
    expect(state.phase).toBe('intro');
    expect(state.missionIndex).toBe(0);
    expect(state.assessment).toEqual(emptyAssessment);
  });

  it('intro → observe → order-first 전이', () => {
    const state = transition(createInitialState(STRATA_CASES), { type: 'observe' });
    const next = transition(state, { type: 'finish-observe' });
    expect(next.phase).toBe('order-first');
  });

  it('1차 순서 제출 시 판정 결과와 가설을 함께 보존', () => {
    const state = transition(atFirstOrder(), {
      type: 'submit-first-order',
      order: firstOrder,
      check: orderWrong,
    });
    expect(state.phase).toBe('clues');
    expect(state.firstHypothesis?.order).toEqual(firstOrder);
    expect(state.assessment.firstOrder).toEqual(orderWrong);
  });

  it('단서를 열지 않으면 최종 순서 제출을 거부하고 판정도 저장하지 않음', () => {
    const state = transition(atClues(), {
      type: 'submit-final-order',
      order: firstOrder,
      reasons: ['r-superposition'],
      orderCheck: orderOk,
      reasonCheck: reasonsOk,
    });
    expect(state.phase).toBe('clues');
    expect(state.finalHypothesis).toBeNull();
    expect(state.assessment.finalOrder).toBeNull();
    expect(state.assessment.reasons).toBeNull();
  });

  it('최종 순서와 근거 제출 시 두 판정 결과를 저장', () => {
    const state = transition(atClues(), { type: 'open-clue', clueId: 'f-trilobite' });
    const next = transition(state, {
      type: 'submit-final-order',
      order: firstOrder,
      reasons: ['r-superposition'],
      orderCheck: orderOk,
      reasonCheck: reasonsMissing,
    });
    expect(next.phase).toBe('events');
    expect(next.assessment.finalOrder).toEqual(orderOk);
    expect(next.assessment.reasons).toEqual(reasonsMissing);
  });

  it('사건 순서 제출 시 판정 결과와 사건 배열을 함께 보존', () => {
    const state = atEvents();
    const next = transition(state, {
      type: 'submit-events',
      eventOrder,
      check: orderWrong,
    });
    expect(next.phase).toBe('hypothesis');
    expect(next.eventOrder).toEqual(eventOrder);
    expect(next.assessment.eventOrder).toEqual(orderWrong);
  });

  it('최종 결과에 1차·최종 가설 모두 보존', () => {
    let state = atClues();
    state = transition(state, { type: 'open-clue', clueId: 'f-trilobite' });
    state = transition(state, {
      type: 'submit-final-order',
      order: ['m0-middle', 'm0-bottom', 'm0-top'],
      reasons: ['r-fossil'],
      orderCheck: orderWrong,
      reasonCheck: reasonsMissing,
    });
    expect(state.firstHypothesis?.order).toEqual(firstOrder);
    expect(state.finalHypothesis?.order).toEqual(['m0-middle', 'm0-bottom', 'm0-top']);
    expect(state.assessment.finalOrder).toEqual(orderWrong);
    expect(state.assessment.reasons).toEqual(reasonsMissing);
  });

  it('next-mission에서 미션과 판정 결과를 초기화', () => {
    let state = atEvents();
    state = transition(state, { type: 'submit-events', eventOrder, check: orderWrong });
    state = transition(state, { type: 'submit-hypothesis', note: '메모' });
    const next = transition(state, { type: 'next-mission' });
    expect(next.missionIndex).toBe(1);
    expect(next.phase).toBe('intro');
    expect(next.assessment).toEqual(emptyAssessment);
    expect(next.firstHypothesis).toBeNull();
    expect(next.finalHypothesis).toBeNull();
    expect(next.openedClues).toEqual([]);
  });

  it('reset에서 같은 미션과 판정 결과를 초기화', () => {
    const state = transition(atFirstOrder(), {
      type: 'submit-first-order',
      order: firstOrder,
      check: orderWrong,
    });
    const reset = transition(state, { type: 'reset' });
    expect(reset.missionIndex).toBe(state.missionIndex);
    expect(reset.phase).toBe('intro');
    expect(reset.assessment).toEqual(emptyAssessment);
  });

  it('마지막 미션의 next-mission은 상태와 판정 결과를 유지', () => {
    let state = createInitialState(STRATA_CASES);
    state = {
      ...state,
      missionIndex: state.missionCount - 1,
      phase: 'result',
      assessment: { ...emptyAssessment, firstOrder: orderWrong },
    };
    const next = transition(state, { type: 'next-mission' });
    expect(next.missionIndex).toBe(state.missionCount - 1);
    expect(next.phase).toBe('result');
    expect(next.assessment).toEqual(state.assessment);
  });

  it('open-clue는 openedClues에 중복 없이 추가', () => {
    let state = atClues();
    state = transition(state, { type: 'open-clue', clueId: 'f-trilobite' });
    state = transition(state, { type: 'open-clue', clueId: 'f-trilobite' });
    state = transition(state, { type: 'open-clue', clueId: 'f-shell' });
    expect(state.openedClues).toEqual(['f-trilobite', 'f-shell']);
  });

  it('restart-all에서 모든 미션과 판정 결과를 초기화', () => {
    let state = createInitialState(STRATA_CASES);
    state = {
      ...state,
      missionIndex: state.missionCount - 1,
      phase: 'result',
      assessment: {
        firstOrder: orderWrong,
        finalOrder: orderOk,
        reasons: reasonsMissing,
        eventOrder: orderWrong,
      },
    };
    const restarted = transition(state, { type: 'restart-all' });
    expect(restarted.missionIndex).toBe(0);
    expect(restarted.phase).toBe('intro');
    expect(restarted.assessment).toEqual(emptyAssessment);
    expect(restarted.firstHypothesis).toBeNull();
    expect(restarted.finalHypothesis).toBeNull();
    expect(restarted.openedClues).toEqual([]);
  });
});
