// 사양서 8절 학습 흐름 + 11.2절 게이트. 얇은 React 래퍼 - 전이 로직은 lib/investigationState.ts.
// 순수 전이 함수를 useReducer로 감싸 dispatch 기반 상태 관리. 컴포넌트는 actions만 부른다.
import { useReducer, useMemo } from 'react';
import { createInitialState, transition } from '@/lib/investigationState';
import type { InvestigationAction, InvestigationState } from '@/lib/investigationState';
import { STRATA_CASES } from '@/data/strataCases';
import { checkOrder, checkReasons } from '@/lib/strataValidation';
import type { OrderCheckResult, ReasonCheckResult } from '@/types';

function reducer(state: InvestigationState, action: InvestigationAction): InvestigationState {
  return transition(state, action);
}

export function useStrataInvestigation() {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createInitialState(STRATA_CASES),
  );

  // 사양서 7.2절: 현재 미션 케이스. missionIndex가 바뀔 때만 재계산.
  const currentCase = useMemo(() => STRATA_CASES[state.missionIndex], [state.missionIndex]);

  // 판정 결과를 받지 않는 기존 호출부도 단계적으로 마이그레이션할 수 있도록
  // 생략 시 현재 미션 기준으로 계산한다.
  const actions = useMemo(
    () => ({
      observe: () => dispatch({ type: 'observe' }),
      finishObserve: () => dispatch({ type: 'finish-observe' }),
      submitFirstOrder: (order: string[], check?: OrderCheckResult) =>
        dispatch({
          type: 'submit-first-order',
          order,
          check: check ?? checkOrder(order, currentCase.acceptedOrders),
        }),
      openClue: (clueId: string) => dispatch({ type: 'open-clue', clueId }),
      submitFinalOrder: (
        order: string[],
        reasons: string[],
        orderCheck?: OrderCheckResult,
        reasonCheck?: ReasonCheckResult,
      ) =>
        dispatch({
          type: 'submit-final-order',
          order,
          reasons,
          orderCheck: orderCheck ?? checkOrder(order, currentCase.acceptedOrders),
          reasonCheck: reasonCheck ?? checkReasons(reasons, currentCase.requiredReasonIds),
        }),
      submitEvents: (eventOrder: string[], check?: OrderCheckResult) =>
        dispatch({
          type: 'submit-events',
          eventOrder,
          check: check ?? checkOrder(eventOrder, currentCase.acceptedEventOrders),
        }),
      submitHypothesis: (note: string) => dispatch({ type: 'submit-hypothesis', note }),
      nextMission: () => dispatch({ type: 'next-mission' }),
      reset: () => dispatch({ type: 'reset' }),
      restartAll: () => dispatch({ type: 'restart-all' }),
    }),
    [currentCase],
  );

  return { state, currentCase, actions };
}
