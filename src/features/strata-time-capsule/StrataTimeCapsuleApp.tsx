/**
 * 지층 시간 캡슐 최상위 컴포넌트 (사양서 11.1)
 * - useStrataInvestigation 훅으로 상태머신 구동
 * - 로컬 UI 상태: 선택 층, 순서 초안, 선택 근거, 회고 메모, 사건 순서 초안,
 *   단서 보관소 내 '최종 순서 세우기' 보기 전환, 업데이트 내역 펼침
 * - phase별로 패널을 라우팅. 반응형: 넓으면 단면+측면, 좁으면 세로 (사양서 12절)
 */
import { useEffect, useState } from 'react';
import { useStrataInvestigation } from './useStrataInvestigation';
import { StrataDiagram } from './StrataDiagram';
import { StratumCard } from './StratumCard';
import { FossilCluePanel } from './FossilCluePanel';
import { EventOrderPanel } from './EventOrderPanel';
import { HypothesisPanel } from './HypothesisPanel';
import { OrderingPanel } from './OrderingPanel';
import { ResultCard } from './ResultCard';
import { RELATIVE_AGE_NOTICE } from '@/data/feedbackRules';
import { UPDATE_LOG } from '@/data/updateLog';
import { checkOrder, pickFeedback } from '@/lib/strataValidation';

const NOTE_TEMPLATE = '나는 ___ 단서 때문에 ___의 순서를 ___에서 ___로 바꾸었어요.';

export function StrataTimeCapsuleApp() {
  const { state, currentCase, actions } = useStrataInvestigation();
  const { phase } = state;

  // --- 로컬 UI 초안 상태 (제출 시 머신에 반영) ---
  const [selectedStratumId, setSelectedStratumId] = useState<string | null>(null);
  const layerStrata = currentCase.strata.filter((s) => s.kind === 'layer');
  const emptyLayerSlots = (): (string | null)[] => Array(layerStrata.length).fill(null);
  const [orderDraft, setOrderDraft] = useState<(string | null)[]>(emptyLayerSlots());
  const [finalOrderDraft, setFinalOrderDraft] = useState<(string | null)[]>(emptyLayerSlots());
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [hypothesisNote, setHypothesisNote] = useState<string>('');
  const emptyEventSlots = (): (string | null)[] =>
    Array(currentCase.events.length).fill(null);
  const [eventOrderDraft, setEventOrderDraft] = useState<(string | null)[]>(emptyEventSlots());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  // clues phase 내 sub-step: 최종 순서 보기 전환
  const [showFinalOrder, setShowFinalOrder] = useState(false);
  const [gateBlocked, setGateBlocked] = useState(false);
  const [updateLogOpen, setUpdateLogOpen] = useState(false);
  const [eventsSubmitted, setEventsSubmitted] = useState(false);
  const [hypothesisSubmitted, setHypothesisSubmitted] = useState(false);
  // "처음부터" 확인 모달 (파괴적 액션 보호 - 가이드라인 Navigation & State)
  const [pendingReset, setPendingReset] = useState<null | (() => void)>(null);
  const confirmReset = (doReset: () => void) => setPendingReset(() => doReset);
  // 순서 점검 피드백 (사양서 10.3 관찰 유도 - F1)
  const [orderFeedback, setOrderFeedback] = useState<string | null>(null);
  const [feedbackStage, setFeedbackStage] = useState<'first' | 'final' | null>(null);

  // 미션이 바뀌면 로컬 초안 초기화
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.missionIndex]);

  const isLastMission = state.missionIndex >= state.missionCount - 1;

  // --- 순서 배치 헬퍼 ---
  function placeInOrder(
    draft: (string | null)[],
    setDraft: (d: (string | null)[]) => void,
    id: string,
    slotIndex: number,
  ) {
    const next = draft.slice();
    const prevIdx = next.indexOf(id);
    if (prevIdx >= 0) next[prevIdx] = null;
    next[slotIndex] = id;
    setDraft(next);
  }
  function undoOrder(
    draft: (string | null)[],
    setDraft: (d: (string | null)[]) => void,
  ) {
    const next = draft.slice();
    for (let i = next.length - 1; i >= 0; i--) {
      if (next[i] !== null) {
        next[i] = null;
        break;
      }
    }
    setDraft(next);
  }

  // ---- 페이즈별 화면 ----
  function renderIntro() {
    return (
      <section className="st-intro" aria-labelledby="st-intro-heading">
        <p className="st-eyebrow">미션 {state.missionIndex + 1} / {state.missionCount}</p>
        <h2 id="st-intro-heading" className="st-page-title">{currentCase.title}</h2>
        <p className="st-notice" role="note">{RELATIVE_AGE_NOTICE}</p>
        <p className="st-brief">{currentCase.brief}</p>

        <div className="st-intro-actions">
          <button type="button" className="st-button st-button--primary" onClick={actions.observe}>
            조사 시작
          </button>
        </div>
      </section>
    );
  }

  function renderObserve() {
    return (
      <section className="st-observe" aria-labelledby="st-observe-heading">
        <h2 id="st-observe-heading" className="st-page-title">단면 관찰하기</h2>
        <p className="st-section-desc">
          층을 하나씩 골라보세요. 위·아래 위치, 색, 무늬, 화석을 관찰해요.
        </p>
        <div className="st-layout">
          <div className="st-layout__diagram">
            <StrataDiagram
              strata={currentCase.strata}
              selectedStratumId={selectedStratumId}
              onSelectStratum={setSelectedStratumId}
              ariaLabel={`${currentCase.title} 단면`}
            />
            <p className="st-diagram-hint">
              위쪽이 새로 형성, 아래쪽이 먼저 형성이에요. (정확한 연도는 알 수 없어요.)
            </p>
          </div>
          <div className="st-layout__side">
            <ul className="st-card-list">
              {currentCase.strata.map((s) => (
                <li key={s.id}>
                  <StratumCard
                    stratum={s}
                    all={currentCase.strata}
                    selected={selectedStratumId === s.id}
                    placed={false}
                    onSelect={() => setSelectedStratumId(s.id)}
                  />
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="st-button st-button--primary"
              onClick={actions.finishObserve}
            >
              관찰 완료
            </button>
          </div>
        </div>
      </section>
    );
  }

  function renderClues() {
    return (
      <section className="st-clues" aria-labelledby="st-clues-heading">
        <h2 id="st-clues-heading" className="st-page-title">참고 자료 보기</h2>
        <p className="st-section-desc">
          참고 자료를 하나씩 열어 보세요. 자료를 보면 더 정확한 순서를 정할 수 있어요.
        </p>
        <div className="st-layout">
          <div className="st-layout__diagram">
            <StrataDiagram strata={currentCase.strata} ariaLabel={`${currentCase.title} 단면`} />
          </div>
          <div className="st-layout__side">
            <FossilCluePanel
              fossils={currentCase.fossils}
              strata={currentCase.strata}
              openedClues={state.openedClues}
              onOpenClue={(id) => {
                actions.openClue(id);
                setGateBlocked(false);
              }}
            />
            <div className="st-clues-actions">
              {state.openedClues.length === 0 ? (
                <p className="st-gate-hint" role="status">
                  참고 자료를 먼저 열어봐요. 그래야 더 정확한 순서를 정할 수 있어요!
                </p>
              ) : !showFinalOrder ? (
                <button
                  type="button"
                  className="st-button st-button--primary"
                  onClick={() => setShowFinalOrder(true)}
                >
                  최종 순서 세우기
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    );
  }

  function renderEvents() {
    return (
      <section className="st-events" aria-labelledby="st-events-heading">
        <h2 id="st-events-heading" className="st-page-title">사건 순서 세우기</h2>
        <p className="st-section-desc">
          이 단면에서 일어난 사건들을 먼저 일어난 순서대로 놓아 보세요.
        </p>
        <div className="st-layout st-layout--single">
          <div className="st-layout__side">
            <EventOrderPanel
              events={currentCase.events}
              currentOrder={eventOrderDraft}
              onPlace={(evId, slot) => {
                placeInOrder(eventOrderDraft, setEventOrderDraft, evId, slot);
                setSelectedEventId(null);
              }}
              selectedEventId={selectedEventId}
              onSelectEvent={(id) => setSelectedEventId(id)}
              onUndo={() => undoOrder(eventOrderDraft, setEventOrderDraft)}
              onReset={() => confirmReset(() => setEventOrderDraft(emptyEventSlots()))}
              onSubmit={() => {
                const order = eventOrderDraft.filter((x): x is string => x !== null);
                actions.submitEvents(order);
                setEventsSubmitted(true);
              }}
              submitted={eventsSubmitted}
            />
          </div>
        </div>
      </section>
    );
  }

  function renderHypothesis() {
    return (
      <section className="st-hypothesis" aria-labelledby="st-hypothesis-page-heading">
        <h2 id="st-hypothesis-page-heading" className="st-page-title">생각 비교하기</h2>
        <p className="st-section-desc">
          처음 생각과 단서를 적용한 생각을 비교하고 회고 문장을 완성해요.
        </p>
        <div className="st-layout st-layout--single">
          <div className="st-layout__side">
            <HypothesisPanel
              firstHypothesis={state.firstHypothesis}
              finalOrder={state.finalHypothesis?.order ?? []}
              selectedReasons={selectedReasons}
              onToggleReason={(id) =>
                setSelectedReasons((prev) =>
                  prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
                )
              }
              note={hypothesisNote}
              onNoteChange={setHypothesisNote}
              onSubmit={() => {
                actions.submitHypothesis(hypothesisNote || NOTE_TEMPLATE);
                setHypothesisSubmitted(true);
              }}
              strata={currentCase.strata}
              submitted={hypothesisSubmitted}
            />
          </div>
        </div>
      </section>
    );
  }

  function renderResult() {
    return (
      <section className="st-result" aria-labelledby="st-result-page-heading">
        <h2 id="st-result-page-heading" className="st-page-title">결과</h2>
        <div className="st-layout st-layout--single">
          <div className="st-layout__side">
            <ResultCard
              currentCase={currentCase}
              firstHypothesis={state.firstHypothesis}
              finalHypothesis={state.finalHypothesis}
              eventOrder={state.eventOrder}
              openedClues={state.openedClues}
              hypothesisNote={state.hypothesisNote}
              onNext={actions.nextMission}
              onReset={() => confirmReset(actions.reset)}
              onHome={actions.restartAll}
              isLastMission={isLastMission}
            />
          </div>
        </div>
      </section>
    );
  }

  // 페이즈 라우팅. clues + showFinalOrder → 최종 순서(OrderingPanel) 화면.
  let body: JSX.Element;
  if (phase === 'intro') body = renderIntro();
  else if (phase === 'observe') body = renderObserve();
  else if (phase === 'order-first') {
    body = (
      <OrderingPanel
        headingId="st-order-first-heading"
        title="1차 순서 세우기"
        desc="단서를 열기 전, 먼저 형성된 층(오래됨)부터 차례로 칸에 놓아 보세요. 카드를 고른 뒤 칸을 눌러요."
        strata={currentCase.strata}
        layerStrata={layerStrata}
        diagramLabel={`${currentCase.title} 단면`}
        orderDraft={orderDraft}
        selectedStratumId={selectedStratumId}
        onSelectStratum={setSelectedStratumId}
        onPlace={(i) =>
          selectedStratumId && placeInOrder(orderDraft, setOrderDraft, selectedStratumId, i)
        }
        onUndo={() => undoOrder(orderDraft, setOrderDraft)}
        onReset={() => confirmReset(() => setOrderDraft(emptyLayerSlots()))}
        submitLabel="1차 순서 제출"
        submitDisabled={false}
        onSubmit={() => {
          const order = orderDraft.filter((x): x is string => x !== null);
          const result = checkOrder(order, currentCase.acceptedOrders);
          if (result.ok) {
            actions.submitFirstOrder(order);
          } else if (result.reason === 'wrong-order') {
            // 사양서 10.3: 틀려도 다음으로 넘어가되 관찰 유도 피드백 (학습)
            setFeedbackStage('first');
            setOrderFeedback(
              pickFeedback({ type: 'order-wrong', condition: 'undisturbed' }),
            );
          } else {
            actions.submitFirstOrder(order);
          }
        }}
      />
    );
  } else if (phase === 'clues') {
    body = showFinalOrder ? (
      <OrderingPanel
        headingId="st-order-final-heading"
        title="최종 순서 세우기"
        desc="단서를 적용해 순서를 다시 세워요. 아래에서 근거도 함께 골라 보세요."
        strata={currentCase.strata}
        layerStrata={layerStrata}
        diagramLabel={`${currentCase.title} 단면`}
        orderDraft={finalOrderDraft}
        selectedStratumId={selectedStratumId}
        onSelectStratum={setSelectedStratumId}
        onPlace={(i) =>
          selectedStratumId &&
          placeInOrder(finalOrderDraft, setFinalOrderDraft, selectedStratumId, i)
        }
        onUndo={() => undoOrder(finalOrderDraft, setFinalOrderDraft)}
        onReset={() => confirmReset(() => setFinalOrderDraft(emptyLayerSlots()))}
        submitLabel="최종 순서 제출"
        submitDisabled={gateBlocked}
        extra={
          <HypothesisPanel
            firstHypothesis={state.firstHypothesis}
            finalOrder={finalOrderDraft}
            selectedReasons={selectedReasons}
            onToggleReason={(id) =>
              setSelectedReasons((prev) =>
                prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
              )
            }
            note={hypothesisNote}
            onNoteChange={setHypothesisNote}
            onSubmit={() => {}}
            strata={currentCase.strata}
            hideSubmit
          />
        }
        secondaryAction={
          <button
            type="button"
            className="st-button st-button--ghost"
            onClick={() => setShowFinalOrder(false)}
          >
            단서로 돌아가기
          </button>
        }
        onSubmit={() => {
          if (state.openedClues.length < 1) {
            setGateBlocked(true);
            return;
          }
          const order = finalOrderDraft.filter((x): x is string => x !== null);
          const result = checkOrder(order, currentCase.acceptedOrders);
          if (result.ok) {
            actions.submitFinalOrder(order, selectedReasons);
          } else if (result.reason === 'wrong-order') {
            setFeedbackStage('final');
            setOrderFeedback(
              pickFeedback({ type: 'order-wrong', condition: 'undisturbed' }),
            );
          } else {
            actions.submitFinalOrder(order, selectedReasons);
          }
        }}
      />
    ) : (
      renderClues()
    );
    if (showFinalOrder && gateBlocked) {
      body = (
        <>
          {body}
          <p className="st-gate-hint st-gate-hint--blocked" role="alert">
            참고 자료를 먼저 열어봐요!
          </p>
        </>
      );
    }
  } else if (phase === 'events') body = renderEvents();
  else if (phase === 'hypothesis') body = renderHypothesis();
  else if (phase === 'result') body = renderResult();
  else body = renderIntro();

  return (
    <main className="st-app">
      <header className="st-app-header">
        <div className="st-app-header__main">
          <h1 className="st-app-title">지층 시간 캡슐</h1>
          <p
            className="st-app-progress"
            aria-label={`미션 진행 ${state.missionIndex + 1} / ${state.missionCount}`}
          >
            미션 {state.missionIndex + 1} / {state.missionCount}
          </p>
        </div>
        <button
          type="button"
          className="st-button st-button--ghost st-update-log__toggle"
          aria-expanded={updateLogOpen}
          aria-controls="st-update-log-content"
          aria-haspopup="dialog"
          onClick={() => setUpdateLogOpen(true)}
        >
          업데이트 내역
        </button>
      </header>
      {body}
      {pendingReset && (
        <div
          className="st-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="st-reset-dialog-title"
        >
          <div className="st-modal">
            <h2 id="st-reset-dialog-title" className="st-modal-title">
              정말 처음부터 다시 할까요?
            </h2>
            <p className="st-modal-desc">지금까지 배치한 걸 모두 지워요.</p>
            <div className="st-modal-actions">
              <button
                type="button"
                className="st-button st-button--ghost"
                autoFocus
                onClick={() => setPendingReset(null)}
              >
                아니오
              </button>
              <button
                type="button"
                className="st-button st-button--primary"
                onClick={() => {
                  pendingReset();
                  setPendingReset(null);
                }}
              >
                네, 처음부터
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 업데이트 내역 모달 - 헤더 버튼으로 어느 화면에서나 열람 (사양서 18절) */}
      {updateLogOpen && (
        <div
          className="st-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="st-update-log-title"
        >
          <div className="st-modal st-update-log-modal">
            <h2 id="st-update-log-title" className="st-modal-title">
              업데이트 내역
            </h2>
            <ul id="st-update-log-content" className="st-update-log__list">
              {UPDATE_LOG.map((u, i) => (
                <li key={i}>
                  <span className="st-update-log__date">{u.date}</span>
                  <span className="st-update-log__content">{u.content}</span>
                </li>
              ))}
            </ul>
            <div className="st-modal-actions">
              <button
                type="button"
                className="st-button st-button--primary"
                autoFocus
                onClick={() => setUpdateLogOpen(false)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 순서 점검 피드백 모달 (사양서 10.3 관찰 유도 - F1)
          틀려도 다음으로 넘어갈 수 있게 하되, 한 번 더 살펴보게 유도. */}
      {orderFeedback && (
        <div
          className="st-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="st-feedback-dialog-title"
        >
          <div className="st-modal">
            <h2 id="st-feedback-dialog-title" className="st-modal-title">
              순서를 다시 살펴볼까요?
            </h2>
            <p className="st-modal-desc">{orderFeedback}</p>
            <div className="st-modal-actions">
              <button
                type="button"
                className="st-button st-button--ghost"
                onClick={() => {
                  setOrderFeedback(null);
                  setFeedbackStage(null);
                }}
              >
                다시 해볼래요
              </button>
              <button
                type="button"
                className="st-button st-button--primary"
                autoFocus
                onClick={() => {
                  const order =
                    feedbackStage === 'final'
                      ? finalOrderDraft.filter((x): x is string => x !== null)
                      : orderDraft.filter((x): x is string => x !== null);
                  if (feedbackStage === 'final') {
                    actions.submitFinalOrder(order, selectedReasons);
                  } else {
                    actions.submitFirstOrder(order);
                  }
                  setOrderFeedback(null);
                  setFeedbackStage(null);
                }}
              >
                그래도 계속할래요
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
