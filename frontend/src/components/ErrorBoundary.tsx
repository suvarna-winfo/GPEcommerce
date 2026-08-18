import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

// Error boundaries require a class component (documented exception to the
// "functional components only" rule in the Frontend TDD, Section 7.6).
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // In production this would be forwarded to an observability tool (e.g. Sentry).
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  handleReload = (): void => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-md p-10 text-center">
          <h1 className="mb-2 font-serif text-2xl text-ink-900">Something went wrong</h1>
          <p className="mb-6 text-sm text-ink-500">
            An unexpected error occurred. Please try reloading the page.
          </p>
          <button className="btn-primary" onClick={this.handleReload}>
            Back to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
