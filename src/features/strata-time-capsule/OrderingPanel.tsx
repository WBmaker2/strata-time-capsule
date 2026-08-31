/**
 * 층 순서 세우기 패널 (사양서 9.m1, 11.2)
 * - 1차 순서와 최종 순서에서 공통으로 쓰이는 "카드 선택 → 칸 클릭" UI
 * - 부모가 order 초안/셋터/selectedStratum을 들고 있음(제어)
 * - 되돌리기/처음부터/제출 버튼
 */
import type { Stratum } from '@/types';
import { StrataDiagram } from './StrataDiagram';
import { StratumCard } from './StratumCard';

type Props = {
  headingId: string;
  title: string;
  desc: string;
  strata: Stratum[];
  layerStrata: Stratum[];
  diagramLabel: string;
  orderDraft: (string | null)[];
  selectedStratumId: string | null;
  onSelectStratum: (id: string) => void;
  onPlace: (slotIndex: number) => void;
  onUndo: () => void;
  onReset: () => void;
  onSubmit: () => void;
  submitLabel: string;
  submitDisabled: boolean;
  /** 최종 순서일 때 보여줄 추가 콘텐츠(근거/회고 등). */
  extra?: React.ReactNode;
  /** 최종 화면에서 '단서로 돌아가기' 같은 보조 버튼. */
  secondaryAction?: React.ReactNode;
};

const layerName = (layerStrata: Stratum[], id: string | null): string =>
  id ? layerStrata.find((s) => s.id === id)?.name ?? '' : '';

export function OrderingPanel({
  headingId,
  title,
  desc,
  strata,
  layerStrata,
  diagramLabel,
  orderDraft,
  selectedStratumId,
  onSelectStratum,
  onPlace,
  onUndo,
  onReset,
  onSubmit,
  submitLabel,
  submitDisabled,
  extra,
  secondaryAction,
}: Props) {
  const placedSet = new Set(orderDraft.filter((x): x is string => x !== null));
  const ready = orderDraft.every((s) => s !== null);
  const selectedName = layerName(layerStrata, selectedStratumId);
  const actions = (
    <div className="st-order-actions">
      <button type="button" className="st-button st-button--ghost" onClick={onUndo}>
        되돌리기
      </button>
      <button type="button" className="st-button st-button--ghost" onClick={onReset}>
        처음부터
      </button>
      {secondaryAction}
      <button
        type="button"
        className="st-button st-button--primary st-button--next-step"
        onClick={onSubmit}
        disabled={!ready || submitDisabled}
      >
        {submitLabel}
      </button>
    </div>
  );

  return (
    <section className="st-order" aria-labelledby={headingId}>
      <h2 id={headingId} className="st-page-title">{title}</h2>
      <p className="st-section-desc">{desc}</p>
      <div className="st-layout">
        <div className="st-layout__diagram">
          <StrataDiagram strata={strata} ariaLabel={diagramLabel} />
        </div>
        <div className="st-layout__side">
          <p className="st-side-caption">
            {selectedStratumId
              ? `'${selectedName}'을(를) 놓을 칸을 누르세요.`
              : '층 카드를 고른 뒤 칸을 눌러 배치해요.'}
          </p>
          <ul className="st-card-list">
            {layerStrata.map((s) => (
              <li key={s.id}>
                <StratumCard
                  stratum={s}
                  all={strata}
                  selected={selectedStratumId === s.id}
                  placed={placedSet.has(s.id)}
                  onSelect={() => onSelectStratum(s.id)}
                />
              </li>
            ))}
          </ul>
          <ol className="st-slot-list" aria-label="순서 칸 (먼저 형성 순)">
            {orderDraft.map((id, i) => (
              <li key={i} className="st-slot-item">
                <span className="st-slot-index">{i + 1}번</span>
                <button
                  type="button"
                  className={[
                    'st-slot',
                    id ? 'st-slot--filled' : '',
                    selectedStratumId ? 'st-slot--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onPlace(i)}
                  disabled={!selectedStratumId}
                  aria-label={`${i + 1}번 칸${id ? `, ${layerName(layerStrata, id)} 배치됨` : ', 비어 있음'}`}
                >
                  {id ? (
                    <span className="st-slot-label">{layerName(layerStrata, id)}</span>
                  ) : (
                    <span className="st-slot-empty">빈 칸</span>
                  )}
                  {i === 0 && <span className="st-slot-tag st-slot-tag--first">먼저 형성</span>}
                  {i === orderDraft.length - 1 && orderDraft.length > 1 && (
                    <span className="st-slot-tag st-slot-tag--last">나중 형성</span>
                  )}
                </button>
              </li>
            ))}
          </ol>
          {!extra && actions}
          {!ready && (
            <p className="st-slots-progress">
              {placedSet.size} / {orderDraft.length} 배치
            </p>
          )}
        </div>
      </div>
      {extra && (
        <div className="st-order-followup">
          {extra}
          {actions}
        </div>
      )}
    </section>
  );
}
