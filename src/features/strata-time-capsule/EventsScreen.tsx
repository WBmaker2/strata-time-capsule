import { EventOrderPanel } from './EventOrderPanel';
import type { StrataCase } from '@/types';

type Props = {
  currentCase: StrataCase;
  eventOrderDraft: (string | null)[];
  selectedEventId: string | null;
  onPlace: (eventId: string, slotIndex: number) => void;
  onSelectEvent: (id: string) => void;
  onUndo: () => void;
  onReset: () => void;
  onSubmit: () => void;
  submitted: boolean;
};

export function EventsScreen({
  currentCase,
  eventOrderDraft,
  selectedEventId,
  onPlace,
  onSelectEvent,
  onUndo,
  onReset,
  onSubmit,
  submitted,
}: Props) {
  return (
    <section className="st-events" aria-labelledby="st-events-heading">
      <h2 id="st-events-heading" className="st-page-title">사건 순서 세우기</h2>
      <p className="st-section-desc">
        이 단면에서 일어난 사건들을 먼저 일어난 순서대로 놓아 보세요.
      </p>
      <div className="st-layout st-layout--single">
        <div className="st-layout__side">
          <EventOrderPanel
            events={currentCase.events}
            currentOrder={eventOrderDraft}
            onPlace={onPlace}
            selectedEventId={selectedEventId}
            onSelectEvent={onSelectEvent}
            onUndo={onUndo}
            onReset={onReset}
            onSubmit={onSubmit}
            submitted={submitted}
          />
        </div>
      </div>
    </section>
  );
}
