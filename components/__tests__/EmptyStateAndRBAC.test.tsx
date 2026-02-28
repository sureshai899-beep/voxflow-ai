import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import EmptyState from '../../components/EmptyState';
import Protect from '../../components/RBACWrapper';

// ─── Store helpers ────────────────────────────────────────────────────────────
const makeStore = (user: any = null, matrix: any = {}) =>
    configureStore({
        reducer: {
            auth: () => ({ user, isAuthenticated: !!user, isLoading: false }),
            roles: () => ({ matrix }),
        },
    } as any);

// ── EmptyState ────────────────────────────────────────────────────────────────
describe('EmptyState', () => {
    it('renders title and description', () => {
        render(<EmptyState title="No leads found" description="Add your first lead to get started." />);
        expect(screen.getByText('No leads found')).toBeInTheDocument();
        expect(screen.getByText('Add your first lead to get started.')).toBeInTheDocument();
    });

    it('renders the default Code icon when no icon prop is provided', () => {
        const { container } = render(<EmptyState title="T" description="D" />);
        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('renders a custom icon when provided', () => {
        const CustomIcon = () => <span data-testid="custom-icon">★</span>;
        render(<EmptyState title="T" description="D" icon={<CustomIcon />} />);
        expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    });

    it('renders action button when actionLabel and onAction are provided', () => {
        const onAction = vi.fn();
        render(<EmptyState title="T" description="D" actionLabel="Add Lead" onAction={onAction} />);
        expect(screen.getByText('Add Lead')).toBeInTheDocument();
    });

    it('calls onAction when action button is clicked', () => {
        const onAction = vi.fn();
        render(<EmptyState title="T" description="D" actionLabel="Add Lead" onAction={onAction} />);
        fireEvent.click(screen.getByText('Add Lead'));
        expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('does not render action button when onAction is missing', () => {
        render(<EmptyState title="T" description="D" actionLabel="Add Lead" />);
        expect(screen.queryByText('Add Lead')).not.toBeInTheDocument();
    });

    it('renders secondary action button when secondaryActionLabel is provided', () => {
        const onSecondary = vi.fn();
        render(<EmptyState title="T" description="D" secondaryActionLabel="Learn more" onSecondaryAction={onSecondary} />);
        const btn = screen.getByText('Learn more');
        expect(btn).toBeInTheDocument();
        fireEvent.click(btn);
        expect(onSecondary).toHaveBeenCalledTimes(1);
    });
});

// ── Protect (RBACWrapper) ─────────────────────────────────────────────────────
describe('Protect (RBACWrapper)', () => {
    it('renders children when user has the required permission', () => {
        const matrix = { analytics_view: { admin: true } };
        const store = makeStore({ role: 'admin' }, matrix);
        render(
            <Provider store={store}>
                <Protect permission="analytics_view">
                    <span>Analytics Dashboard</span>
                </Protect>
            </Provider>
        );
        expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();
    });

    it('renders null (no fallback) when user lacks permission', () => {
        const matrix = { analytics_view: { admin: true, agent: false } };
        const store = makeStore({ role: 'agent' }, matrix);
        render(
            <Provider store={store}>
                <Protect permission="analytics_view">
                    <span>Should not appear</span>
                </Protect>
            </Provider>
        );
        expect(screen.queryByText('Should not appear')).not.toBeInTheDocument();
    });

    it('renders fallback when user lacks permission and fallback is provided', () => {
        const matrix = { admin_panel: { admin: true, agent: false } };
        const store = makeStore({ role: 'agent' }, matrix);
        render(
            <Provider store={store}>
                <Protect permission="admin_panel" fallback={<span>Access Denied</span>}>
                    <span>Admin Panel</span>
                </Protect>
            </Provider>
        );
        expect(screen.getByText('Access Denied')).toBeInTheDocument();
        expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
    });

    it('renders null when no user is authenticated', () => {
        const store = makeStore(null, { analytics_view: { admin: true } });
        render(
            <Provider store={store}>
                <Protect permission="analytics_view">
                    <span>Protected</span>
                </Protect>
            </Provider>
        );
        expect(screen.queryByText('Protected')).not.toBeInTheDocument();
    });
});
