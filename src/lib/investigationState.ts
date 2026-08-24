// 사양서 8절 학습 흐름 상태머신 + 11.2절 게이트. 순수 전이 함수 - React/DOM 의존 없음.
// 단위 테스트 가능. 얇은 훅(useStrataInvestigation)이 이 모듈을 감싼다.
import type {
  HypothesisEntry,
  MissionAssessment,
  MissionPhase,
  OrderCheckResult,
  ReasonCheckResult,
  StrataCase,
} from '@/types';
import { emptyMissionAssessment } from './missionAssessment';

// 기존 investigationState 경로를 사용하던 호출부와의 호환을 유지한다.
export { emptyMissionAssessment } from './missionAssessment';

/**
 * 사양서 8절 학습 흐름 상태. missionCount는 next-mission 경계 판정용으로
 * createInitialState가 cases.length에서 캡처해 state에 저장 - transition을
 * (state, action) 2인수 순수 함수로 유지하기 위함.
 */
export type InvestigationState = {
  /** 전체 미션 수 (next-mission 경계용, createInitialState가 설정) */
  missionCount: number;
  /** 현재 미션 인덱스 (0-base) */
  missionIndex: number;
  /** 사양서 9절 단계 */
  phase: MissionPhase;
  /** 1차 가설 (단서 열기 전). 사양서 9.m5, 17 보존 */
  firstHypothesis: HypothesisEntry | null;
  /** 최종 가설 (단서 적용 후). 사양서 17 결과 카드용 */
  finalHypothesis: HypothesisEntry | null;
  /** 학생이 배열한 사건 순서 (event id) */
  eventOrder: string[];
  /** 연 단서 id 목록 (중복 없음). 사양서 11.2 게이트 조건 */
  openedClues: string[];
  /** 학생 가설 메모 문장 */
  hypothesisNote: string;
  /** 각 제출 단계에서 계산한 판정 결과 */
  assessment: MissionAssessment;
};

/**
 * 사양서 8절 단계 전이 액션. 각 액션은 특정 phase에서만 의미를 가짐.
 * 부적절한 phase의 액션은 no-op(state 그대로 반환) - 방어적 설계.
 */
export type InvestigationAction =
  | { type: 'observe' }
  | { type: 'finish-observe' }
  | { type: 'submit-first-order'; order: string[]; check: OrderCheckResult }
  | { type: 'open-clue'; clueId: string }
  | {
      type: 'submit-final-order';
      order: string[];
      reasons: string[];
      orderCheck: OrderCheckResult;
      reasonCheck: ReasonCheckResult;
    }
  | { type: 'submit-events'; eventOrder: string[]; check: OrderCheckResult }
  | { type: 'submit-hypothesis'; note: string }
  | { type: 'next-mission' }
  | { type: 'reset' }
  | { type: 'restart-all' };

/**
 * 사양서 8절 초기 상태 생성. mission0/intro에서 시작, 모든 가설·단서 비움.
 * missionCount는 cases.length에서 캡처해 transition이 경계를 알 수 있게 함.
 */
export function createInitialState(cases: StrataCase[]): InvestigationState {
  return {
    missionCount: cases.length,
    missionIndex: 0,
    phase: 'intro',
    firstHypothesis: null,
    finalHypothesis: null,
    eventOrder: [],
    openedClues: [],
    hypothesisNote: '',
    assessment: emptyMissionAssessment(),
  };
}

/**
 * 현재 미션의 per-mission 상태를 기본값으로 리셋한 state 반환.
 * missionIndex/missionCount는 유지 - next-mission, reset 공용 헬퍼.
 */
function resetPerMission(state: InvestigationState, phase: MissionPhase): InvestigationState {
  return {
    ...state,
    phase,
    firstHypothesis: null,
    finalHypothesis: null,
    eventOrder: [],
    openedClues: [],
    hypothesisNote: '',
    assessment: emptyMissionAssessment(),
  };
}

/**
 * 사양서 8절 단계 전이 순수 함수. (state, action) → newState. 불변, 부작용 없음.
 *
 * 전이 규칙:
 *  - observe:           intro → observe
 *  - finish-observe:    observe → order-first
 *  - submit-first-order: order-first → clues (firstHypothesis 저장)
 *  - open-clue:         clues에서 단서 id 추가(중복 없음)
 *  - submit-final-order: 사양서 11.2 게이트 - openedClues >= 1일 때만
 *                        clues → events (finalHypothesis 저장). 아니면 no-op.
 *  - submit-events:     events → hypothesis (eventOrder 저장)
 *  - submit-hypothesis: hypothesis → result (note 저장)
 *  - next-mission:      result에서 다음 미션으로. 마지막 미션이면 no-op.
 *  - reset:             같은 미션 intro로 리셋.
 *  - restart-all:       모든 미션을 처음(미션 1 intro)으로 되돌림 - 홈으로 돌아가기.
 *
 * 부적절 phase의 액션은 state를 그대로 반환(방어적 no-op).
 */
export function transition(state: InvestigationState, action: InvestigationAction): InvestigationState {
  switch (action.type) {
    case 'observe':
      if (state.phase !== 'intro') return state;
      return { ...state, phase: 'observe' };

    case 'finish-observe':
      if (state.phase !== 'observe') return state;
      return { ...state, phase: 'order-first' };

    case 'submit-first-order':
      if (state.phase !== 'order-first') return state;
      return {
        ...state,
        phase: 'clues',
        firstHypothesis: { order: action.order, reasons: [], note: '' },
        assessment: { ...state.assessment, firstOrder: action.check },
      };

    case 'open-clue':
      if (state.phase !== 'clues') return state;
      // 중복 없이 추가(사양서 11.2)
      if (state.openedClues.includes(action.clueId)) return state;
      return { ...state, openedClues: [...state.openedClues, action.clueId] };

    case 'submit-final-order': {
      if (state.phase !== 'clues') return state;
      // 사양서 11.2 게이트: 단서를 하나도 안 열면 결과 순서 제출 거부.
      if (state.openedClues.length < 1) return state;
      return {
        ...state,
        phase: 'events',
        finalHypothesis: { order: action.order, reasons: action.reasons, note: '' },
        assessment: {
          ...state.assessment,
          finalOrder: action.orderCheck,
          reasons: action.reasonCheck,
        },
      };
    }

    case 'submit-events':
      if (state.phase !== 'events') return state;
      return {
        ...state,
        phase: 'hypothesis',
        eventOrder: action.eventOrder,
        assessment: { ...state.assessment, eventOrder: action.check },
      };

    case 'submit-hypothesis':
      if (state.phase !== 'hypothesis') return state;
      return { ...state, phase: 'result', hypothesisNote: action.note };

    case 'next-mission':
      if (state.phase !== 'result') return state;
      // 마지막 미션이면 더 이상 진행 불가 - state 그대로.
      if (state.missionIndex >= state.missionCount - 1) return state;
      return resetPerMission({ ...state, missionIndex: state.missionIndex + 1 }, 'intro');

    case 'reset':
      return resetPerMission(state, 'intro');

    case 'restart-all':
      // 모든 미션을 처음(미션 1 intro)으로 되돌림 - 홈으로 돌아가기.
      return resetPerMission({ ...state, missionIndex: 0 }, 'intro');

    default: {
      // exhaustiveness 검증: 모든 variant를 case로 다뤘으므로 action은 never.
      // 새 액션 추가 시 여기서 컴파일 에러로 누락을 강제.
      const _exhaustive: never = action;
      void _exhaustive;
      return state;
    }
  }
}
