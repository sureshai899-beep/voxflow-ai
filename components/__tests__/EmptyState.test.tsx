import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import EmptyState from '../EmptyState';

describe('EmptyState Component', () => {
    it('renders title and description', () => {
        render(<EmptyState title="No Data" description="There is no data available." />);
        expect(screen.getByText('No Data')).toBeInTheDocument();
        expect(screen.getByText('There is no data available.')).toBeInTheDocument();
    });

    it('renders action button when actionLabel and onAction are provided', () => {
        const onAction = vi.fn();
        render(
            <EmptyState
                title="Test"
                description="Test desc"
                actionLabel="Click Me"
                onAction={onAction}
            />
        );

        const button = screen.getByText('Click Me');
        expect(button).toBeInTheDocument();
        fireEvent.click(button);
        expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('renders secondary action button when provided', () => {
        const onSecondaryAction = vi.fn();
        render(
            <EmptyState
                title="Test"
                description="Test desc"
                secondaryActionLabel="Secondary"
                onSecondaryAction={onSecondaryAction}
            />
        );

        const secButton = screen.getByText('Secondary');
        expect(secButton).toBeInTheDocument();
        fireEvent.click(secButton);
        expect(onSecondaryAction).toHaveBeenCalledTimes(1);
    });

    it('renders custom icon if provided', () => {
        render(
            <EmptyState
                title="Test"
                description="Test desc"
                icon={<div data-testid="custom-icon">Icon</div>}
            />
        );
        expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    });
});
