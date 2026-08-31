/**
 * 가설 비교·근거 패널 (사양서 8절, 9.m5)
 * - 1차 생각(읽기 전용) 표시
 * - 최종 순서 칸 표시
 * - 근거 카드 멀티 선택 (REASON_CARDS)
 * - 생각 정리 문장 텍스트 영역(사양서 8절 틀)
 * - 제출
 */
import type { HypothesisEntry, Stratum } from '@/types';
import { REASON_CARDS } from '@/data/feedbackRules';

type Props = {
  firstHypothesis: HypothesisEntry | null;
  finalOrder: (string | null)[];
  requiredReasonIds: string[];
  selectedReasons: string[];
  onToggleReason: (id: string) => void;
  note: string;
  onNoteChange: (n: string) => void;
  onSubmit: () => void;
  strata: Stratum[];
  /** 이미 제출되었는지 (버튼 비활성화). */
  submitted?: boolean;
  /** 제출 버튼을 숨긴다 (최종 순서 단계에 임베드될 때 - 제출은 OrderingPanel이 담당). */
  hideSubmit?: boolean;
  /** 최종 순서 단계에서는 설명 입력을 뒤 단계로 미룬다. */
  showNote?: boolean;
};

const NOTE_TEMPLATE = '나는 ___ 단서를 보고, ___의 순서를 ___라고 설명했어요.';

function orderNames(order: string[], strata: Stratum[]): string[] {
  return order.map((id) => strata.find((s) => s.id === id)?.name ?? id);
}

export function HypothesisPanel({
  firstHypothesis,
  finalOrder,
  requiredReasonIds,
  selectedReasons,
  onToggleReason,
  note,
  onNoteChange,
  onSubmit,
  strata,
  submitted = false,
  hideSubmit = false,
  showNote = true,
}: Props) {
  const firstNameList = firstHypothesis
    ? orderNames(firstHypothesis.order, strata)
    : [];
  const finalNameList = orderNames(
    finalOrder.filter((id): id is string => id !== null),
    strata,
  );

  return (
    <section className="st-hypothesis-panel" aria-labelledby="st-hypothesis-heading">
      <h3 id="st-hypothesis-heading" className="st-section-title">생각 비교하기</h3>
      <p className="st-section-desc">
        처음 세운 순서와 단서를 적용한 순서를 비교하고, 무엇을 근거로 했는지 골라 보세요.
      </p>

      <div className="st-hypothesis-compare">
        <div className="st-hypothesis-block st-hypothesis-block--first">
          <h4 className="st-block-title">처음 생각</h4>
          <p className="st-sr-only">처음 세운 순서: {firstNameList.join(', ')}</p>
          <ol className="st-order-list" aria-hidden="true">
            {firstNameList.map((n, i) => (
              <li key={i}>
                <span className="st-order-index">{i + 1}</span>
                <span className="st-order-name">{n}</span>
                {i === 0 && <span className="st-order-tag st-order-tag--first">먼저 형성</span>}
                {i === firstNameList.length - 1 && firstNameList.length > 1 && (
                  <span className="st-order-tag st-order-tag--last">나중 형성</span>
                )}
              </li>
            ))}
            {firstNameList.length === 0 && <li className="st-order-empty">(처음 순서 없음)</li>}
          </ol>
        </div>

        <div className="st-hypothesis-block st-hypothesis-block--final">
          <h4 className="st-block-title">최종 순서</h4>
          <p className="st-sr-only">단서를 적용한 최종 순서: {finalNameList.join(', ')}</p>
          <ol className="st-order-list" aria-hidden="true">
            {finalNameList.map((n, i) => (
              <li key={i}>
                <span className="st-order-index">{i + 1}</span>
                <span className="st-order-name">{n}</span>
                {i === 0 && <span className="st-order-tag st-order-tag--first">먼저 형성</span>}
                {i === finalNameList.length - 1 && finalNameList.length > 1 && (
                  <span className="st-order-tag st-order-tag--last">나중 형성</span>
                )}
              </li>
            ))}
            {finalNameList.length === 0 && <li className="st-order-empty">(최종 순서 없음)</li>}
          </ol>
        </div>
      </div>

      <div className="st-reasons-block">
        <h4 className="st-block-title">근거 고르기 (여러 개 고를 수 있어요)</h4>
        <ul className="st-reason-chips" role="group" aria-label="근거 카드 선택">
          {REASON_CARDS.map((r) => {
            const on = selectedReasons.includes(r.id);
            const required = requiredReasonIds.includes(r.id);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  className={`st-reason-chip${on ? ' st-reason-chip--on' : ''}`}
                  aria-pressed={on}
                  onClick={() => onToggleReason(r.id)}
                  aria-label={`${r.icon} ${r.label}${required ? ', 필수 근거' : ''}. ${r.description}`}
                >
                  <span className="st-reason-chip__icon" aria-hidden="true">{r.icon}</span>
                  <span className="st-reason-chip__label">{r.label}</span>
                  {required && <span className="st-reason-chip__required">필수</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {selectedReasons.length > 0 && (
          <ul className="st-reason-descriptions" aria-live="polite">
            {selectedReasons.map((id) => {
              const card = REASON_CARDS.find((r) => r.id === id);
              return card ? (
                <li key={id}>
                  <span className="st-reason-desc-label">{card.icon} {card.label}</span>
                  <span className="st-reason-desc-text">{card.description}</span>
                </li>
              ) : null;
            })}
          </ul>
        )}
        <p className="st-reasons-progress">
          선택한 근거 {selectedReasons.length}개
        </p>
      </div>

      {showNote && (
        <div className="st-note-block">
          <label htmlFor="st-note-input" className="st-block-title">
            생각 정리 문장 완성하기
          </label>
          <p id="st-note-template" className="st-note-template">
            {NOTE_TEMPLATE}
          </p>
          <textarea
            id="st-note-input"
            name="hypothesis-note"
            className="st-note-input"
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder={NOTE_TEMPLATE}
            rows={3}
            disabled={submitted}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="st-note-template"
          />
        </div>
      )}

      {!hideSubmit && (
        <div className="st-hypothesis-actions">
          <button
            type="button"
            className="st-button st-button--primary st-button--next-step"
            onClick={onSubmit}
            disabled={submitted || !note.trim()}
          >
            {submitted ? '확인됨' : '결과 보기'}
          </button>
        </div>
      )}
    </section>
  );
}
