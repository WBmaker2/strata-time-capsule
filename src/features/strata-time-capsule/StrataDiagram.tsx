/**
 * 지층 단면 SVG (사양서 11.3, 12절)
 * - 손으로 만든 SVG, 차트 라이브러리 없음
 * - 색이 아닌 패턴 + 텍스트 라벨로 층을 구분 (사양서 12절 색 비의존 금지)
 * - role="img" + title/desc 로 스크린리더 지원
 * - 층은 role="button" + 키보드(Enter/Space)로 선택 가능
 * - 기울어진 층은 skewX로 표현 (사양서 5.2)
 *
 * 좌표계: data는 0~100. y가 아래로 증가(아래층=오래됨, 사양서 5.2).
 */
import { useId } from 'react';
import type { Stratum, StratumKind } from '@/types';
import { FOSSIL_BY_ID } from '@/data/fossilClues';
import { positionLabel, intrusionLabel, erosionLabel } from '@/lib/accessibilityLabels';

type Props = {
  strata: Stratum[];
  selectedStratumId?: string | null;
  onSelectStratum?: (id: string) => void;
  ariaLabel?: string;
};

/** visualPattern → SVG 패턴 id 매핑. 색 외에 텍스처로 구분(사양서 12절). */
function patternFor(visualPattern: string): string {
  if (visualPattern.includes('coarse')) return 'st-pat-coarse';
  if (visualPattern.includes('thin-lines')) return 'st-pat-thin';
  if (visualPattern.includes('sand')) return 'st-pat-sand';
  if (visualPattern.includes('mud')) return 'st-pat-mud';
  if (visualPattern.includes('bright-line')) return 'st-pat-dike';
  if (visualPattern.includes('dashed')) return 'st-pat-erosion';
  return 'st-pat-sand';
}

/** 사양서 11.3: 화석 종류별 단순 도형. 작은 <g> 반환. */
function FossilIcon({
  fossilId,
  x,
  y,
}: {
  fossilId: string;
  x: number;
  y: number;
}): JSX.Element {
  const fossil = FOSSIL_BY_ID[fossilId];
  const label = fossil?.label ?? fossilId;
  const stroke = 'rgba(20,20,30,0.85)';
  switch (fossilId) {
    case 'f-trilobite':
      // 삼엽충 (등껍질 위에서 본 모양). 출처: Wikipedia/영국지질조사국(BGS) 형태.
      // 가로로 긴 타원(길이:너비≈2:1), 머리쪽이 약간 넓은 알 모양.
      // 머리(cephalon)는 넓은 반원 + 양옆 눈 혹, 몸통(thorax)은 가로 마디,
      // 꼬리(pygidium)는 부챗살. 중심에 axial lobe(가운데 엽).
      return (
        <g
          key={fossilId}
          transform={`translate(${x} ${y})`}
          aria-label={label}
          role="img"
        >
          {/* 전체 외곽: 가로로 긴 알 모양 (머리쪽이 약간 뭉툭) */}
          <path
            d="M -4 0 Q -3.6 -2.4 0 -2.4 Q 3.6 -2.4 4 0 Q 3.6 2.4 0 2.4 Q -3.6 2.4 -4 0 Z"
            fill="none"
            stroke={stroke}
            strokeWidth="0.7"
          />
          {/* 머리(cephalon): 왼쪽 넓은 반원 방패 + 경계선 */}
          <path d="M -4 0 Q -3.8 -2.2 -2.4 -2.2 L -2.4 2.2 Q -3.8 2.2 -4 0 Z" fill="none" stroke={stroke} strokeWidth="0.5" />
          {/* 머리의 눈(양옆 작은 혹) */}
          <circle cx="-3.4" cy="-1.5" r="0.35" fill="none" stroke={stroke} strokeWidth="0.4" />
          <circle cx="-3.4" cy="1.5" r="0.35" fill="none" stroke={stroke} strokeWidth="0.4" />
          {/* 중심 axial lobe (가운데 세로 엽) */}
          <path d="M -2.4 0 L 2.4 0" stroke={stroke} strokeWidth="0.5" opacity="0.5" />
          {/* 몸통(thorax) 가로 마디 - 머리와 꼬리 사이 */}
          <line x1="-2" y1="-1.9" x2="2" y2="-1.9" stroke={stroke} strokeWidth="0.4" />
          <line x1="-2" y1="-1" x2="2" y2="-1" stroke={stroke} strokeWidth="0.4" />
          <line x1="-2" y1="-0.1" x2="2" y2="-0.1" stroke={stroke} strokeWidth="0.4" />
          <line x1="-2" y1="0.8" x2="2" y2="0.8" stroke={stroke} strokeWidth="0.4" />
          <line x1="-2" y1="1.7" x2="2" y2="1.7" stroke={stroke} strokeWidth="0.4" />
          {/* 꼬리(pygidium): 오른쪽 부챗살 반원 + 경계선 */}
          <path d="M 2.4 -2.2 Q 3.8 -2.2 4 0 Q 3.8 2.2 2.4 2.2" fill="none" stroke={stroke} strokeWidth="0.5" />
        </g>
      );
    case 'f-shell':
      // 조개 껍데기 호
      return (
        <g
          key={fossilId}
          transform={`translate(${x} ${y})`}
          aria-label={label}
          role="img"
        >
          <path d="M -3 2 Q 0 -3 3 2 Z" fill="none" stroke={stroke} strokeWidth="0.7" />
          <line x1="0" y1="-2" x2="0" y2="2" stroke={stroke} strokeWidth="0.4" />
        </g>
      );
    case 'f-leaf':
      // 잎맥 선
      return (
        <g
          key={fossilId}
          transform={`translate(${x} ${y})`}
          aria-label={label}
          role="img"
        >
          <path d="M -3 0 Q 0 -2 3 0 Q 0 2 -3 0 Z" fill="none" stroke={stroke} strokeWidth="0.6" />
          <line x1="-3" y1="0" x2="3" y2="0" stroke={stroke} strokeWidth="0.4" />
          <line x1="0" y1="-1.4" x2="1.5" y2="0" stroke={stroke} strokeWidth="0.3" />
          <line x1="0" y1="-1.4" x2="-1.5" y2="0" stroke={stroke} strokeWidth="0.3" />
        </g>
      );
    case 'f-fish':
      // 물고기 몸 + 꼬리
      return (
        <g
          key={fossilId}
          transform={`translate(${x} ${y})`}
          aria-label={label}
          role="img"
        >
          <path d="M -3 0 L 1 -2 L 3 0 L 1 2 Z" fill="none" stroke={stroke} strokeWidth="0.6" />
          <path d="M -3 0 L -5 -1.5 M -3 0 L -5 1.5" stroke={stroke} strokeWidth="0.5" />
          <circle cx="1.5" cy="-0.3" r="0.4" fill={stroke} />
        </g>
      );
    default:
      return (
        <g
          key={fossilId}
          transform={`translate(${x} ${y})`}
          aria-label={label}
          role="img"
        >
          <circle cx="0" cy="0" r="1.5" fill="none" stroke={stroke} strokeWidth="0.6" />
        </g>
      );
  }
}

/** 층 내부에 화석을 한 개씩 가로로 나누어 배치한다. */
function renderFossils(stratum: Stratum): JSX.Element[] {
  const { x, y, width, height } = stratum.position;
  if (height < 12) return []; // 너무 얇은 층(침식면)엔 화석 없음
  const icons: JSX.Element[] = [];
  const spacing = width / (stratum.fossilIds.length + 1);
  stratum.fossilIds.forEach((fid, index) => {
    icons.push(
      <FossilIcon
        key={`${fid}-${index}`}
        fossilId={fid}
        x={x + spacing * (index + 1)}
        y={y + height * 0.5}
      />,
    );
  });
  return icons;
}

function kindA11y(stratum: Stratum, all: Stratum[]): string {
  if (stratum.kind === 'intrusion') return intrusionLabel(stratum);
  if (stratum.kind === 'erosionSurface') return erosionLabel(stratum);
  return positionLabel(stratum, all);
}

export function StrataDiagram({
  strata,
  selectedStratumId,
  onSelectStratum,
  ariaLabel,
}: Props) {
  const selectable = typeof onSelectStratum === 'function';
  const idPrefix = `st-diagram-${useId().replace(/:/g, '')}`;
  const titleId = `${idPrefix}-title`;
  const descId = `${idPrefix}-desc`;
  const minY = Math.max(0, Math.min(...strata.map((stratum) => stratum.position.y)) - 5);
  const maxY = Math.min(
    100,
    Math.max(...strata.map((stratum) => stratum.position.y + stratum.position.height)) + 5,
  );
  const viewBoxHeight = Math.max(1, maxY - minY);

  // 사양서 5.2: 아래→위(오래됨→새로움) 순으로 설명. y가 작을수록 위=새로움.
  const sortedByY = [...strata].sort((a, b) => a.position.y - b.position.y);
  const descText = sortedByY
    .map((s) => {
      if (s.kind === 'intrusion') return intrusionLabel(s);
      if (s.kind === 'erosionSurface') return erosionLabel(s);
      return s.name;
    })
    .join(', 위쪽이 새로 형성됨, 아래쪽이 먼저 형성됨. ');

  const handleKey = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectStratum?.(id);
    }
  };

  return (
    <svg
      className="st-diagram"
      viewBox={`0 ${minY} 100 ${viewBoxHeight}`}
      preserveAspectRatio="xMidYMid meet"
      role={selectable ? 'group' : 'img'}
      aria-labelledby={`${titleId} ${descId}`}
    >
      <title id={titleId}>{ariaLabel ?? '지층 단면'}</title>
      <desc id={descId}>{descText}</desc>

      <defs>
        {/* 패턴 정의: 색 외에 텍스처로 층 구분 (사양서 12절) */}
        <pattern id={`${idPrefix}-st-pat-coarse`} patternUnits="userSpaceOnUse" width="6" height="6">
          <circle cx="3" cy="3" r="1.1" fill="rgba(0,0,0,0.28)" />
        </pattern>
        <pattern id={`${idPrefix}-st-pat-thin`} patternUnits="userSpaceOnUse" width="6" height="4">
          <line x1="0" y1="2" x2="6" y2="2" stroke="rgba(0,0,0,0.32)" strokeWidth="0.7" />
        </pattern>
        <pattern id={`${idPrefix}-st-pat-sand`} patternUnits="userSpaceOnUse" width="4" height="4">
          <circle cx="1" cy="1" r="0.35" fill="rgba(0,0,0,0.22)" />
          <circle cx="3" cy="3" r="0.35" fill="rgba(0,0,0,0.22)" />
        </pattern>
        <pattern id={`${idPrefix}-st-pat-mud`} patternUnits="userSpaceOnUse" width="5" height="5">
          <rect width="5" height="5" fill="rgba(0,0,0,0.14)" />
          <circle cx="2.5" cy="2.5" r="0.5" fill="rgba(0,0,0,0.35)" />
        </pattern>
        <pattern
          id={`${idPrefix}-st-pat-dike`}
          patternUnits="userSpaceOnUse"
          width="5"
          height="5"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(120,40,0,0.7)" strokeWidth="1" />
        </pattern>
        <pattern id={`${idPrefix}-st-pat-erosion`} patternUnits="userSpaceOnUse" width="4" height="4">
          <line x1="0" y1="0" x2="4" y2="4" stroke="rgba(120,120,120,0.45)" strokeWidth="0.4" />
        </pattern>
      </defs>

      {/* 바탕 */}
      <rect
        x="0"
        y={minY}
        width="100"
        height={viewBoxHeight}
        fill="#fafafa"
        stroke="#d1d5db"
        strokeWidth="0.6"
      />

      {sortedByY.map((stratum) => {
        const { x, y, width, height } = stratum.position;
        const color = `var(${stratum.colorVar})`;
        const isSelected = selectedStratumId === stratum.id;
        const pattern = patternFor(stratum.visualPattern);
        const patternId = `${idPrefix}-${pattern}`;
        const tilted = stratum.condition === 'tilted';
        const a11y = kindA11y(stratum, strata);

        const layerEl = (
          <>
            {/* 색 채우기 */}
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              fill={color}
              stroke={isSelected ? '#111827' : 'rgba(0,0,0,0.4)'}
              strokeWidth={isSelected ? 1.2 : 0.5}
            />
            {/* 패턴 오버레이 - 색 외 텍스처 (사양서 12절) */}
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              fill={`url(#${patternId})`}
              pointerEvents="none"
            />
            {stratum.kind === 'erosionSurface' && (
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill="none"
                stroke="#6b7280"
                strokeWidth="0.8"
                strokeDasharray="2 1.5"
                pointerEvents="none"
              />
            )}
            {/* 층 이름 라벨 (사양서 11.3: 텍스트 병용) */}
            {height >= 10 && (
              <text
                x={x + 2}
                y={y + Math.min(height - 3, 6)}
                fontSize="3.2"
                fontWeight="600"
                fill="#1f2937"
                pointerEvents="none"
              >
                {stratum.name}
              </text>
            )}
            {/* 화석 도형 */}
            {stratum.kind === 'layer' && renderFossils(stratum)}
          </>
        );

        // 선택 가능한 층: role="button" (사양서 12절 키보드)
        if (selectable && stratum.kind !== 'erosionSurface') {
          const commonProps = {
            onClick: () => onSelectStratum?.(stratum.id),
            onKeyDown: handleKey(stratum.id),
            'aria-label': `${a11y}. 선택하려면 ${stratum.name} 선택`,
            role: 'button' as const,
            tabIndex: 0,
            'aria-pressed': isSelected,
            'data-selected': selectedStratumId === stratum.id ? '' : undefined,
            className: 'st-diagram-stratum',
            style: { cursor: 'pointer' as const },
          };
          return tilted ? (
            <g key={stratum.id} transform="skewX(-8)" {...commonProps}>
              {layerEl}
            </g>
          ) : (
            <g key={stratum.id} {...commonProps}>
              {layerEl}
            </g>
          );
        }
        return tilted ? (
          <g key={stratum.id} transform="skewX(-8)">
            {layerEl}
          </g>
        ) : (
          <g key={stratum.id}>{layerEl}</g>
        );
      })}
    </svg>
  );
}

export type { StratumKind };
