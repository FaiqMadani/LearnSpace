import { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LearnSpace ErrorBoundary:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.hash = '#/beranda';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-5 text-[var(--text-ink)]">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-8 text-center">
            <h1 className="font-display text-2xl font-medium">
              Terjadi Gangguan Tampilan
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Maaf, halaman mengalami kesalahan tak terduga. Silakan kembali ke
              Beranda untuk melanjutkan belajar.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <RotateCcw className="h-4 w-4" />
              Kembali ke Beranda
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
