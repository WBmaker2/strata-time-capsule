// 사양서 7.2절 자료 모델 계약. 화면 컴포넌트와 lib/ 순수 함수가 모두 참조.

/** 사양서 7.2절: 지층 종류. layer(퇴적층), intrusion(암맥), erosionSurface(침식면). */
export type StratumKind = 'layer' | 'intrusion' | 'erosionSurface';

/**
 * 사양서 5.2절: 층의 변형 상태.
 * - undisturbed: 변형 없음 (누중 원리 적용 가능)
 * - tilted: 기울어짐 (뒤집히지 않았으므로 누중 원리 적용 가능)
 * - overturned: 뒤집힘 (자동 적용 금지, 별도 조건 필요)
 * - cut-away: 잘려 나감 (침식)
 */
export type StratumCondition = 'undisturbed' | 'tilted' | 'overturned' | 'cut-away';

/** 사양서 5.3절: 화석 단서의 신뢰도. 모든 화석이 정확한 연대를 알려주지는 않음. */
export type FossilReliability = 'supporting' | 'strong' | 'insufficient-alone';

/** 사양서 7.2절, 5.3절: 화석 단서 카드. */
export type FossilClue = {
  id: string;
  label: string;
  description: string;
  /** 이 화석이 들어있는 stratum id 목록 */
  appearsIn: string[];
  reliability: FossilReliability;
};

/** 사양서 7.2절: 단면 상의 사각형 위치. y는 위에서 아래로 증가(0=맨 위). */
export type StratumPosition = { x: number; y: number; width: number; height: number };

/** 사양서 7.2절: 단일 지층 단위. */
export type Stratum = {
  id: string;
  name: string;
  kind: StratumKind;
  /** CSS 클래스 또는 SVG 패턴 식별자 */
  visualPattern: string;
  /** CSS 커스텀 프로퍼티 (--st-layer-a 등). 색 외에도 패턴·글자 병용(사양서 12절) */
  colorVar: string;
  fossilIds: string[];
  position: StratumPosition;
  condition: StratumCondition;
};

/**
 * 사양서 10.2절: 근거 종류. 판정에서 부분 인정 기준.
 */
export type ReasonKind =
  | 'superposition'      // 누중 원리
  | 'fossil-match'       // 화석 비교
  | 'cross-cutting'      // 관입 관계
  | 'erosion-gap'        // 침식 구분
  | 'condition-check'    // 조건 인식(기울어짐·뒤집힘)
  | 'insufficient';      // 판단 보류

/** 사양서 7.2절: 지질 사건. orderIndex는 정답 상대 순서(0=가장 오래). */
export type GeologicalEvent = {
  id: string;
  label: string;
  /** 정답 상대 순서 (0 = 가장 오래됨) */
  orderIndex: number;
  /** 관련 stratum/fossil id */
  evidenceIds: string[];
  explanation: string;
  reasonKind: ReasonKind;
};

/**
 * 사양서 9절: 미션 단계(학습 흐름, 사양서 8절).
 */
export type MissionPhase =
  | 'intro'          // 조사 안내
  | 'observe'        // 단면 관찰
  | 'order-first'    // 1차 순서 (단서 열기 전)
  | 'clues'          // 단서 보관소
  | 'events'         // 사건 순서
  | 'hypothesis'     // 가설 비교·근거 문장
  | 'result';        // 결과 카드

/**
 * 사양서 10.1절: 허용된 순서는 ID 배열의 배열.
 * 자료 부족 시 여러 정답을 acceptedOrders에 넣어 처리(판단 보류).
 */
export type StrataCase = {
  id: string;
  title: string;
  /** 조사 안내 */
  brief: string;
  strata: Stratum[];
  fossils: FossilClue[];
  events: GeologicalEvent[];
  /** 필수 근거 reason id (feedbackRules에 정의) */
  requiredReasonIds: string[];
  /** stratum id 배열, 오래된→새로운 순 */
  acceptedOrders: string[][];
  /** event id 배열, 오래된→새로운 순 */
  acceptedEventOrders: string[][];
  /** 판단 보류 허용 구간 존재 (사양서 10.2 판단 보류) */
  hasAmbiguity: boolean;
  isTutorial: boolean;
};

/**
 * 사양서 17절: 결과 카드용. 1차/최종 비교 보존.
 */
export type HypothesisEntry = {
  /** stratum id 순서 */
  order: string[];
  /** 선택한 reason id */
  reasons: string[];
  /** 학생 설명 문장 */
  note: string;
};

/**
 * 사양서 10.1절: 순서 판정 결과.
 * 부분 점수 없음. 모호한 구간은 acceptedOrders에 여러 순서를 넣어 처리.
 */
export type OrderCheckResult =
  | { ok: true }
  | { ok: false; reason: 'wrong-order' | 'incomplete' };

/** 사양서 10.2절: 근거 판정 결과. 부분 인정 - matched/missing/surplus. */
export type ReasonCheckResult =
  | { ok: true; matched: string[]; missing: [] }
  | { ok: false; matched: string[]; missing: string[]; surplus: string[] };

/** 각 제출 단계에서 계산한 미션 판정 결과. */
export type MissionAssessment = {
  firstOrder: OrderCheckResult | null;
  finalOrder: OrderCheckResult | null;
  reasons: ReasonCheckResult | null;
  eventOrder: OrderCheckResult | null;
};
