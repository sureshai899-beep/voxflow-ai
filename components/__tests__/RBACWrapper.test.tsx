import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Protect from '../RBACWrapper';
import * as useRBACOfHooks from '../../hooks/useRBAC';

// Mock the usePermission hook
vi.mock('../../hooks/useRBAC', () => ({
    usePermission: vi.fn(),
}));

describe('RBACWrapper (Protect) Component', () => {
    it('renders children when user has permission', () => {
        vi.spyOn(useRBACOfHooks, 'usePermission').mockReturnValue(true);

        render(
            <Protect permission="test_perm">
                <div data-testid="protected-content">Content</div>
            </Protect>
        );

        expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    });

    it('does not render children when user lacks permission and no fallback is provided', () => {
        vi.spyOn(useRBACOfHooks, 'usePermission').mockReturnValue(false);

        const { container } = render(
            <Protect permission="test_perm">
                <div data-testid="protected-content">Content</div>
            </Protect>
        );

        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
        expect(container).toBeEmptyDOMElement();
    });

    it('renders fallback when user lacks permission and fallback is provided', () => {
        vi.spyOn(useRBACOfHooks, 'usePermission').mockReturnValue(false);

        render(
            <Protect permission="test_perm" fallback={<div data-testid="fallback">Access Denied</div>}>
                <div data-testid="protected-content">Content</div>
            </Protect>
        );

        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
        expect(screen.getByTestId('fallback')).toBeInTheDocument();
    });
});
