import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { UPDATE_LOG } from '@/data/updateLog';

type DialogProps = {
  titleId: string;
  title: string;
  description?: string;
  onClose: () => void;
  initialFocusRef?: RefObject<HTMLElement>;
  returnFocusRef?: RefObject<HTMLElement>;
  className?: string;
  children: ReactNode;
};

function MissionDialog({
  titleId,
  title,
  description,
  onClose,
  initialFocusRef,
  returnFocusRef,
  className = '',
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus =
      returnFocusRef?.current ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const getFocusable = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getAttribute('aria-hidden') !== 'true');

    const firstFocus = initialFocusRef?.current ?? getFocusable()[0];
    firstFocus?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const active = document.activeElement;
      const activeIndex = active ? focusable.indexOf(active as HTMLElement) : -1;
      if (activeIndex < 0) {
        event.preventDefault();
        focusable[0].focus();
        return;
      }

      event.preventDefault();
      const nextIndex = event.shiftKey
        ? (activeIndex - 1 + focusable.length) % focusable.length
        : (activeIndex + 1) % focusable.length;
      focusable[nextIndex].focus();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
    // A dialog is mounted for one interaction session. Re-running this effect
    // during that session would incorrectly move focus back to the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="st-modal-overlay">
      <div
        ref={dialogRef}
        className={`st-modal${className ? ` ${className}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <h2 id={titleId} className="st-modal-title">
          {title}
        </h2>
        {description && <p className="st-modal-desc">{description}</p>}
        {children}
      </div>
    </div>
  );
}

type Props = {
  pendingReset: (() => void) | null;
  onCancelReset: () => void;
  onConfirmReset: () => void;
  resetReturnFocusRef: RefObject<HTMLElement>;
  updateLogOpen: boolean;
  onCloseUpdateLog: () => void;
  updateLogReturnFocusRef: RefObject<HTMLElement>;
  orderFeedback: string | null;
  onDismissFeedback: () => void;
  onContinueFeedback: () => void;
  feedbackReturnFocusRef: RefObject<HTMLElement>;
};

export function MissionDialogs({
  pendingReset,
  onCancelReset,
  onConfirmReset,
  resetReturnFocusRef,
  updateLogOpen,
  onCloseUpdateLog,
  updateLogReturnFocusRef,
  orderFeedback,
  onDismissFeedback,
  onContinueFeedback,
  feedbackReturnFocusRef,
}: Props) {
  const resetCancelRef = useRef<HTMLButtonElement>(null);
  const updateLogCloseRef = useRef<HTMLButtonElement>(null);
  const feedbackContinueRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      {pendingReset && (
        <MissionDialog
          titleId="st-reset-dialog-title"
          title="정말 처음부터 다시 할까요?"
          description="지금까지 배치한 걸 모두 지워요."
          onClose={onCancelReset}
          initialFocusRef={resetCancelRef}
          returnFocusRef={resetReturnFocusRef}
        >
          <div className="st-modal-actions">
            <button
              ref={resetCancelRef}
              type="button"
              className="st-button st-button--ghost"
              onClick={onCancelReset}
            >
              아니오
            </button>
            <button
              type="button"
              className="st-button st-button--primary"
              onClick={onConfirmReset}
            >
              네, 처음부터
            </button>
          </div>
        </MissionDialog>
      )}

      {updateLogOpen && (
        <MissionDialog
          titleId="st-update-log-title"
          title="업데이트 내역"
          onClose={onCloseUpdateLog}
          initialFocusRef={updateLogCloseRef}
          returnFocusRef={updateLogReturnFocusRef}
          className="st-update-log-modal"
        >
          <ul id="st-update-log-content" className="st-update-log__list">
            {UPDATE_LOG.map((update, index) => (
              <li key={index}>
                <span className="st-update-log__date">{update.date}</span>
                <span className="st-update-log__content">{update.content}</span>
              </li>
            ))}
          </ul>
          <div className="st-modal-actions">
            <button
              ref={updateLogCloseRef}
              type="button"
              className="st-button st-button--primary"
              onClick={onCloseUpdateLog}
            >
              닫기
            </button>
          </div>
        </MissionDialog>
      )}

      {orderFeedback && (
        <MissionDialog
          titleId="st-feedback-dialog-title"
          title="순서를 다시 살펴볼까요?"
          description={orderFeedback}
          onClose={onDismissFeedback}
          initialFocusRef={feedbackContinueRef}
          returnFocusRef={feedbackReturnFocusRef}
        >
          <div className="st-modal-actions">
            <button
              type="button"
              className="st-button st-button--ghost"
              onClick={onDismissFeedback}
            >
              다시 해볼래요
            </button>
            <button
              ref={feedbackContinueRef}
              type="button"
              className="st-button st-button--primary"
              onClick={onContinueFeedback}
            >
              그래도 계속할래요
            </button>
          </div>
        </MissionDialog>
      )}
    </>
  );
}
