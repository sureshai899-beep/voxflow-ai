import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorBoundary from '../../components/ErrorBoundary';

// A component that throws when "shouldThrow" is true
const Thrower = ({ shouldThrow }: { shouldThrow: boolean }) => {
    if (shouldThrow) throw new Error('Test render error');
    return <div>Content rendered fine</div>;
};

// Suppress console.error for expected boundary catches
const originalConsoleError = console.error;
beforeEach(() => {
    console.error = vi.fn();
});
afterEach(() => {
    console.error = originalConsoleError;
});

describe('ErrorBoundary', () => {
    it('renders children when there is no error', () => {
        render(
            <ErrorBoundary>
                <Thrower shouldThrow={false} />
            </ErrorBoundary>
        );
        expect(screen.getByText('Content rendered fine')).toBeInTheDocument();
    });

    it('renders the error fallback UI when a child throws', () => {
        render(
            <ErrorBoundary>
                <Thrower shouldThrow={true} />
            </ErrorBoundary>
        );
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('displays the thrown error message in the fallback UI', () => {
        render(
            <ErrorBoundary>
                <Thrower shouldThrow={true} />
            </ErrorBoundary>
        );
        expect(screen.getByText('Test render error')).toBeInTheDocument();
    });

    it('shows a "Go Home" button in the fallback UI', () => {
        render(
            <ErrorBoundary>
                <Thrower shouldThrow={true} />
            </ErrorBoundary>
        );
        expect(screen.getByText(/Go Home/i)).toBeInTheDocument();
    });

    it('shows a "Reload Page" button in the fallback UI', () => {
        render(
            <ErrorBoundary>
                <Thrower shouldThrow={true} />
            </ErrorBoundary>
        );
        expect(screen.getByText(/Reload Page/i)).toBeInTheDocument();
    });

    it('"Go Home" navigates to "/"', () => {
        const originalHref = window.location.href;
        Object.defineProperty(window, 'location', {
            writable: true,
            value: { href: '/' },
        });
        render(
            <ErrorBoundary>
                <Thrower shouldThrow={true} />
            </ErrorBoundary>
        );
        fireEvent.click(screen.getByText(/Go Home/i));
        expect(window.location.href).toBe('/');
    });

    it('"Reload Page" calls window.location.reload', () => {
        const reloadMock = vi.fn();
        Object.defineProperty(window, 'location', {
            writable: true,
            value: { reload: reloadMock },
        });
        render(
            <ErrorBoundary>
                <Thrower shouldThrow={true} />
            </ErrorBoundary>
        );
        fireEvent.click(screen.getByText(/Reload Page/i));
        expect(reloadMock).toHaveBeenCalledTimes(1);
    });

    it('renders multiple children without error', () => {
        render(
            <ErrorBoundary>
                <span>child a</span>
                <span>child b</span>
            </ErrorBoundary>
        );
        expect(screen.getByText('child a')).toBeInTheDocument();
        expect(screen.getByText('child b')).toBeInTheDocument();
    });
});
