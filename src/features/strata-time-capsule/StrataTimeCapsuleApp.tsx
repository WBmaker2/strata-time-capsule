import { useEffect, useRef, useState } from 'react';
import { REASON_BY_ID, RELATIVE_AGE_NOTICE } from '@/data/feedbackRules';
import { checkOrder, checkReasons, pickFeedback } from '@/lib/strataValidation';
import { ClueScreen } from './ClueScreen';
import { EventsScreen } from './EventsScreen';
import { FirstOrderScreen } from './FirstOrderScreen';
import { HypothesisScreen } from './HypothesisScreen';
import { IntroScreen } from './IntroScreen';
import { MissionDialogs } from './MissionDialogs';
import { MissionHeader } from './MissionHeader';
import { ObserveScreen } from './ObserveScreen';
import { ResultScreen } from './ResultScreen';
import { useStrataInvestigation } from './useStrataInvestigation';

export function StrataTimeCapsuleApp() {
  const { state, currentCase, actions } = useStrataInvestigation();
  const { phase } = state;

  const [selectedStratumId, setSelectedStratumId] = useState<string | null>(null);
  const layerStrata = currentCase.strata.filter((stratum) => stratum.kind === 'layer');
  const emptyLayerSlots = (): (string | null)[] => Array(layerStrata.length).fill(null);
  const [orderDraft, setOrderDraft] = useState<(string | null)[]>(emptyLayerSlots());
  const [finalOrderDraft, setFinalOrderDraft] = useState<(string | null)[]>(emptyLayerSlots());
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [hypothesisNote, setHypothesisNote] = useState('');
  const emptyEventSlots = (): (string | null)[] =>
    Array(currentCase.events.length).fill(null);
  const [eventOrderDraft, setEventOrderDraft] = useState<(string | null)[]>(emptyEventSlots());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showFinalOrder, setShowFinalOrder] = useState(false);
  const [gateBlocked, setGateBlocked] = useState(false);
  const [updateLogOpen, setUpdateLogOpen] = useState(false);
  const [eventsSubmitted, setEventsSubmitted] = useState(false);
  const [hypothesisSubmitted, setHypothesisSubmitted] = useState(false);
  const [pendingReset, setPendingReset] = useState<null | (() => void)>(null);
  const [orderFeedback, setOrderFeedback] = useState<string | null>(null);
  const [feedbackStage, setFeedbackStage] = useState<'first' | 'final' | null>(null);
  const [reasonError, setReasonError] = useState<string | null>(null);
  const updateLogButtonRef = useRef<HTMLButtonElement>(null);
  const resetTriggerRef = useRef<HTMLElement | null>(null);
  const feedbackTriggerRef = useRef<HTMLElement | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const confirmReset = (doReset: () => void) => {
    resetTriggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPendingReset(() => doReset);
  };

  function showOrderFeedback(stage: 'first' | 'final', message: string) {
    feedbackTriggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setFeedbackStage(stage);
    setOrderFeedback(message);
  }

  useEffect(() => {
    setSelectedStratumId(null);
    setOrderDraft(emptyLayerSlots());
    setFinalOrderDraft(emptyLayerSlots());
    setSelectedReasons([]);
    setHypothesisNote('');
    setEventOrderDraft(emptyEventSlots());
    setSelectedEventId(null);
    setShowFinalOrder(false);
    setGateBlocked(false);
    setEventsSubmitted(false);
    setHypothesisSubmitted(false);
    setOrderFeedback(null);
    setFeedbackStage(null);
    setReasonError(null);
  }, [state.missionIndex]);

  useEffect(() => {
    setSelectedStratumId(null);
  }, [phase, showFinalOrder]);

  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    mainRef.current?.focus({ preventScroll: true });
  }, [phase, showFinalOrder]);

  function placeInOrder(
    draft: (string | null)[],
    setDraft: (draft: (string | null)[]) => void,
    id: string,
    slotIndex: number,
  ) {
    const next = draft.slice();
    const previousIndex = next.indexOf(id);
    if (previousIndex >= 0) next[previousIndex] = null;
    next[slotIndex] = id;
    setDraft(next);
  }

  function undoOrder(
    draft: (string | null)[],
    setDraft: (draft: (string | null)[]) => void,
  ) {
    const next = draft.slice();
    for (let index = next.length - 1; index >= 0; index -= 1) {
      if (next[index] !== null) {
        next[index] = null;
        break;
      }
    }
    setDraft(next);
  }

  function toggleReason(id: string) {
    setSelectedReasons((previous) =>
      previous.includes(id) ? previous.filter((reason) => reason !== id) : [...previous, id],
    );
    setReasonError(null);
  }

  const isLastMission = state.missionIndex >= state.missionCount - 1;
  const firstOrderSubmit = () => {
    const order = orderDraft.filter((id): id is string => id !== null);
    const result = checkOrder(order, currentCase.acceptedOrders);
    if (result.ok || result.reason !== 'wrong-order') {
      actions.submitFirstOrder(order, result);
      return;
    }
    showOrderFeedback('first', pickFeedback({ type: 'order-wrong', condition: 'undisturbed' }));
  };

  const finalOrderSubmit = () => {
    if (state.openedClues.length < 1) {
      setGateBlocked(true);
      return;
    }
    const order = finalOrderDraft.filter((id): id is string => id !== null);
    const reasonResult = checkReasons(selectedReasons, currentCase.requiredReasonIds);
    if (!reasonResult.ok) {
      const missingNames = reasonResult.missing.map((id) => REASON_BY_ID[id]?.label ?? id);
      setReasonError(`빠진 필수 근거: ${missingNames.join(', ')}. 필수 근거 카드를 골라 주세요.`);
      return;
    }
    setReasonError(null);
    const result = checkOrder(order, currentCase.acceptedOrders);
    if (result.ok || result.reason !== 'wrong-order') {
      actions.submitFinalOrder(order, selectedReasons, result, reasonResult);
      return;
    }
    showOrderFeedback('final', pickFeedback({ type: 'order-wrong', condition: 'undisturbed' }));
  };

  const body =
    phase === 'intro' ? (
      <IntroScreen
        currentCase={currentCase}
        relativeAgeNotice={RELATIVE_AGE_NOTICE}
        onStart={actions.observe}
      />
    ) : phase === 'observe' ? (
      <ObserveScreen
        currentCase={currentCase}
        selectedStratumId={selectedStratumId}
        onSelectStratum={setSelectedStratumId}
        onComplete={actions.finishObserve}
      />
    ) : phase === 'order-first' ? (
      <FirstOrderScreen
        currentCase={currentCase}
        layerStrata={layerStrata}
        orderDraft={orderDraft}
        selectedStratumId={selectedStratumId}
        onSelectStratum={setSelectedStratumId}
        onPlace={(slotIndex) => {
          if (!selectedStratumId) return;
          placeInOrder(orderDraft, setOrderDraft, selectedStratumId, slotIndex);
          setSelectedStratumId(null);
        }}
        onUndo={() => undoOrder(orderDraft, setOrderDraft)}
        onReset={() => confirmReset(() => setOrderDraft(emptyLayerSlots()))}
        onSubmit={firstOrderSubmit}
      />
    ) : phase === 'clues' ? (
      <ClueScreen
        currentCase={currentCase}
        openedClues={state.openedClues}
        onOpenClue={(id) => {
          actions.openClue(id);
          setGateBlocked(false);
        }}
        showFinalOrder={showFinalOrder}
        onStartFinalOrder={() => {
          setSelectedStratumId(null);
          setReasonError(null);
          setShowFinalOrder(true);
        }}
        onBackToClues={() => setShowFinalOrder(false)}
        layerStrata={layerStrata}
        finalOrderDraft={finalOrderDraft}
        selectedStratumId={selectedStratumId}
        onSelectStratum={setSelectedStratumId}
        onPlace={(slotIndex) => {
          if (!selectedStratumId) return;
          placeInOrder(finalOrderDraft, setFinalOrderDraft, selectedStratumId, slotIndex);
          setSelectedStratumId(null);
        }}
        onUndo={() => undoOrder(finalOrderDraft, setFinalOrderDraft)}
        onReset={() => confirmReset(() => setFinalOrderDraft(emptyLayerSlots()))}
        onSubmit={finalOrderSubmit}
        submitDisabled={gateBlocked}
        firstHypothesis={state.firstHypothesis}
        selectedReasons={selectedReasons}
        onToggleReason={toggleReason}
        hypothesisNote={hypothesisNote}
        onNoteChange={setHypothesisNote}
        gateBlocked={gateBlocked}
        reasonError={reasonError}
      />
    ) : phase === 'events' ? (
      <EventsScreen
        currentCase={currentCase}
        eventOrderDraft={eventOrderDraft}
        selectedEventId={selectedEventId}
        onPlace={(eventId, slotIndex) => {
          placeInOrder(eventOrderDraft, setEventOrderDraft, eventId, slotIndex);
          setSelectedEventId(null);
        }}
        onSelectEvent={setSelectedEventId}
        onUndo={() => undoOrder(eventOrderDraft, setEventOrderDraft)}
        onReset={() => confirmReset(() => setEventOrderDraft(emptyEventSlots()))}
        onSubmit={() => {
          const order = eventOrderDraft.filter((id): id is string => id !== null);
          actions.submitEvents(order, checkOrder(order, currentCase.acceptedEventOrders));
          setEventsSubmitted(true);
        }}
        submitted={eventsSubmitted}
      />
    ) : phase === 'hypothesis' ? (
      <HypothesisScreen
        currentCase={currentCase}
        assessment={state.assessment}
        firstHypothesis={state.firstHypothesis}
        finalOrder={state.finalHypothesis?.order ?? []}
        selectedReasons={selectedReasons}
        onToggleReason={toggleReason}
        note={hypothesisNote}
        onNoteChange={setHypothesisNote}
        onSubmit={() => {
          actions.submitHypothesis(hypothesisNote.trim());
          setHypothesisSubmitted(true);
        }}
        submitted={hypothesisSubmitted}
      />
    ) : (
      <ResultScreen
        currentCase={currentCase}
        firstHypothesis={state.firstHypothesis}
        finalHypothesis={state.finalHypothesis}
        eventOrder={state.eventOrder}
        openedClues={state.openedClues}
        hypothesisNote={state.hypothesisNote}
        assessment={state.assessment}
        onNext={actions.nextMission}
        onReset={() => confirmReset(actions.reset)}
        onHome={actions.restartAll}
        isLastMission={isLastMission}
      />
    );

  return (
    <main ref={mainRef} className="st-app" tabIndex={-1}>
      <MissionHeader
        missionIndex={state.missionIndex}
        missionCount={state.missionCount}
        updateLogOpen={updateLogOpen}
        updateLogButtonRef={updateLogButtonRef}
        onOpenUpdateLog={() => setUpdateLogOpen(true)}
      />
      {body}
      <MissionDialogs
        pendingReset={pendingReset}
        onCancelReset={() => setPendingReset(null)}
        onConfirmReset={() => {
          pendingReset?.();
          setPendingReset(null);
        }}
        resetReturnFocusRef={resetTriggerRef}
        updateLogOpen={updateLogOpen}
        onCloseUpdateLog={() => setUpdateLogOpen(false)}
        updateLogReturnFocusRef={updateLogButtonRef}
        orderFeedback={orderFeedback}
        onDismissFeedback={() => {
          setOrderFeedback(null);
          setFeedbackStage(null);
        }}
        onContinueFeedback={() => {
          const order =
            feedbackStage === 'final'
              ? finalOrderDraft.filter((id): id is string => id !== null)
              : orderDraft.filter((id): id is string => id !== null);
          if (feedbackStage === 'final') {
            actions.submitFinalOrder(
              order,
              selectedReasons,
              checkOrder(order, currentCase.acceptedOrders),
              checkReasons(selectedReasons, currentCase.requiredReasonIds),
            );
          } else {
            actions.submitFirstOrder(order, checkOrder(order, currentCase.acceptedOrders));
          }
          setOrderFeedback(null);
          setFeedbackStage(null);
        }}
        feedbackReturnFocusRef={feedbackTriggerRef}
      />
    </main>
  );
}
