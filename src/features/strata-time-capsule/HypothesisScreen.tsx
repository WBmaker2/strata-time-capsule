import { HypothesisPanel } from './HypothesisPanel';
import type { HypothesisEntry, MissionAssessment, StrataCase } from '@/types';

type Props = {
  currentCase: StrataCase;
  assessment: MissionAssessment;
  firstHypothesis: HypothesisEntry | null;
  finalOrder: (string | null)[];
  selectedReasons: string[];
  onToggleReason: (id: string) => void;
  note: string;
  onNoteChange: (note: string) => void;
  onSubmit: () => void;
  submitted: boolean;
};

export function HypothesisScreen({
  currentCase,
  assessment,
  firstHypothesis,
  finalOrder,
  selectedReasons,
  onToggleReason,
  note,
  onNoteChange,
  onSubmit,
  submitted,
}: Props) {
  return (
    <section className="st-hypothesis" aria-labelledby="st-hypothesis-page-heading">
      <h2 id="st-hypothesis-page-heading" className="st-page-title">생각 비교하기</h2>
      <p className="st-section-desc">
        처음 생각과 단서를 적용한 생각을 비교하고 생각 정리 문장을 완성해요.
      </p>
      {assessment.eventOrder && !assessment.eventOrder.ok && (
        <p className="st-gate-hint st-gate-hint--blocked" role="alert">
          앞 단계의 사건 순서가 정답과 달랐어요. 결과에서 사건 순서를 다시 확인해 보세요.
        </p>
      )}
      <div className="st-layout st-layout--single">
        <div className="st-layout__side">
          <HypothesisPanel
            firstHypothesis={firstHypothesis}
            finalOrder={finalOrder}
            requiredReasonIds={currentCase.requiredReasonIds}
            selectedReasons={selectedReasons}
            onToggleReason={onToggleReason}
            note={note}
            onNoteChange={onNoteChange}
            onSubmit={onSubmit}
            strata={currentCase.strata}
            submitted={submitted}
          />
        </div>
      </div>
    </section>
  );
}
