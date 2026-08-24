import { StrataDiagram } from './StrataDiagram';
import { StratumCard } from './StratumCard';
import type { StrataCase } from '@/types';

type Props = {
  currentCase: StrataCase;
  selectedStratumId: string | null;
  onSelectStratum: (id: string) => void;
  onComplete: () => void;
};

export function ObserveScreen({
  currentCase,
  selectedStratumId,
  onSelectStratum,
  onComplete,
}: Props) {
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
            onSelectStratum={onSelectStratum}
            ariaLabel={`${currentCase.title} 단면`}
          />
          <p className="st-diagram-hint">
            위쪽이 새로 형성, 아래쪽이 먼저 형성이에요. (정확한 연도는 알 수 없어요.)
          </p>
        </div>
        <div className="st-layout__side">
          <ul className="st-card-list">
            {currentCase.strata.map((stratum) => (
              <li key={stratum.id}>
                <StratumCard
                  stratum={stratum}
                  all={currentCase.strata}
                  selected={selectedStratumId === stratum.id}
                  placed={false}
                  onSelect={() => onSelectStratum(stratum.id)}
                />
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="st-button st-button--primary st-button--next-step"
            onClick={onComplete}
          >
            관찰 완료
          </button>
        </div>
      </div>
    </section>
  );
}
