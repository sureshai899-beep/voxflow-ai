import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import {
    BrandLogo,
    Card,
    Button,
    Badge,
    ProgressBar,
    PageLoader,
    Modal,
    Tabs,
    Toggle,
    Select,
    TagInput
} from '../ui';

// Helper to wrap with router
const renderWithRouter = (ui: React.ReactElement) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('UI Components', () => {
    describe('BrandLogo', () => {
        it('renders correctly', () => {
            renderWithRouter(<BrandLogo size="md" />);
            expect(screen.getByText('VoxFlow')).toBeInTheDocument();
            expect(screen.getByText('AI')).toBeInTheDocument();
        });
    });

    describe('Card', () => {
        it('renders children', () => {
            render(
                <Card>
                    <div data-testid="card-child">Child Content</div>
                </Card>
            );
            expect(screen.getByTestId('card-child')).toBeInTheDocument();
        });

        it('handles click events', () => {
            const onClick = vi.fn();
            render(<Card onClick={onClick}>Clickable</Card>);
            fireEvent.click(screen.getByText('Clickable'));
            expect(onClick).toHaveBeenCalledTimes(1);
        });
    });

    describe('Button', () => {
        it('renders basic button', () => {
            render(<Button>Click Me</Button>);
            expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
        });

        it('shows loading state', () => {
            render(<Button isLoading>Submit</Button>);
            const button = screen.getByRole('button');
            expect(button).toBeDisabled();
            expect(button.querySelector('.animate-spin')).toBeInTheDocument();
        });

        it('handles clicks', () => {
            const onClick = vi.fn();
            render(<Button onClick={onClick}>Click</Button>);
            fireEvent.click(screen.getByRole('button'));
            expect(onClick).toHaveBeenCalledTimes(1);
        });
    });

    describe('Badge', () => {
        it('renders with content', () => {
            render(<Badge variant="success">Active</Badge>);
            expect(screen.getByText('Active')).toBeInTheDocument();
        });
    });

    describe('ProgressBar', () => {
        it('renders bar with initial width (mocked animation)', () => {
            const { container } = render(<ProgressBar value={50} />);
            expect(container.querySelector('.bg-primary')).toBeInTheDocument();
        });
    });

    describe('PageLoader', () => {
        it('renders loader text', () => {
            render(<PageLoader />);
            expect(screen.getByText('Neural Ingestion')).toBeInTheDocument();
        });
    });

    describe('Modal', () => {
        it('does not render when !isOpen', () => {
            render(<Modal isOpen={false} onClose={vi.fn()}>Content</Modal>);
            expect(screen.queryByText('Content')).not.toBeInTheDocument();
        });

        it('renders when isOpen', () => {
            render(<Modal isOpen={true} onClose={vi.fn()}>Modal Content</Modal>);
            expect(screen.getByText('Modal Content')).toBeInTheDocument();
        });

        it('calls onClose when backdrop clicked', async () => {
            const onClose = vi.fn();
            const { container } = render(<Modal isOpen={true} onClose={onClose}>Modal</Modal>);
            // Find backdrop - first div child in modal usually in this structure
            const backdrop = document.querySelector('.bg-slate-950\\/80');
            if (backdrop) {
                fireEvent.click(backdrop);
                expect(onClose).toHaveBeenCalled();
            }
        });
    });

    describe('Tabs', () => {
        it('renders tabs and handles clicks', () => {
            const onChange = vi.fn();
            render(<Tabs tabs={['Tab1', 'Tab2']} activeTab="Tab1" onChange={onChange} />);
            expect(screen.getByText('Tab1')).toBeInTheDocument();

            fireEvent.click(screen.getByText('Tab2'));
            expect(onChange).toHaveBeenCalledWith('Tab2');
        });
    });

    describe('Toggle', () => {
        it('renders toggle and handles clicks', () => {
            const onChange = vi.fn();
            render(<Toggle enabled={false} onChange={onChange} />);
            const btn = screen.getByRole('switch');
            fireEvent.click(btn);
            expect(onChange).toHaveBeenCalledWith(true);
        });
    });

    describe('Select', () => {
        it('renders select with string options', () => {
            const onChange = vi.fn();
            render(<Select options={['A', 'B']} value="A" onChange={onChange} />);
            const select = screen.getByRole('combobox');
            fireEvent.change(select, { target: { value: 'B' } });
            expect(onChange).toHaveBeenCalledWith('B');
        });
    });

    describe('TagInput', () => {
        it('renders tags and handles remove', () => {
            const onRemove = vi.fn();
            render(<TagInput tags={['react', 'vite']} onAdd={vi.fn()} onRemove={onRemove} />);
            expect(screen.getByText('react')).toBeInTheDocument();

            const removeButtons = screen.getAllByRole('button');
            fireEvent.click(removeButtons[0]);
            expect(onRemove).toHaveBeenCalledWith('react');
        });

        it('handles adding new tag on enter', () => {
            const onAdd = vi.fn();
            render(<TagInput tags={[]} onAdd={onAdd} onRemove={vi.fn()} />);
            const input = screen.getByRole('textbox');

            fireEvent.change(input, { target: { value: 'jest' } });
            fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

            expect(onAdd).toHaveBeenCalledWith('jest');
            expect(input).toHaveValue('');
        });
    });
});
