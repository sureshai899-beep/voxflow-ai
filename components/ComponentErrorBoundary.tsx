import React, { ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './ui';
import { log } from '../utils/logger';

interface Props {
    children?: ReactNode;
    fallbackMessage?: string;
    onReset?: () => void;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

/**
 * A slim error boundary for wrapping individual components (like charts, lists) 
 * so that a localized failure doesn't crash the entire page.
 */
class ComponentErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        log.error("Component Boundary Caught Disruption", {
            error: error.message,
            stack: errorInfo.componentStack
        });
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
        if (this.props.onReset) {
            this.props.onReset();
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center p-6 bg-surface/50 border border-white/5 rounded-xl text-center">
                    <AlertCircle className="text-error mb-3" size={24} />
                    <h3 className="text-sm font-semibold text-white mb-1">Component Rendering Error</h3>
                    <p className="text-xs text-textMuted mb-4">
                        {this.props.fallbackMessage || "This specific section failed to load."}
                    </p>
                    <Button variant="secondary" size="sm" className="gap-2" onClick={this.handleReset}>
                        <RefreshCw size={14} /> Retry
                    </Button>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ComponentErrorBoundary;
