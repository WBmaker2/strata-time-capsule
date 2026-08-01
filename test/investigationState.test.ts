import { describe, it, expect } from 'vitest';
import { createInitialState, transition } from '@/lib/investigationState';
import { STRATA_CASES } from '@/data/strataCases';

describe('investigationState 단계 전이 (사양서 8, 15.4)', () => {
  const base = () => createInitialState(STRATA_CASES);

  it('초기 phase는 intro, missionIndex 0', () => {
    const s = base();
    expect(s.phase).toBe('intro');
    expect(s.missionIndex).toBe(0);
  });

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
    const s2 = transition(s1, { type: 'submit-first-order', order: ['m0-bottom', 'm0-middle', 'm0-top'] });
    expect(s2.phase).toBe('clues');
    expect(s2.firstHypothesis?.order).toEqual(['m0-bottom', 'm0-middle', 'm0-top']);
  });

  // 사양서 11.2: 단서 열기 전 결과 순서 숨김 — 게이트 검증
  it('게이트: 단서를 하나도 안 열면 order-final 제출 거부', () => {
    const s0 = transition(base(), { type: 'observe' });
    const s1 = transition(s0, { type: 'finish-observe' });
    const s2 = transition(s1, { type: 'submit-first-order', order: ['m0-bottom', 'm0-middle', 'm0-top'] });
    const s3 = transition(s2, { type: 'submit-final-order', order: ['m0-bottom', 'm0-middle', 'm0-top'], reasons: ['r-superposition'] });
    // 단서 0개 → 거부, phase 유지(clues)
    expect(s3.phase).toBe('clues');
    expect(s3.finalHypothesis).toBeNull();
  });

  it('게이트: 단서 1개 이상 열면 order-final 제출 허용 → events', () => {
    const s0 = transition(base(), { type: 'observe' });
    const s1 = transition(s0, { type: 'finish-observe' });
    const s2 = transition(s1, { type: 'submit-first-order', order: ['m0-bottom', 'm0-middle', 'm0-top'] });
    const s3 = transition(s2, { type: 'open-clue', clueId: 'f-trilobite' });
    const s4 = transition(s3, { type: 'submit-final-order', order: ['m0-bottom', 'm0-middle', 'm0-top'], reasons: ['r-superposition'] });
    expect(s4.phase).toBe('events');
    expect(s4.finalHypothesis?.order).toEqual(['m0-bottom', 'm0-middle', 'm0-top']);
    // 게이트 통과로 finalHypothesis 세팅 보장 - 타입 좁히기용 non-null 단언
    expect(s4.finalHypothesis!.reasons).toEqual(['r-superposition']);
  });

  it('events 제출 후 hypothesis → result 전이', () => {
    let s = transition(base(), { type: 'observe' });
    s = transition(s, { type: 'finish-observe' });
    s = transition(s, { type: 'submit-first-order', order: ['m0-bottom', 'm0-middle', 'm0-top'] });
    s = transition(s, { type: 'open-clue', clueId: 'f-trilobite' });
    s = transition(s, { type: 'submit-final-order', order: ['m0-bottom', 'm0-middle', 'm0-top'], reasons: ['r-superposition'] });
    s = transition(s, { type: 'submit-events', eventOrder: ['m0-dep-bottom', 'm0-dep-middle', 'm0-dep-top'] });
    expect(s.phase).toBe('hypothesis');
    s = transition(s, { type: 'submit-hypothesis', note: '테스트 메모' });
    expect(s.phase).toBe('result');
    expect(s.hypothesisNote).toBe('테스트 메모');
  });

  it('최종 결과에 1차·최종 가설 모두 보존 (사양서 9.m5, 17)', () => {
    let s = transition(base(), { type: 'observe' });
    s = transition(s, { type: 'finish-observe' });
    s = transition(s, { type: 'submit-first-order', order: ['m0-bottom', 'm0-middle', 'm0-top'] });
    s = transition(s, { type: 'open-clue', clueId: 'f-trilobite' });
    s = transition(s, { type: 'submit-final-order', order: ['m0-middle', 'm0-bottom', 'm0-top'], reasons: ['r-fossil'] });
    expect(s.firstHypothesis?.order).toEqual(['m0-bottom', 'm0-middle', 'm0-top']);
    expect(s.finalHypothesis?.order).toEqual(['m0-middle', 'm0-bottom', 'm0-top']);
  });

  it('nextMission: 다음 미션으로 이동하고 phase 리셋', () => {
    let s = transition(base(), { type: 'observe' });
    s = transition(s, { type: 'finish-observe' });
    s = transition(s, { type: 'submit-first-order', order: ['m0-bottom', 'm0-middle', 'm0-top'] });
    s = transition(s, { type: 'open-clue', clueId: 'f-trilobite' });
    s = transition(s, { type: 'submit-final-order', order: ['m0-bottom', 'm0-middle', 'm0-top'], reasons: ['r-superposition'] });
    s = transition(s, { type: 'submit-events', eventOrder: ['m0-dep-bottom', 'm0-dep-middle', 'm0-dep-top'] });
    s = transition(s, { type: 'submit-hypothesis', note: '메모' });
    const next = transition(s, { type: 'next-mission' });
    expect(next.missionIndex).toBe(1);
    expect(next.phase).toBe('intro');
    expect(next.firstHypothesis).toBeNull();
    expect(next.finalHypothesis).toBeNull();
    expect(next.openedClues).toEqual([]);
  });

  it('reset: 같은 미션 처음으로', () => {
    let s = transition(base(), { type: 'observe' });
    s = transition(s, { type: 'finish-observe' });
    const reset = transition(s, { type: 'reset' });
    expect(reset.phase).toBe('intro');
    expect(reset.missionIndex).toBe(s.missionIndex);
  });

  it('nextMission: 마지막 미션에서는 missionIndex 그대로, phase는 result 유지', () => {
    let s = base();
    // 마지막 미션(m5)까지 강제 이동을 위해 missionIndex를 5로 시작하는 state 생성
    s = { ...s, missionIndex: 5, phase: 'result' };
    const next = transition(s, { type: 'next-mission' });
    expect(next.missionIndex).toBe(5);
    expect(next.phase).toBe('result');
  });

  it('open-clue는 openedClues에 추가 (중복 없음)', () => {
    let s = transition(base(), { type: 'observe' });
    s = transition(s, { type: 'finish-observe' });
    s = transition(s, { type: 'submit-first-order', order: ['m0-bottom', 'm0-middle', 'm0-top'] });
    s = transition(s, { type: 'open-clue', clueId: 'f-trilobite' });
    s = transition(s, { type: 'open-clue', clueId: 'f-trilobite' }); // 중복
    s = transition(s, { type: 'open-clue', clueId: 'f-shell' });
    expect(s.openedClues).toEqual(['f-trilobite', 'f-shell']);
  });

  it('restart-all: 마지막 미션에서 모든 미션을 처음(미션 1)으로 되돌림 (홈)', () => {
    // 마지막 미션(m5) result 상태까지 이동
    let s = base();
    s = { ...s, missionIndex: s.missionCount - 1, phase: 'result' };
    s = transition(s, { type: 'restart-all' });
    // 미션 1(m0) intro로 리셋, per-mission 상태 초기화
    expect(s.missionIndex).toBe(0);
    expect(s.phase).toBe('intro');
    expect(s.firstHypothesis).toBeNull();
    expect(s.finalHypothesis).toBeNull();
    expect(s.openedClues).toEqual([]);
  });
});
