import { describe, it, expect, vi, beforeEach } from 'vitest';
import { store, selectQualifiedLeads, selectActiveTickets } from '../store';
import { notificationsSlice } from '../slices';
import { recordAction } from '../../utils/audit';
import { workflowService } from '../../services/workflows';
import { RoleType } from '../../types';

// Mock dependencies for middleware
vi.mock('../../utils/audit', () => ({
    recordAction: vi.fn(),
}));

vi.mock('../../services/workflows', () => ({
    workflowService: {
        logEmailDispatch: vi.fn(),
    },
}));

describe('Redux Store', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Selectors', () => {
        it('selectQualifiedLeads filters leads correctly', () => {
            const state = {
                leads: {
                    entities: {
                        '1': { id: '1', status: 'New' },
                        '2': { id: '2', status: 'Qualified' }
                    },
                    ids: ['1', '2']
                }
            } as any;
            const result = selectQualifiedLeads(state);
            expect(result).toHaveLength(1);
            expect(result[0].id).toBe('2');
        });

        it('selectActiveTickets filters out closed tickets', () => {
            const state = {
                tickets: {
                    entities: {
                        '1': { id: '1', status: 'Open' },
                        '2': { id: '2', status: 'Closed' }
                    },
                    ids: ['1', '2']
                }
            } as any;
            const result = selectActiveTickets(state);
            expect(result).toHaveLength(1);
            expect(result[0].id).toBe('1');
        });
    });

    describe('Audit Middleware', () => {
        it('records an action when a mapped mutation is fulfilled', () => {
            const user = { id: 'u1', name: 'User', role: RoleType.Admin };
            // Set auth state
            store.dispatch({ type: 'auth/setAuth', payload: { user, token: 't' } });

            // Trigger action that should be audited
            store.dispatch({
                type: 'leads/create/fulfilled',
                payload: { id: 'l1' }
            });

            expect(recordAction).toHaveBeenCalledWith(
                'Lead Provisioned',
                expect.stringContaining('leads/create'),
                expect.objectContaining({ id: 'u1' })
            );
        });

        it('does not record action for non-mapped types', () => {
            store.dispatch({
                type: 'some/other/action/fulfilled',
                payload: {}
            });
            expect(recordAction).not.toHaveBeenCalled();
        });
    });

    describe('Automation Middleware', () => {
        it('triggers automation and notification on matched trigger', () => {
            // Setup automation in state via reducer (workflowsSlice)
            const automation = { id: 'a1', name: 'New Lead Auto', trigger_event: 'lead.created', enabled: true };
            store.dispatch({ type: 'workflows/esc/fetch/fulfilled', payload: [] }); // simple init
            // Hacky way to inject into store state if slice allows or use existing actions
            // For this test, we assume the store state has it.
            // Since we use the real store, we need to dispatch an action that sets it.
            store.dispatch({
                type: 'workflows/email/fetch/fulfilled',
                payload: [automation]
            });

            // Trigger the action
            store.dispatch({
                type: 'leads/create/fulfilled',
                payload: { id: 'new-lead' }
            });

            expect(workflowService.logEmailDispatch).toHaveBeenCalledWith(
                expect.any(String),
                'a1',
                'lead.created',
                expect.any(String)
            );

            const state = store.getState();
            const notifications = state.notifications;
            expect(notifications.some(n => n.message.includes('Automation Triggered'))).toBe(true);
        });

        it('does not trigger automation if disabled', () => {
            const automation = { id: 'a1', name: 'Disabled', trigger_event: 'ticket.created', enabled: false };
            store.dispatch({ type: 'workflows/email/fetch/fulfilled', payload: [automation] });

            store.dispatch({
                type: 'tickets/create/fulfilled',
                payload: {}
            });

            expect(workflowService.logEmailDispatch).not.toHaveBeenCalled();
        });
    });
});
