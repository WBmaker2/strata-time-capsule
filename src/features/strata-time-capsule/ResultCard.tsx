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
import type { MissionAssessment, StrataCase, HypothesisEntry } from '@/types';
import { REFLECTION_PROMPTS, REASON_BY_ID } from '@/data/feedbackRules';

type Props = {
  currentCase: StrataCase;
  firstHypothesis: HypothesisEntry | null;
  finalHypothesis: HypothesisEntry | null;
  eventOrder: string[];
  openedClues: string[];
  hypothesisNote: string;
  assessment: MissionAssessment;
  onNext: () => void;
  onReset?: () => void;
  /** 마지막 미션에서 모든 미션을 처음으로 되돌림 (홈으로 돌아가기). */
  onHome?: () => void;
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
  assessment,
  onNext,
  onReset,
  onHome,
  isLastMission,
}: Props) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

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

  const assessmentItems = [
    { label: '1차 층 순서', passed: assessment.firstOrder?.ok === true },
    { label: '최종 층 순서', passed: assessment.finalOrder?.ok === true },
    { label: '필수 근거', passed: assessment.reasons?.ok === true },
    { label: '사건 순서', passed: assessment.eventOrder?.ok === true },
  ];
  const noteCompleted = hypothesisNote.trim().length > 0;
  const allAssessmentPassed = assessmentItems.every((item) => item.passed);
  const missionCompleted = allAssessmentPassed && noteCompleted;
  const unfinishedItems = [
    ...assessmentItems.filter((item) => !item.passed).map((item) => item.label),
    ...(noteCompleted ? [] : ['생각 정리 문장']),
  ];

  const summaryLines = [
    `[지층 시간 캡슐 결과] ${currentCase.title}`,
    `내가 찾은 순서(먼저→나중): ${finalNames.join(' → ') || '(없음)'}`,
    `활용한 참고 자료: ${[...fossilNames, ...eventNames].join(', ') || '없음'}`,
    ordersDiffer
      ? `처음 생각(먼저→나중): ${firstNames.join(' → ')} → 지금 생각으로 바꿈`
      : `처음 생각과 지금 생각이 같아요.`,
    `근거: ${finalHypothesis?.reasons
      .map((id) => REASON_BY_ID[id]?.label ?? id)
      .join(', ') || '없음'}`,
    `회고: ${hypothesisNote || '(미작성)'}`,
    `판정: ${missionCompleted ? '모든 항목 통과' : `다시 확인할 항목 - ${unfinishedItems.join(', ')}`}`,
  ];
  const summaryText = summaryLines.join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('failed');
      window.setTimeout(() => setCopyState('idle'), 3000);
    }
  };

  return (
    <section className="st-result-card" aria-labelledby="st-result-heading">
      <h3 id="st-result-heading" className="st-section-title">
        🎉 결과 카드
      </h3>
      <p className="st-result-cheer">
        {missionCompleted
          ? '멋지게 해냈어요. 모든 판정을 통과하고 근거를 문장으로 설명했어요.'
          : '다시 살펴볼 부분이 있어요. 아래 판정표를 보고 놓친 항목을 확인해 보세요.'}
      </p>

      <div className="st-result-assessment" aria-label="미션 판정 결과">
        <h4 className="st-block-title">미션 판정</h4>
        <ul>
          {assessmentItems.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <strong>{item.passed ? '통과' : '다시 확인'}</strong>
            </li>
          ))}
          <li>
            <span>생각 정리 문장</span>
            <strong>{noteCompleted ? '작성됨' : '다시 확인'}</strong>
          </li>
        </ul>
      </div>

      {!missionCompleted && (
        <p className="st-result-row st-result-row--note" role="alert">
          다시 살펴볼 부분: {unfinishedItems.join(', ')}
        </p>
      )}

      <div className="st-result-body">
        <div className="st-result-row">
          <span className="st-result-label">내가 찾은 순서</span>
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
          <span className="st-result-label">활용한 참고 자료</span>
          <span className="st-result-value">
            {fossilNames.length === 0 && eventNames.length === 0
              ? '연 참고 자료가 없어요.'
              : [...fossilNames, ...eventNames].join(', ')}
          </span>
        </div>

        <div className={`st-result-row${ordersDiffer ? ' st-result-row--changed' : ''}`}>
          <span className="st-result-label">처음 생각 vs 지금 생각</span>
          <span className="st-result-value">
            {ordersDiffer ? (
              <>
                처음에는 <strong>{firstNames.join(' → ')}</strong>라 생각했어요.
                <br />
                참고 자료를 보고 <strong>{finalNames.join(' → ')}</strong>(으)로 바꾸었어요.
              </>
            ) : firstOrder.length === 0 ? (
              '처음 생각 기록이 없어요.'
            ) : (
              '처음 생각과 지금 생각이 같아요.'
            )}
          </span>
        </div>

        {(hasAmbiguity || usedInsufficient) && (
          <div className="st-result-row st-result-row--note">
            <span className="st-result-label">확실히 모르는 구간</span>
            <span className="st-result-value">
              {hasAmbiguity
                ? '이 미션은 자료가 부족해 여러 순서가 모두 가능한 구간이 있어요. 그래서 정확한 나이는 알 수 없어요.'
                : '판단 보류를 선택했어요.'}
            </span>
          </div>
        )}

        <div className="st-result-row st-result-row--note-text">
          <span className="st-result-label">내가 쓴 설명</span>
          <span className="st-result-value">{hypothesisNote || '(설명을 아직 안 썼어요)'}</span>
        </div>
      </div>

      <details className="st-reflection">
        <summary id="st-reflection-heading" className="st-block-title st-reflection-toggle">
          더 생각해 보기 ▼
        </summary>
        <ul className="st-reflection-list">
          {REFLECTION_PROMPTS.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </details>

      <div className="st-result-actions">
        {/* 스크린리더에 복사 결과 알림 (가이드라인 Accessibility - aria-live) */}
        <span className="st-sr-only" role="status" aria-live="polite">
          {copyState === 'copied' ? '결과가 복사되었어요.' : copyState === 'failed' ? '복사에 실패했어요. 길게 눌러 직접 복사해 보세요.' : ''}
        </span>
        <button
          type="button"
          className="st-button st-button--ghost"
          onClick={handleCopy}
          aria-label={
            copyState === 'copied'
              ? '결과 복사됨'
              : copyState === 'failed'
                ? '결과 복사 실패, 다시 시도'
                : '결과 텍스트 복사'
          }
        >
          {copyState === 'copied' ? '✓ 복사됨' : copyState === 'failed' ? '다시 복사' : '결과 복사'}
        </button>
        {onReset && (
          <button type="button" className="st-button st-button--ghost" onClick={onReset}>
            이 미션 다시
          </button>
        )}
        {isLastMission ? (
          // 마지막 미션: 다음 미션 대신 '처음으로 돌아가기' (홈).
          onHome && (
            <button
              type="button"
              className="st-button st-button--primary st-button--next-step"
              onClick={onHome}
            >
              🏠 처음으로 돌아가기
            </button>
          )
        ) : (
          <button
            type="button"
            className="st-button st-button--primary st-button--next-step"
            onClick={onNext}
          >
            다음 미션 →
          </button>
        )}
      </div>
      {isLastMission && (
        <p className="st-result-end">
          모든 미션을 멋지게 마쳤어요. 처음부터 다시 하고 싶다면 '처음으로 돌아가기'를 눌러요.
        </p>
      )}
    </section>
  );
}
