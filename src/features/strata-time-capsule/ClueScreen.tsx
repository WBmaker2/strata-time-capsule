import { FossilCluePanel } from './FossilCluePanel';
import { HypothesisPanel } from './HypothesisPanel';
import { OrderingPanel } from './OrderingPanel';
import { StrataDiagram } from './StrataDiagram';
import type { HypothesisEntry, StrataCase } from '@/types';

type Props = {
  currentCase: StrataCase;
  openedClues: string[];
  onOpenClue: (id: string) => void;
  showFinalOrder: boolean;
  onStartFinalOrder: () => void;
  onBackToClues: () => void;
  layerStrata: StrataCase['strata'];
  finalOrderDraft: (string | null)[];
  selectedStratumId: string | null;
  onSelectStratum: (id: string) => void;
  onPlace: (slotIndex: number) => void;
  onUndo: () => void;
  onReset: () => void;
  onSubmit: () => void;
  submitDisabled: boolean;
  firstHypothesis: HypothesisEntry | null;
  selectedReasons: string[];
  onToggleReason: (id: string) => void;
  hypothesisNote: string;
  onNoteChange: (note: string) => void;
  gateBlocked: boolean;
  reasonError: string | null;
};

export function ClueScreen({
  currentCase,
  openedClues,
  onOpenClue,
  showFinalOrder,
  onStartFinalOrder,
  onBackToClues,
  layerStrata,
  finalOrderDraft,
  selectedStratumId,
  onSelectStratum,
  onPlace,
  onUndo,
  onReset,
  onSubmit,
  submitDisabled,
  firstHypothesis,
  selectedReasons,
  onToggleReason,
  hypothesisNote,
  onNoteChange,
  gateBlocked,
  reasonError,
}: Props) {
  const body = showFinalOrder ? (
    <OrderingPanel
      headingId="st-order-final-heading"
      title="최종 순서 세우기"
      desc="단서를 적용해 순서를 다시 세워요. 아래에서 근거도 함께 골라 보세요."
      strata={currentCase.strata}
      layerStrata={layerStrata}
      diagramLabel={`${currentCase.title} 단면`}
      orderDraft={finalOrderDraft}
      selectedStratumId={selectedStratumId}
      onSelectStratum={onSelectStratum}
      onPlace={onPlace}
      onUndo={onUndo}
      onReset={onReset}
      submitLabel="최종 순서 확인"
      submitDisabled={submitDisabled}
      extra={
        <HypothesisPanel
          firstHypothesis={firstHypothesis}
          finalOrder={finalOrderDraft}
          requiredReasonIds={currentCase.requiredReasonIds}
          selectedReasons={selectedReasons}
          onToggleReason={onToggleReason}
          note={hypothesisNote}
          onNoteChange={onNoteChange}
          onSubmit={() => undefined}
          strata={currentCase.strata}
          showNote={false}
          hideSubmit
        />
      }
      secondaryAction={
        <button type="button" className="st-button st-button--ghost" onClick={onBackToClues}>
          단서로 돌아가기
        </button>
      }
      onSubmit={onSubmit}
    />
  ) : (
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
            openedClues={openedClues}
            onOpenClue={onOpenClue}
          />
          <div className="st-clues-actions">
            {openedClues.length === 0 ? (
              <p className="st-gate-hint" role="status">
                참고 자료를 먼저 열어봐요. 그래야 더 정확한 순서를 정할 수 있어요.
              </p>
            ) : (
              <button
                type="button"
                className="st-button st-button--primary st-button--next-step"
                onClick={onStartFinalOrder}
              >
                최종 순서 세우기
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <>
      {body}
      {showFinalOrder && gateBlocked && (
        <p className="st-gate-hint st-gate-hint--blocked" role="alert">
          참고 자료를 먼저 열어봐요.
        </p>
      )}
      {showFinalOrder && reasonError && (
        <p className="st-gate-hint st-gate-hint--blocked" role="alert">
          {reasonError}
        </p>
      )}
    </>
  );
}
