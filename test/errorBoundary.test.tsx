import { describe, it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { AppErrorBoundary } from '@/main';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function ExplodingChild(): never {
  throw new Error('test rendering failure');
}

describe('AppErrorBoundary', () => {
  it('런타임 오류 시 한국어 복구 화면을 표시한다', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const container = document.createElement('div');
    document.body.replaceChildren(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        createElement(
          AppErrorBoundary,
          null,
          createElement(ExplodingChild),
        ),
      );
    });

    expect(container.querySelector('[role="alert"]')).toBeTruthy();
    expect(container.textContent).toContain('앱을 다시 불러오지 못했어요');
    expect(container.textContent).toContain('새로고침');

    act(() => root.unmount());
    document.body.replaceChildren();
    consoleError.mockRestore();
  });
});
