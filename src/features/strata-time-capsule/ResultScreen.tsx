import { ResultCard } from './ResultCard';
import type { HypothesisEntry, MissionAssessment, StrataCase } from '@/types';

type Props = {
  currentCase: StrataCase;
  firstHypothesis: HypothesisEntry | null;
  finalHypothesis: HypothesisEntry | null;
  eventOrder: string[];
  openedClues: string[];
  hypothesisNote: string;
  assessment: MissionAssessment;
  onNext: () => void;
  onReset: () => void;
  onHome: () => void;
  isLastMission: boolean;
};

export function ResultScreen({
  currentCase,
  firstHypothesis,
  finalHypothesis,
  eventOrder,
  openedClues,
  hypothesisNote,
  assessment,
  onNext,
  onReset,
  onHome,
  isLastMission,
}: Props) {
  return (
    <section className="st-result" aria-labelledby="st-result-page-heading">
      <h2 id="st-result-page-heading" className="st-page-title">결과</h2>
      <div className="st-layout st-layout--single">
        <div className="st-layout__side">
          <ResultCard
            currentCase={currentCase}
            firstHypothesis={firstHypothesis}
            finalHypothesis={finalHypothesis}
            eventOrder={eventOrder}
            openedClues={openedClues}
            hypothesisNote={hypothesisNote}
            assessment={assessment}
            onNext={onNext}
            onReset={onReset}
            onHome={onHome}
            isLastMission={isLastMission}
          />
        </div>
      </div>
    </section>
  );
}
