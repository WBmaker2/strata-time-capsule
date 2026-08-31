import type { StrataCase } from '@/types';

type Props = {
  currentCase: StrataCase;
  relativeAgeNotice: string;
  onStart: () => void;
};

export function IntroScreen({
  currentCase,
  relativeAgeNotice,
  onStart,
}: Props) {
  return (
    <section className="st-intro" aria-labelledby="st-intro-heading">
      <p className="st-eyebrow">이번 미션</p>
      <h2 id="st-intro-heading" className="st-page-title">{currentCase.title}</h2>
      <div className="st-intro-overview">
        <div className="st-intro-briefing">
          <p className="st-notice" role="note">{relativeAgeNotice}</p>
          <p className="st-brief">{currentCase.brief}</p>
        </div>
        <aside className="st-mission-roadmap" aria-labelledby="st-roadmap-heading">
          <h3 id="st-roadmap-heading" className="st-section-title">조사 순서</h3>
          <ol>
            <li><span>1</span> 단면 관찰</li>
            <li><span>2</span> 순서 세우기</li>
            <li><span>3</span> 근거 고르기</li>
            <li><span>4</span> 내 생각 설명</li>
          </ol>
        </aside>
      </div>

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
