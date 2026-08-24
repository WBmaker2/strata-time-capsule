/**
 * 단서 보관소 패널 (사양서 9.m2, 11.1)
 * - 화석 카드: 아이콘/라벨/설명 + 들어있는 층 이름
 * - 잠긴 단서는 버튼으로 열기 (공개 패턴)
 * - m2 경고 단서(reliability 'insufficient-alone'): 화석만으로 정확한 나이 알 수 없음
 * - 색 외 텍스트로 안내 (사양서 12절)
 */
import { useState } from 'react';
import type { FossilClue, Stratum } from '@/types';

type Props = {
  fossils: FossilClue[];
  strata: Stratum[];
  openedClues: string[];
  onOpenClue: (id: string) => void;
};

/** fossil이 들어있는 층 이름을 "A, B" 형태로. */
function appearsInNames(fossil: FossilClue, strata: Stratum[]): string {
  const names = fossil.appearsIn
    .map((id) => strata.find((s) => s.id === id)?.name)
    .filter(Boolean) as string[];
  if (names.length === 0) return '해당 층 없음(주의 단서)';
  return names.join(', ');
}

/** 화석 글리프. 삼엽충은 과학적으로 정확한 SVG 아이콘, 그 외는 이모지. */
function FossilGlyph(fossilId: string): JSX.Element | string {
  if (fossilId === 'f-trilobite') {
    // 삼엽충 (등껍질 위에서 본 모양). 출처: Wikipedia/영국지질조사국(BGS) 형태.
    // 길이:너비≈2:1 알 모양, 넓은 반원 머리(cephalon)+양옆 눈,
    // 몸통(thorax) 가로 마디, 부챗살 꼬리(pygidium), 중심 axial lobe.
    return (
      <svg
        className="st-trilobite-icon"
        viewBox="-24 -16 48 32"
        width="32"
        height="24"
        aria-hidden="true"
        role="img"
      >
        {/* 전체 외곽: 가로로 긴 알 모양 */}
        <path
          d="M -22 0 Q -20 -14 0 -14 Q 20 -14 22 0 Q 20 14 0 14 Q -20 14 -22 0 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        {/* 머리(cephalon): 왼쪽 넓은 반원 방패 + 경계선 */}
        <path
          d="M -22 0 Q -21 -13 -13 -13 L -13 13 Q -21 13 -22 0 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        {/* 머리의 눈(양옆 작은 혹) */}
        <circle cx="-18" cy="-8" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="-18" cy="8" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
        {/* 중심 axial lobe (가운데 세로 엽) */}
        <path d="M -13 0 L 14 0" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
        {/* 몸통(thorax) 가로 마디 */}
        <line x1="-11" y1="-11" x2="11" y2="-11" stroke="currentColor" strokeWidth="1" />
        <line x1="-11" y1="-6" x2="12" y2="-6" stroke="currentColor" strokeWidth="1" />
        <line x1="-11" y1="-1" x2="12" y2="-1" stroke="currentColor" strokeWidth="1" />
        <line x1="-11" y1="4" x2="12" y2="4" stroke="currentColor" strokeWidth="1" />
        <line x1="-11" y1="9" x2="11" y2="9" stroke="currentColor" strokeWidth="1" />
        {/* 꼬리(pygidium): 오른쪽 부챗살 반원 + 경계선 */}
        <path
          d="M 14 -13 Q 21 -13 22 0 Q 21 13 14 13"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    );
  }
  switch (fossilId) {
    case 'f-shell':
      return '🐚';
    case 'f-leaf':
      return '🍃';
    case 'f-fish':
      return '🐟';
    default:
      return '🧪'; // 주의 단서(경고)
  }
}

export function FossilCluePanel({ fossils, strata, openedClues, onOpenClue }: Props) {
  // 각 단서의 펼침 상태(열었던 단서만 펼칠 수 있음). 사양서 11.2 공개 패턴.
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setExpanded((p) => ({ ...p, [id]: !p[id] }));

  return (
    <section className="st-fossil-panel" aria-labelledby="st-fossil-heading">
      <h3 id="st-fossil-heading" className="st-section-title">참고 자료</h3>
      <p className="st-section-desc">
        하나씩 열어 보세요. 같은 화석이 들어있는 층끼리 비슷한 시기일 수 있어요. 하지만 화석만으로 정확한 나이는 알 수 없어요.
      </p>
      <ul className="st-fossil-list">
        {fossils.map((fossil) => {
          const isOpened = openedClues.includes(fossil.id);
          const isExpanded = !!expanded[fossil.id];
          const isWarning = fossil.reliability === 'insufficient-alone';
          const panelId = `st-clue-detail-${fossil.id}`;
          return (
            <li key={fossil.id} className={`st-fossil-item${isWarning ? ' st-fossil-item--warn' : ''}`}>
              <div className="st-fossil-head">
                <span className="st-fossil-icon" aria-hidden="true">
                  {FossilGlyph(fossil.id)}
                </span>
                <span className="st-fossil-label">{fossil.label}</span>
                {isOpened ? (
                  <span className="st-fossil-status st-fossil-status--open" aria-label="열린 단서">
                    열림
                  </span>
                ) : (
                  <span className="st-fossil-status st-fossil-status--locked" aria-label="잠긴 단서">
                    🔒 잠김
                  </span>
                )}
              </div>

              {!isOpened ? (
                <button
                  type="button"
                  className="st-button st-fossil-open-btn"
                  onClick={() => {
                    onOpenClue(fossil.id);
                    setExpanded((previous) => ({ ...previous, [fossil.id]: true }));
                  }}
                  aria-label={`${fossil.label} 참고 자료 열기`}
                >
                  참고 자료 열기
                </button>
              ) : (
                <div className="st-fossil-opened">
                  <button
                    type="button"
                    className="st-fossil-toggle"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => toggle(fossil.id)}
                  >
                    {isExpanded ? '설명 숨기기 ▲' : '설명 보기 ▼'}
                  </button>
                  {isExpanded && (
                    <div id={panelId} className="st-fossil-detail">
                      <p className="st-fossil-desc">{fossil.description}</p>
                      <p className="st-fossil-appears">
                        <span className="st-fossil-appears-label">들어있는 층:</span>{' '}
                        {appearsInNames(fossil, strata)}
                      </p>
                      {isWarning && (
                        <p className="st-fossil-warning" role="note">
                          ⚠️ 화석만으로 정확한 나이를 알 수 없어요.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
