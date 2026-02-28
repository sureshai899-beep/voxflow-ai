import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OnboardingTour } from '../OnboardingTour';

// Mock framer-motion
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => children,
}));

describe('OnboardingTour Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        // Mock getBoundingClientRect for elements
        document.getElementById = vi.fn().mockReturnValue({
            getBoundingClientRect: () => ({
                top: 100,
                left: 100,
                width: 100,
                height: 100,
                bottom: 200,
                right: 200,
            }),
            scrollIntoView: vi.fn(),
        });
    });

    it('renders nothing if target elements are not found', () => {
        vi.mocked(document.getElementById).mockReturnValue(null);
        const { container } = render(<OnboardingTour onComplete={vi.fn()} />);
        expect(container.firstChild).toBeNull();
    });

    it('renders the first step correctly', () => {
        render(<OnboardingTour onComplete={vi.fn()} />);
        expect(screen.getByText('Your Command Center')).toBeInTheDocument();
        expect(screen.getByText(/Welcome to VoxAssist/)).toBeInTheDocument();
    });

    it('advances through steps on Next click', () => {
        render(<OnboardingTour onComplete={vi.fn()} />);

        const nextBtn = screen.getByText('Next');
        fireEvent.click(nextBtn);

        expect(screen.getByText('Real-time Intelligence')).toBeInTheDocument();

        fireEvent.click(screen.getByText('Next'));
        expect(screen.getByText('AI Agent Deployment')).toBeInTheDocument();
    });

    it('calls onComplete on the final step', () => {
        const onComplete = vi.fn();
        render(<OnboardingTour onComplete={onComplete} />);

        // Advance to end
        fireEvent.click(screen.getByText('Next')); // 2
        fireEvent.click(screen.getByText('Next')); // 3
        fireEvent.click(screen.getByText('Next')); // 4

        const finishBtn = screen.getByText('Get Started');
        fireEvent.click(finishBtn);

        expect(onComplete).toHaveBeenCalled();
    });

    it('goes back on Prev click', () => {
        render(<OnboardingTour onComplete={vi.fn()} />);

        fireEvent.click(screen.getByText('Next'));
        expect(screen.getByText('Real-time Intelligence')).toBeInTheDocument();

        // Prev button only appears after first step
        // The button has children ChevronLeft icon, find by type/class if needed but let's check text/role
        // In our mock Button, children are rendered as is.
        // The Prev button in code: <Button variant="secondary" size="sm" onClick={handlePrev} className="size-10 p-0 rounded-xl border-slate-200"><ChevronLeft size={18} /></Button>
        // It has no text. We should find it by its icon's parent or something.
        // Actually, let's look at the DOM.
        const buttons = screen.getAllByRole('button');
        // Button 0: Close (X)
        // Button 1: Prev (if > 0)
        // Button 2: Next
        fireEvent.click(buttons[1]);

        expect(screen.getByText('Your Command Center')).toBeInTheDocument();
    });
});
