import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button, Card } from './ui';
import { log } from '../utils/logger';

interface ErrorBoundaryProps {
  children?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary component to catch rendering errors in its child component tree.
 */
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState;
  props: ErrorBoundaryProps;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    log.fatal("Critical Renderer Disruption", { 
      error: error.toString(), 
      componentStack: errorInfo.componentStack 
    });
  }

  render() {
    const { hasError, error } = this.state;
    const { children } = this.props;

    if (hasError) {
      // Safe error message conversion
      const errorMessage = error instanceof Error 
        ? error.message 
        : (typeof error === 'string' ? error : JSON.stringify(error) || 'An unknown disruption occurred');

      return (
        <div className="min-h-screen bg-[#0f1523] flex items-center justify-center p-4">
          <Card className="max-w-md w-full bg-[#182035] border-gray-800 text-center p-8">
            <div className="size-16 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Something went wrong</h1>
            <p className="text-textMuted text-sm mb-6">
              The application encountered an unexpected error. Our team has been notified.
            </p>
            <div className="bg-[#0f1523] border border-gray-800 rounded p-4 mb-6 text-left overflow-auto max-h-32 custom-scrollbar">
                <code className="text-xs text-error font-mono break-words">
                    {errorMessage}
                </code>
            </div>
            <div className="flex gap-3 justify-center">
              <Button 
                variant="secondary" 
                className="gap-2"
                onClick={() => window.location.href = '/'}
              >
                <Home size={16} /> Go Home
              </Button>
              <Button 
                className="gap-2 bg-primary hover:bg-primaryHover text-white"
                onClick={() => window.location.reload()}
              >
                <RefreshCw size={16} /> Reload Page
              </Button>
            </div>
          </Card>
        </div>
      );
    }

    return children;
  }
}

export default ErrorBoundary;