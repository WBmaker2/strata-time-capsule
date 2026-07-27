/**
 * 결과 카드 (사양서 17절)
 * - 복원한 지층 순서 (먼저/나중 형성 라벨)
 * - 사용한 단서 (연 화석·사건 이름)
 * - 처음 생각 vs 최종 생각 차이 (강조)
 * - 판단 보류 메모
 * - "더 생각해 보기" 질문 (REFLECTION_PROMPTS)
 * - 텍스트 복사 (사양서 6.1, 17 — 개인정보 없음)
 * - 다음 미션 / 처음으로
 */
import { useState } from 'react';
import type { StrataCase, HypothesisEntry } from '@/types';
import { REFLECTION_PROMPTS, REASON_BY_ID } from '@/data/feedbackRules';

type Props = {
  currentCase: StrataCase;
  firstHypothesis: HypothesisEntry | null;
  finalHypothesis: HypothesisEntry | null;
  eventOrder: string[];
  openedClues: string[];
  hypothesisNote: string;
  onNext: () => void;
  onReset?: () => void;
  isLastMission: boolean;
};

function nameOf(strata: { id: string; name: string }[], id: string): string {
  return strata.find((s) => s.id === id)?.name ?? id;
}

export function ResultCard({
  currentCase,
  firstHypothesis,
  finalHypothesis,
  eventOrder,
  openedClues,
  hypothesisNote,
  onNext,
  onReset,
  isLastMission,
}: Props) {
  const [copied, setCopied] = useState(false);

  const finalOrder = finalHypothesis?.order ?? [];
  const firstOrder = firstHypothesis?.order ?? [];

  const finalNames = finalOrder.map((id) => nameOf(currentCase.strata, id));
  const firstNames = firstOrder.map((id) => nameOf(currentCase.strata, id));

  // 차이 검출: 순서가 다르면 강조
  const ordersDiffer =
    firstOrder.length > 0 &&
    finalOrder.length > 0 &&
    (firstOrder.length !== finalOrder.length ||
      firstOrder.some((id, i) => finalOrder[i] !== id));

  // 사용한 단서 이름 (화석 + 사건)
  const fossilNames = openedClues
    .map((id) => currentCase.fossils.find((f) => f.id === id)?.label)
    .filter(Boolean) as string[];
  const eventNames = eventOrder
    .map((id) => currentCase.events.find((e) => e.id === id)?.label)
    .filter(Boolean) as string[];

  // 판단 보류 메모
  const hasAmbiguity = currentCase.hasAmbiguity;
  const usedInsufficient = finalHypothesis?.reasons.includes('r-insufficient');

  const summaryLines = [
    `[지층 시간 캡슐 결과] ${currentCase.title}`,
    `복원한 순서(먼저→나중): ${finalNames.join(' → ') || '(없음)'}`,
    `사용한 단서: ${[...fossilNames, ...eventNames].join(', ') || '없음'}`,
    ordersDiffer
      ? `처음 생각(먼저→나중): ${firstNames.join(' → ')} → 최종으로 바꿈`
      : `처음 생각과 최종 순서가 같아요.`,
    `근거: ${finalHypothesis?.reasons
      .map((id) => REASON_BY_ID[id]?.label ?? id)
      .join(', ') || '없음'}`,
    `회고: ${hypothesisNote || '(미작성)'}`,
  ];
  const summaryText = summaryLines.join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="st-result-card" aria-labelledby="st-result-heading">
      <h3 id="st-result-heading" className="st-section-title">결과 카드</h3>
      <p className="st-result-cheer">
        조사를 마쳤어요! 그림만 보지 않고 단서와 위치를 함께 살핀 점이 훌륭해요.
      </p>

      <div className="st-result-body">
        <div className="st-result-row">
          <span className="st-result-label">복원한 순서</span>
          <span className="st-result-value">
            {finalNames.length === 0 ? (
              '(순서 없음)'
            ) : (
              <ol className="st-result-order">
                {finalNames.map((n, i) => (
                  <li key={i}>
                    <span className="st-result-order-index">{i + 1}</span>
                    <span className="st-result-order-name">{n}</span>
                    {i === 0 && <span className="st-order-tag st-order-tag--first">먼저 형성</span>}
                    {i === finalNames.length - 1 && finalNames.length > 1 && (
                      <span className="st-order-tag st-order-tag--last">나중 형성</span>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </span>
        </div>

        <div className="st-result-row">
          <span className="st-result-label">사용한 단서</span>
          <span className="st-result-value">
            {fossilNames.length === 0 && eventNames.length === 0
              ? '열어 본 단서가 없어요.'
              : [...fossilNames, ...eventNames].join(', ')}
          </span>
        </div>

        <div className={`st-result-row${ordersDiffer ? ' st-result-row--changed' : ''}`}>
          <span className="st-result-label">처음 생각과 달라진 점</span>
          <span className="st-result-value">
            {ordersDiffer ? (
              <>
                처음에는 <strong>{firstNames.join(' → ')}</strong>라 생각했어요.
                <br />
                단서를 보고 <strong>{finalNames.join(' → ')}</strong>(으)로 바꾸었어요.
              </>
            ) : firstOrder.length === 0 ? (
              '1차 순서 기록이 없어요.'
            ) : (
              '처음 생각과 최종 순서가 같아요.'
            )}
          </span>
        </div>

        {(hasAmbiguity || usedInsufficient) && (
          <div className="st-result-row st-result-row--note">
            <span className="st-result-label">판단을 보류한 구간</span>
            <span className="st-result-value">
              {hasAmbiguity
                ? '이 미션에는 자료만으로 순서를 확정할 수 없는 구간이 있어요. 정확한 나이는 알 수 없어요.'
                : '판단 보류 근거를 선택했어요.'}
            </span>
          </div>
        )}

        <div className="st-result-row st-result-row--note-text">
          <span className="st-result-label">내 회고</span>
          <span className="st-result-value">{hypothesisNote || '(회고 문장을 작성하지 않았어요)'}</span>
        </div>
      </div>

      <div className="st-reflection" aria-labelledby="st-reflection-heading">
        <h4 id="st-reflection-heading" className="st-block-title">더 생각해 보기</h4>
        <ul className="st-reflection-list">
          {REFLECTION_PROMPTS.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </div>

      <div className="st-result-actions">
        <button type="button" className="st-button st-button--ghost" onClick={handleCopy}>
          {copied ? '✓ 복사됨' : '결과 복사'}
        </button>
        {onReset && (
          <button type="button" className="st-button st-button--ghost" onClick={onReset}>
            이 미션 다시
          </button>
        )}
        <button
          type="button"
          className="st-button st-button--primary"
          onClick={onNext}
          disabled={isLastMission}
        >
          {isLastMission ? '마지막 미션입니다' : '다음 미션 →'}
        </button>
      </div>
      {isLastMission && (
        <p className="st-result-end">
          모든 미션을 마쳤어요! 처음으로 다시 보려면 위쪽 '이 미션 다시'를 누르거나 새로고침해요.
        </p>
      )}
    </section>
  );
}
