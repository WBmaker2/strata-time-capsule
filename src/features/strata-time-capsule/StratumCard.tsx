/**
 * 지층 카드 (사양서 11.3, 12절)
 * - 색 견본 + 패턴 아이콘 + 이름 + 화석 라벨 (색 비의존, 사양서 12절)
 * - 층은 button, 침식면·암맥은 관찰용 설명 카드로 구분
 * - button 요소, aria-pressed, 터치 영역 44px+ (사양서 12절)
 */
import type { Stratum } from '@/types';
import { FOSSIL_BY_ID } from '@/data/fossilClues';
import { positionLabel, intrusionLabel, erosionLabel } from '@/lib/accessibilityLabels';

type Props = {
  stratum: Stratum;
  all: Stratum[];
  selected: boolean;
  placed: boolean;
  onSelect?: () => void;
};

/** visualPattern → 짧은 텍스트 설명(패턴 단서). 색 외 보조 (사양서 12절). */
function patternWord(visualPattern: string): string {
  if (visualPattern.includes('coarse')) return '거친 알갱이';
  if (visualPattern.includes('thin-lines')) return '가는 줄무늬';
  if (visualPattern.includes('sand')) return '고운 알갱이';
  if (visualPattern.includes('mud')) return '어두운 진흙';
  if (visualPattern.includes('bright-line')) return '밝은 사선(가로지름)';
  if (visualPattern.includes('dashed')) return '점선(빈틈)';
  return '무늬';
}

export function StratumCard({ stratum, all, selected, placed, onSelect }: Props) {
  const fossils = stratum.fossilIds.map((id) => FOSSIL_BY_ID[id]?.label ?? id);
  const isLayer = stratum.kind === 'layer';
  let a11yBase: string;
  if (stratum.kind === 'intrusion') a11yBase = intrusionLabel(stratum);
  else if (stratum.kind === 'erosionSurface') a11yBase = erosionLabel(stratum);
  else a11yBase = positionLabel(stratum, all);

  const fullA11y = [
    stratum.name,
    a11yBase,
    patternWord(stratum.visualPattern),
    fossils.length ? `화석: ${fossils.join(', ')}` : '화석 없음',
    isLayer ? '' : '관찰용 요소',
    selected ? '선택됨' : '',
    placed ? '배치됨' : '',
  ]
    .filter(Boolean)
    .join('. ');

  const className = [
    'st-stratum-card',
    selected ? 'st-stratum-card--selected' : '',
    placed ? 'st-stratum-card--placed' : '',
    !isLayer ? 'st-stratum-card--static' : '',
    `st-stratum-card--${stratum.kind}`,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {/* 색 견본 (colorVar) + 패턴 텍스처 오버레이 */}
      <span
        className="st-stratum-card__swatch"
        style={{ background: `var(${stratum.colorVar})` }}
        aria-hidden="true"
      >
        <span className={`st-stratum-card__pattern st-stratum-card__pattern--${stratum.visualPattern}`} />
      </span>
      <span className="st-stratum-card__body">
        <span className="st-stratum-card__name">{stratum.name}</span>
        <span className="st-stratum-card__pattern-word">{patternWord(stratum.visualPattern)}</span>
        {fossils.length > 0 && (
          <span className="st-stratum-card__fossils">
            {fossils.map((f) => (
              <span key={f} className="st-stratum-card__fossil-chip">{f}</span>
            ))}
          </span>
        )}
      </span>
      {!isLayer && <span className="st-stratum-card__status">관찰용 요소</span>}
    </>
  );

  if (!isLayer) {
    return <div className={className} role="group" aria-disabled="true" aria-label={fullA11y}>{content}</div>;
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={fullA11y}
    >
      {content}
    </button>
  );
}
