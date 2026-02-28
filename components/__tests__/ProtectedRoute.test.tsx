import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Routes, Route, Outlet } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import ProtectedRoute from '../../components/ProtectedRoute';

// ─── Store factory ────────────────────────────────────────────────────────────
const makeStore = (authState: object) =>
    configureStore({
        reducer: {
            auth: () => authState,
        },
    } as any);

// Helper to render a route tree under MemoryRouter with the given store
const renderRoute = (authState: object, allowedRoles?: string[], initialPath = '/protected') =>
    render(
        <Provider store={makeStore(authState)}>
            <MemoryRouter initialEntries={[initialPath]}>
                <Routes>
                    <Route element={<ProtectedRoute allowedRoles={allowedRoles as any} />}>
                        <Route path="/protected" element={<div>Protected Content</div>} />
                    </Route>
                    <Route path="/login" element={<div>Login Page</div>} />
                    <Route path="/app/dashboard" element={<div>Dashboard</div>} />
                </Routes>
            </MemoryRouter>
        </Provider>
    );

describe('ProtectedRoute', () => {
    it('renders outlet content when user is authenticated', () => {
        renderRoute({ isAuthenticated: true, user: { role: 'admin' }, isLoading: false });
        expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('redirects to /login when user is not authenticated', () => {
        renderRoute({ isAuthenticated: false, user: null, isLoading: false });
        expect(screen.getByText('Login Page')).toBeInTheDocument();
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('shows PageLoader when isLoading is true', () => {
        const { container } = renderRoute({ isAuthenticated: false, user: null, isLoading: true });
        // PageLoader renders a loading indicator — check no content is shown
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
        expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
    });

    it('renders outlet when user role is in allowedRoles', () => {
        renderRoute(
            { isAuthenticated: true, user: { role: 'admin', email: 'a@b.com' }, isLoading: false },
            ['admin', 'manager']
        );
        expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('redirects to dashboard when user role is NOT in allowedRoles', () => {
        renderRoute(
            { isAuthenticated: true, user: { role: 'agent', email: 'a@b.com' }, isLoading: false },
            ['admin']
        );
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('renders outlet when no allowedRoles restriction is set', () => {
        renderRoute({ isAuthenticated: true, user: { role: 'agent' }, isLoading: false });
        expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
});
