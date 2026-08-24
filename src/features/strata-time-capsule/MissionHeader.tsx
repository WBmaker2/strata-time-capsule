import type { RefObject } from 'react';

type Props = {
  missionIndex: number;
  missionCount: number;
  updateLogOpen: boolean;
  updateLogButtonRef: RefObject<HTMLButtonElement>;
  onOpenUpdateLog: () => void;
};

export function MissionHeader({
  missionIndex,
  missionCount,
  updateLogOpen,
  updateLogButtonRef,
  onOpenUpdateLog,
}: Props) {
  return (
    <header className="st-app-header">
      <div className="st-app-header__main">
        <h1 className="st-app-title">지층 시간 캡슐</h1>
        <p
          className="st-app-progress"
          aria-label={`미션 진행 ${missionIndex + 1} / ${missionCount}`}
        >
          미션 {missionIndex + 1} / {missionCount}
        </p>
      </div>
      <button
        ref={updateLogButtonRef}
        type="button"
        className="st-button st-button--ghost st-update-log__toggle"
        aria-expanded={updateLogOpen}
        aria-controls="st-update-log-content"
        aria-haspopup="dialog"
        onClick={onOpenUpdateLog}
      >
        업데이트 내역
      </button>
    </header>
  );
}
