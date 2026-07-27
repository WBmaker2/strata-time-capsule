// 사양서 10절 판정 규칙. 순수 함수 - 데이터 기반 판정만.
import type { OrderCheckResult, ReasonCheckResult, StratumCondition } from '@/types';

/**
 * 사양서 10.1: 학생 순서가 acceptedOrders 중 하나와 ID 기준 일치하는지.
 * 부분 점수 없음. 모호한 구간은 acceptedOrders에 여러 순서를 넣어 처리.
 */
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

/**
 * 사양서 10.2: 근거 판정. 부분 인정 - matched/missing/surplus.
 */
export function checkReasons(selected: string[], required: string[]): ReasonCheckResult {
  const matched = selected.filter((r) => required.includes(r));
  const missing = required.filter((r) => !selected.includes(r));
  const surplus = selected.filter((r) => !required.includes(r));
  // 사양서 7.2절 타입 계약: ok:true 변형은 missing을 비어있는 튜플 []로 고정.
  return missing.length === 0
    ? { ok: true, matched, missing: [] as [] }
    : { ok: false, matched, missing, surplus };
}

/**
 * 사양서 10.3: 상황별 피드백 문구 선택. 낙인 없는 표현(사양서 12절).
 */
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
