import { OrderingPanel } from './OrderingPanel';
import type { StrataCase } from '@/types';

type Props = {
  currentCase: StrataCase;
  layerStrata: StrataCase['strata'];
  orderDraft: (string | null)[];
  selectedStratumId: string | null;
  onSelectStratum: (id: string) => void;
  onPlace: (slotIndex: number) => void;
  onUndo: () => void;
  onReset: () => void;
  onSubmit: () => void;
};

export function FirstOrderScreen({
  currentCase,
  layerStrata,
  orderDraft,
  selectedStratumId,
  onSelectStratum,
  onPlace,
  onUndo,
  onReset,
  onSubmit,
}: Props) {
  return (
    <OrderingPanel
      headingId="st-order-first-heading"
      title="1차 순서 세우기"
      desc="단서를 열기 전, 먼저 형성된 층(오래됨)부터 차례로 칸에 놓아 보세요. 카드를 고른 뒤 칸을 눌러요."
      strata={currentCase.strata}
      layerStrata={layerStrata}
      diagramLabel={`${currentCase.title} 단면`}
      orderDraft={orderDraft}
      selectedStratumId={selectedStratumId}
      onSelectStratum={onSelectStratum}
      onPlace={onPlace}
      onUndo={onUndo}
      onReset={onReset}
      submitLabel="1차 순서 제출"
      submitDisabled={false}
      onSubmit={onSubmit}
    />
  );
}
