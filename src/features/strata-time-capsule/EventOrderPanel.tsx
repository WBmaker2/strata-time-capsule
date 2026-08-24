/**
 * 사건 순서 패널 (사양서 9.m3/m4, 11.1, 11.2)
 * - 퇴적/침식/관입/휴지 사건 카드
 * - "순서 칸" 슬롯에 단계형 배치 (사양서 11.2: 카드 선택 → 칸 클릭)
 * - 되돌리기, 제출(모두 배치 시 활성화)
 * - 부모가 ordering 상태를 들고 있음(제어 컴포넌트)
 */
import type { GeologicalEvent, ReasonKind } from '@/types';

type Props = {
  events: GeologicalEvent[];
  /** 현재 슬롯에 배치된 event id (오래된→새로운 순). null = 빈 칸. */
  currentOrder: (string | null)[];
  /** 슬롯에 배치. slotIndex는 0-base. */
  onPlace: (eventId: string, slotIndex: number) => void;
  /** 선택된(대기 중) event id. 부모가 관리. */
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
  onUndo: () => void;
  onReset: () => void;
  onSubmit: () => void;
  submitted: boolean;
};

function kindWord(kind: ReasonKind): string {
  switch (kind) {
    case 'superposition':
      return '층이 쌓임';
    case 'erosion-gap':
      return '층이 깎임';
    case 'cross-cutting':
      return '암맥이 지나감';
    case 'insufficient':
      return '기록이 끊김';
    case 'fossil-match':
      return '화석 비교';
    case 'condition-check':
      return '조건 확인';
    default:
      return '사건';
  }
}

function kindIcon(kind: ReasonKind): string {
  switch (kind) {
    case 'superposition':
      return '🪨';
    case 'erosion-gap':
      return '📉';
    case 'cross-cutting':
      return '⚡';
    case 'insufficient':
      return '🤔';
    case 'fossil-match':
      return '🦴';
    case 'condition-check':
      return '🔍';
    default:
      return '•';
  }
}

export function EventOrderPanel({
  events,
  currentOrder,
  onPlace,
  selectedEventId,
  onSelectEvent,
  onUndo,
  onReset,
  onSubmit,
  submitted,
}: Props) {
  const placedSet = new Set(currentOrder.filter((e): e is string => e !== null));
  const remaining = events.filter((e) => !placedSet.has(e.id));
  const allPlaced = currentOrder.every((s) => s !== null) && currentOrder.length === events.length;

  const eventName = (id: string | null) =>
    id ? events.find((e) => e.id === id)?.label ?? id : '';

  return (
    <section className="st-event-panel" aria-labelledby="st-event-heading">
      <h3 id="st-event-heading" className="st-section-title">사건 순서 세우기</h3>
      <p className="st-section-desc">
        먼저 일어난 사건(오래됨)부터 차례로 칸에 놓아 보세요. 사건 카드를 고른 뒤 순서 칸을 누르면 배치돼요.
      </p>

      <ul className="st-event-cards" aria-label="사건 카드 목록">
        {events.map((ev) => {
          const placed = placedSet.has(ev.id);
          const selected = selectedEventId === ev.id;
          return (
            <li key={ev.id}>
              <button
                type="button"
                className={[
                  'st-event-card',
                  selected ? 'st-event-card--selected' : '',
                  placed ? 'st-event-card--placed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onSelectEvent(ev.id)}
                aria-pressed={selected}
                disabled={placed}
                aria-label={`${kindWord(ev.reasonKind)} 사건. ${ev.label}. ${ev.explanation}${placed ? '. 배치됨' : ''}${selected ? '. 선택됨' : ''}`}
              >
                <span className="st-event-card__icon" aria-hidden="true">{kindIcon(ev.reasonKind)}</span>
                <span className="st-event-card__body">
                  <span className="st-event-card__kind">{kindWord(ev.reasonKind)}</span>
                  <span className="st-event-card__label">{ev.label}</span>
                  <span className="st-event-card__evidence">{ev.explanation}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="st-event-slots" role="group" aria-label="순서 칸 (오래된 순)">
        <p className="st-slots-caption">
          {selectedEventId
            ? `'${eventName(selectedEventId)}'을(를) 놓을 칸을 누르세요.`
            : '사건 카드를 먼저 고르세요.'}
        </p>
        <ol className="st-slot-list">
          {currentOrder.map((eventId, i) => {
            const isFirst = i === 0;
            const isLast = i === currentOrder.length - 1;
            return (
              <li key={i} className="st-slot-item">
                <span className="st-slot-index">{i + 1}번</span>
                <button
                  type="button"
                  className={[
                    'st-slot',
                    eventId ? 'st-slot--filled' : '',
                    selectedEventId ? 'st-slot--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => selectedEventId && onPlace(selectedEventId, i)}
                  disabled={!selectedEventId || submitted}
                  aria-label={`${i + 1}번 순서 칸${eventId ? `, ${eventName(eventId)} 배치됨` : ', 비어 있음'}`}
                >
                  {eventId ? (
                    <>
                      <span className="st-slot-label">{eventName(eventId)}</span>
                      {isFirst && <span className="st-slot-tag st-slot-tag--first">먼저 일어남</span>}
                      {isLast && <span className="st-slot-tag st-slot-tag--last">나중에 일어남</span>}
                    </>
                  ) : (
                    <span className="st-slot-empty">빈 칸</span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        {currentOrder.length > 0 && (
          <p className="st-slots-progress" aria-live="polite">
            {placedSet.size} / {events.length} 배치
          </p>
        )}
      </div>

      <div className="st-event-actions">
        <button type="button" className="st-button st-button--ghost" onClick={onUndo} disabled={submitted}>
          되돌리기
        </button>
        <button type="button" className="st-button st-button--ghost" onClick={onReset} disabled={submitted}>
          처음부터
        </button>
        <button
          type="button"
          className="st-button st-button--primary st-button--next-step"
          onClick={onSubmit}
          disabled={!allPlaced || submitted}
        >
          {submitted ? '제출됨' : '사건 순서 제출'}
        </button>
      </div>
      {remaining.length > 0 && (
        <p className="st-event-hint">
          아직 배치하지 않은 사건이 {remaining.length}개 있어요.
        </p>
      )}
    </section>
  );
}
