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
          expect(
            FOSSIL_BY_ID[fid] ?? c.fossils.find((f) => f.id === fid),
            `미션 ${c.id}의 화석 ${fid}`,
          ).toBeTruthy();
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
  it('미션 제목에 유물·박물관·역사 연표 오혼용 단어 없음 (사양서 13, 19절)', () => {
    for (const c of STRATA_CASES) {
      expect(c.title).not.toMatch(/유물|박물관|연표|역사 사건/);
    }
  });

  it('상대 연대 안내문(RelativeAgeNotice)이 명세 5.1절 문구 포함', () => {
    expect(RELATIVE_AGE_NOTICE).toContain('형성 순서');
  });

  it('모든 acceptedOrders의 id가 해당 미션 strata의 layer id임', () => {
    for (const c of STRATA_CASES) {
      const layerIds = new Set(
        c.strata.filter((s) => s.kind === 'layer').map((s) => s.id),
      );
      for (const order of c.acceptedOrders) {
        for (const id of order) {
          expect(layerIds.has(id), `미션 ${c.id} order id ${id}가 layer가 아님`).toBe(true);
        }
      }
    }
  });

  it('모든 acceptedEventOrders의 id가 해당 미션 event id임', () => {
    for (const c of STRATA_CASES) {
      const eventIds = new Set(c.events.map((e) => e.id));
      for (const order of c.acceptedEventOrders) {
        for (const id of order) {
          expect(eventIds.has(id), `미션 ${c.id} event order id ${id}가 없음`).toBe(true);
        }
      }
    }
  });

  it('오래된(아래) 층이 acceptedOrders 첫 번째에 오는지 (누중 원리)', () => {
    // 단일 단면이고 모든 층이 누중 적용 가능(undisturbed/tilted)한 미션에서는
    // acceptedOrders의 첫 원소가 가장 아래(y 최대) layer여야 한다.
    // 모호성이 있는 다중 단면/침식 사례(m2, m4)는 예외로 스킵.
    for (const c of STRATA_CASES) {
      if (c.hasAmbiguity) continue;
      const layers = c.strata.filter((s) => s.kind === 'layer');
      if (!layers.every((l) => l.condition === 'undisturbed' || l.condition === 'tilted')) continue;
      const bottom = layers.reduce((a, b) => (a.position.y > b.position.y ? a : b));
      for (const order of c.acceptedOrders) {
        expect(order[0], `미션 ${c.id}의 첫 순서는 가장 아래층이어야 함`).toBe(bottom.id);
      }
    }
  });
});
