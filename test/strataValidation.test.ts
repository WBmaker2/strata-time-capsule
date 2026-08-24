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
  it('필수 목록 밖의 근거는 surplus로 보존', () => {
    expect(checkReasons(['r-superposition', 'r-insufficient'], required)).toEqual({
      ok: false,
      matched: ['r-superposition'],
      missing: ['r-fossil'],
      surplus: ['r-insufficient'],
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
