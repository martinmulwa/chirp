import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Top-level error boundary so unexpected errors show a friendly recovery screen.
 * Credit: Developed by MULWA.
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    void error;
    void info;
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-5 px-6 text-center">
          <div className="hw-panel-ink space-y-3 p-8">
            <h1 className="font-display text-3xl font-bold text-[var(--hw-ink)]">
              Oops — a sour note!
            </h1>
            <p className="text-base text-[var(--hw-ink-muted)]">
              Something unexpected stopped this page. Reloading will bring Chirp right back with your saved progress.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="hw-btn hw-btn-sun min-h-[44px] px-6 text-base"
            >
              Reload Chirp
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
