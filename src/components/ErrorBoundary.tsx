import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

function wantsErrorPreview(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('errorPreview') === '1';
  } catch {
    return false;
  }
}

/** Shared recovery UI (real crash or `?errorPreview=1`). */
export function ErrorFallback({ onReload }: { onReload: () => void }) {
  return (
    <div className="min-h-dvh w-full bg-brand-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-brand-screen border border-brand-surface-light rounded-2xl p-6 text-center">
        <p className="text-2xl font-extrabold tracking-tight text-brand-primary mb-4">Alyo</p>
        <div className="w-full max-w-[200px] mx-auto mb-5" aria-hidden="true">
          <img
            src="/illustrations/access-denied.svg"
            alt=""
            className="w-full h-auto max-h-[160px] object-contain select-none pointer-events-none"
            draggable={false}
          />
        </div>
        <h1 className="text-lg font-extrabold text-white mb-2 tracking-tight">Algo se trabó</h1>
        <p className="text-sm text-zinc-400 font-medium leading-relaxed mb-6">
          No es tu culpa. Recargá la app para seguir. Tu historial en este dispositivo suele seguir
          ahí.
        </p>
        <button
          type="button"
          onClick={onReload}
          className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-text-onaccent text-xs font-extrabold rounded-full transition-all cursor-pointer active:scale-[0.98]"
        >
          Recargar
        </button>
      </div>
    </div>
  );
}

/**
 * Catches render crashes so the user sees a recovery screen instead of a blank app.
 * Preview: http://localhost:3000/?errorPreview=1
 */
export default class ErrorBoundary extends Component<Props, State> {
  // React 19 + useDefineForClassFields:false — re-declare for tsc
  declare props: Readonly<Props>;
  declare state: Readonly<State>;

  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[Alyo] ErrorBoundary', error, info.componentStack);
  }

  handleReload = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('errorPreview');
      window.location.href = url.pathname + (url.search || '') + url.hash;
    } catch {
      window.location.reload();
    }
  };

  render(): ReactNode {
    if (this.state.hasError || wantsErrorPreview()) {
      return <ErrorFallback onReload={this.handleReload} />;
    }
    return this.props.children;
  }
}
