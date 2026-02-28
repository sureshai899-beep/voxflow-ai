import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { renderHook } from '@testing-library/react';
import { useNotification } from '../../hooks/useNotification';
import { usePermission, useRole } from '../../hooks/useRBAC';

// ─── Shared store helpers ─────────────────────────────────────────────────────

const makeAuthStore = (user: any = null, isAuthenticated = false, matrix: any = {}) =>
    configureStore({
        reducer: {
            auth: () => ({ user, isAuthenticated, isLoading: false }),
            roles: () => ({ matrix }),
            notifications: () => ({ items: [] }),
        },
    } as any);

const withStore = (store: any) =>
    ({ children }: any) => <Provider store={store}>{children}</Provider>;

// ── useNotification ───────────────────────────────────────────────────────────
describe('useNotification', () => {
    it('dispatches success notification', () => {
        const store = makeAuthStore();
        const dispatchSpy = vi.spyOn(store, 'dispatch');
        const { result } = renderHook(() => useNotification(), { wrapper: withStore(store) });
        result.current.success('Operation done!');
        expect(dispatchSpy).toHaveBeenCalledTimes(1);
        const action = dispatchSpy.mock.calls[0][0] as any;
        expect(action.payload.type).toBe('success');
        expect(action.payload.message).toBe('Operation done!');
    });

    it('dispatches error notification', () => {
        const store = makeAuthStore();
        const dispatchSpy = vi.spyOn(store, 'dispatch');
        const { result } = renderHook(() => useNotification(), { wrapper: withStore(store) });
        result.current.error('Something failed!');
        const action = dispatchSpy.mock.calls[0][0] as any;
        expect(action.payload.type).toBe('error');
    });

    it('dispatches info notification', () => {
        const store = makeAuthStore();
        const dispatchSpy = vi.spyOn(store, 'dispatch');
        const { result } = renderHook(() => useNotification(), { wrapper: withStore(store) });
        result.current.info('FYI!');
        const action = dispatchSpy.mock.calls[0][0] as any;
        expect(action.payload.type).toBe('info');
    });

    it('dispatches warning notification', () => {
        const store = makeAuthStore();
        const dispatchSpy = vi.spyOn(store, 'dispatch');
        const { result } = renderHook(() => useNotification(), { wrapper: withStore(store) });
        result.current.warn('Heads up!');
        const action = dispatchSpy.mock.calls[0][0] as any;
        expect(action.payload.type).toBe('warning');
    });

    it('uses custom duration when provided', () => {
        const store = makeAuthStore();
        const dispatchSpy = vi.spyOn(store, 'dispatch');
        const { result } = renderHook(() => useNotification(), { wrapper: withStore(store) });
        result.current.success('Done', 3000);
        const action = dispatchSpy.mock.calls[0][0] as any;
        expect(action.payload.duration).toBe(3000);
    });
});

// ── usePermission ─────────────────────────────────────────────────────────────
describe('usePermission', () => {
    it('returns false when no user is logged in', () => {
        const store = makeAuthStore(null, false, { analytics_view: { admin: true } });
        const { result } = renderHook(() => usePermission('analytics_view'), { wrapper: withStore(store) });
        expect(result.current).toBe(false);
    });

    it('returns false when permission key is not in matrix', () => {
        const store = makeAuthStore({ role: 'admin' }, true, {});
        const { result } = renderHook(() => usePermission('nonexistent_permission'), { wrapper: withStore(store) });
        expect(result.current).toBe(false);
    });

    it('returns true when user role has the permission in matrix', () => {
        const matrix = { analytics_view: { admin: true, agent: false } };
        const store = makeAuthStore({ role: 'admin' }, true, matrix);
        const { result } = renderHook(() => usePermission('analytics_view'), { wrapper: withStore(store) });
        expect(result.current).toBe(true);
    });

    it('returns false when user role does NOT have the permission', () => {
        const matrix = { analytics_view: { admin: true, agent: false } };
        const store = makeAuthStore({ role: 'agent' }, true, matrix);
        const { result } = renderHook(() => usePermission('analytics_view'), { wrapper: withStore(store) });
        expect(result.current).toBe(false);
    });
});

// ── useRole ───────────────────────────────────────────────────────────────────
describe('useRole', () => {
    it('returns false when no user is logged in', () => {
        const store = makeAuthStore(null);
        const { result } = renderHook(() => useRole(['admin']), { wrapper: withStore(store) });
        expect(result.current).toBe(false);
    });

    it('returns true when user role is in the allowed list', () => {
        const store = makeAuthStore({ role: 'admin' }, true, {});
        const { result } = renderHook(() => useRole(['admin', 'manager']), { wrapper: withStore(store) });
        expect(result.current).toBe(true);
    });

    it('returns false when user role is NOT in the allowed list', () => {
        const store = makeAuthStore({ role: 'agent' }, true, {});
        const { result } = renderHook(() => useRole(['admin', 'manager']), { wrapper: withStore(store) });
        expect(result.current).toBe(false);
    });

    it('returns false for empty allowed roles array', () => {
        const store = makeAuthStore({ role: 'admin' }, true, {});
        const { result } = renderHook(() => useRole([]), { wrapper: withStore(store) });
        expect(result.current).toBe(false);
    });
});
