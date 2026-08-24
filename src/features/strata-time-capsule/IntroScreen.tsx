import type { StrataCase } from '@/types';

type Props = {
  missionIndex: number;
  missionCount: number;
  currentCase: StrataCase;
  relativeAgeNotice: string;
  onStart: () => void;
};

export function IntroScreen({
  missionIndex,
  missionCount,
  currentCase,
  relativeAgeNotice,
  onStart,
}: Props) {
  return (
    <section className="st-intro" aria-labelledby="st-intro-heading">
      <p className="st-eyebrow">미션 {missionIndex + 1} / {missionCount}</p>
      <h2 id="st-intro-heading" className="st-page-title">{currentCase.title}</h2>
      <p className="st-notice" role="note">{relativeAgeNotice}</p>
      <p className="st-brief">{currentCase.brief}</p>

      <div className="st-intro-actions">
        <button
          type="button"
          className="st-button st-button--primary st-button--next-step"
          onClick={onStart}
        >
          조사 시작
        </button>
      </div>
    </section>
  );
}
