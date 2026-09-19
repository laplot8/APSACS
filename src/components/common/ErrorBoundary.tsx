import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-lg bg-card text-card-foreground border border-border/70 rounded-2xl shadow-xl p-6 sm:p-8 text-center relative overflow-hidden">
            <div className="p-3 bg-destructive/10 text-destructive rounded-2xl w-fit mx-auto mb-4">
              <AlertTriangle className="h-8 w-8" />
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mb-2">
              Something went wrong
            </h1>

            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              An unexpected error occurred while rendering this page. You can try refreshing the component or return to the home page.
            </p>

            {import.meta.env.DEV && this.state.error && (
              <div className="text-left bg-muted/60 p-3 rounded-lg border border-border/50 text-xs font-mono text-destructive mb-6 max-h-40 overflow-y-auto whitespace-pre-wrap">
                <p className="font-semibold">{this.state.error.toString()}</p>
                {this.state.errorInfo?.componentStack}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="outline"
                onClick={this.handleReset}
                className="w-full sm:w-auto min-h-[42px] px-5 font-medium"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
              <Button
                onClick={this.handleGoHome}
                className="w-full sm:w-auto min-h-[42px] px-5 bg-primary text-primary-foreground font-semibold hover:bg-primary/90"
              >
                <Home className="h-4 w-4 mr-2" />
                Return to Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
