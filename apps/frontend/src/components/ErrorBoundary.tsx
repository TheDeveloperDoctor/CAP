import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(err: unknown): State {
    return { hasError: true, message: err instanceof Error ? err.message : 'Unknown error' };
  }

  public override componentDidCatch(err: unknown, info: ErrorInfo): void {
    // Forwarded to observability stack in production. Swallowing is intentional here:
    // the boundary already surfaces a user-visible fallback.
    console.error('ErrorBoundary caught:', err, info.componentStack);
  }

  public override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      this.props.fallback ?? (
        <div className="cap-fatal" role="alert">
          <h2>Something broke</h2>
          <p>{this.state.message}</p>
          <p>Refresh the page to try again.</p>
        </div>
      )
    );
  }
}
