// 사양서 8절 학습 흐름 + 11.2절 게이트. 얇은 React 래퍼 - 전이 로직은 lib/investigationState.ts.
// 순수 전이 함수를 useReducer로 감싸 dispatch 기반 상태 관리. 컴포넌트는 actions만 부른다.
import { useReducer, useMemo } from 'react';
import { createInitialState, transition } from '@/lib/investigationState';
import type { InvestigationAction, InvestigationState } from '@/lib/investigationState';
import { STRATA_CASES } from '@/data/strataCases';

function reducer(state: InvestigationState, action: InvestigationAction): InvestigationState {
  return transition(state, action);
}

export function useStrataInvestigation() {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createInitialState(STRATA_CASES),
  );

  // 사양서 7.2절: 현재 미션 케이스. missionIndex가 바뀔 때만 재계산.
  const currentCase = useMemo(() => STRATA_CASES[state.missionIndex], [state.missionIndex]);

  // 액션들을 dispatch로 래핑. useMemo로 참조 안정 - 의존 배열 비었음(dispatch 안 변함).
  const actions = useMemo(
    () => ({
      observe: () => dispatch({ type: 'observe' }),
      finishObserve: () => dispatch({ type: 'finish-observe' }),
      submitFirstOrder: (order: string[]) => dispatch({ type: 'submit-first-order', order }),
      openClue: (clueId: string) => dispatch({ type: 'open-clue', clueId }),
      submitFinalOrder: (order: string[], reasons: string[]) =>
        dispatch({ type: 'submit-final-order', order, reasons }),
      submitEvents: (eventOrder: string[]) => dispatch({ type: 'submit-events', eventOrder }),
      submitHypothesis: (note: string) => dispatch({ type: 'submit-hypothesis', note }),
      nextMission: () => dispatch({ type: 'next-mission' }),
      reset: () => dispatch({ type: 'reset' }),
      restartAll: () => dispatch({ type: 'restart-all' }),
    }),
    [],
  );

  return { state, currentCase, actions };
}
