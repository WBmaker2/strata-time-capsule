import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { StrataTimeCapsuleApp } from '@/features/strata-time-capsule/StrataTimeCapsuleApp';
import '@/index.css';

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('지층 시간 캡슐을 표시하지 못했습니다.', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="st-app st-error-screen" role="alert">
          <section className="st-intro" aria-labelledby="st-error-heading">
            <p className="st-eyebrow">잠시 문제가 생겼어요</p>
            <h1 id="st-error-heading" className="st-page-title">
              앱을 다시 불러오지 못했어요.
            </h1>
            <p className="st-brief">
              새로고침한 뒤에도 문제가 계속되면 선생님께 알려 주세요.
            </p>
            <div className="st-intro-actions">
              <button type="button" className="st-button st-button--primary" onClick={this.handleReload}>
                새로고침
              </button>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <AppErrorBoundary>
      <StrataTimeCapsuleApp />
    </AppErrorBoundary>,
  );
}
