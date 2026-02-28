import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    authSlice,
    notificationsSlice,
    usageSlice,
    rolesSlice,
    orgSlice,
    leadsSlice,
    ticketsSlice,
    leadsAdapter,
    phoneNumbersSlice,
    suggestionsSlice,
    faqsSlice,
    workflowsSlice,
    intentsSlice,
    webhooksSlice,
    usersSlice,
    plansSlice,
    billingSlice,
    activityLogsSlice,
    messagingSlice,
    reportsSlice
} from '../slices';
import { RoleType } from '../../types';

describe('Redux Slices', () => {

    describe('authSlice', () => {
        const initialState = { user: null, token: null, isAuthenticated: false, isLoading: true, error: null, activeOrgId: 'org-1' };

        it('setAuth handles setting user and token', () => {
            const user = { id: '1', email: 't@t.com', name: 'T', role: RoleType.Admin, status: 'Active', permissions: [] } as any;
            const state = authSlice.reducer(initialState, authSlice.actions.setAuth({ user, token: 'secret' }));
            expect(state.isAuthenticated).toBe(true);
            expect(state.user).toEqual(user);
            expect(state.token).toBe('secret');
            expect(state.isLoading).toBe(false);
        });

        it('setAuth handles clearing auth on null', () => {
            const state = authSlice.reducer({ ...initialState, isAuthenticated: true }, authSlice.actions.setAuth(null));
            expect(state.isAuthenticated).toBe(false);
            expect(state.user).toBeNull();
        });

        it('loginStart sets loading state', () => {
            const state = authSlice.reducer(initialState, authSlice.actions.loginStart());
            expect(state.isLoading).toBe(true);
            expect(state.error).toBeNull();
        });

        it('switchOrganization updates activeOrgId', () => {
            const state = authSlice.reducer(initialState, authSlice.actions.switchOrganization('org-2'));
            expect(state.activeOrgId).toBe('org-2');
        });
    });

    describe('notificationsSlice', () => {
        it('addNotification handles string payload', () => {
            const state = notificationsSlice.reducer([], notificationsSlice.actions.addNotification('Test alert'));
            expect(state).toHaveLength(1);
            expect(state[0].message).toBe('Test alert');
            expect(state[0].type).toBe('info');
        });

        it('addNotification handles object with error', () => {
            const state = notificationsSlice.reducer([], notificationsSlice.actions.addNotification({ error: 'Failed', type: 'error' }));
            expect(state[0].message).toBe('Failed');
            expect(state[0].type).toBe('error');
        });

        it('removeNotification removes by id', () => {
            const initial = [{ id: '1', message: 'M', type: 'info' as any }];
            const state = notificationsSlice.reducer(initial, notificationsSlice.actions.removeNotification('1'));
            expect(state).toHaveLength(0);
        });
    });

    describe('usageSlice', () => {
        const initial = { callsCount: 10, limit: 100, lastUpdate: '', history: [] };
        it('incrementCalls increments count', () => {
            const state = usageSlice.reducer(initial, usageSlice.actions.incrementCalls());
            expect(state.callsCount).toBe(11);
        });

        it('setQuota updates limit', () => {
            const state = usageSlice.reducer(initial, usageSlice.actions.setQuota(500));
            expect(state.limit).toBe(500);
        });
    });

    describe('rolesSlice', () => {
        it('toggleMatrixPerm toggles permission for role', () => {
            const initial = { roles: [], matrix: { 'perm1': { 'Admin': true } } };
            const state = rolesSlice.reducer(initial as any, rolesSlice.actions.toggleMatrixPerm({
                permId: 'perm1',
                roleId: 'Admin',
                current: true
            }));
            expect(state.matrix['perm1']['Admin']).toBe(false);
        });
    });

    describe('leadsSlice', () => {
        it('setLeadsPage updates page index', () => {
            const initial = leadsAdapter.getInitialState({ loading: false, total: 0, page: 0 });
            const state = leadsSlice.reducer(initial, leadsSlice.actions.setLeadsPage(2));
            expect(state.page).toBe(2);
        });
    });

    describe('orgSlice', () => {
        it('updateKnowledgeStatus updates individual source status', () => {
            const initial = { settings: {}, agent: {}, integrations: [], knowledge: [{ id: 'k1', status: 'Pending' }] };
            const state = orgSlice.reducer(initial as any, orgSlice.actions.updateKnowledgeStatus({ id: 'k1', status: 'Ready' }));
            expect(state.knowledge[0].status).toBe('Ready');
        });
    });

    describe('Async Thunks', () => {
        describe('CRM & Messaging Thunks', () => {
            it('fetchLeads.fulfilled updates state', () => {
                const mockPayload = { data: [{ id: '1', name: 'L1' }], count: 1 };
                const state = leadsSlice.reducer(
                    leadsAdapter.getInitialState({ loading: true, total: 0, page: 0 }),
                    { type: 'leads/fetch/fulfilled', payload: mockPayload }
                );
                expect(state.loading).toBe(false);
                expect(state.total).toBe(1);
                expect(state.entities['1']).toBeDefined();
            });

            it('removeLead.fulfilled removes entity', () => {
                const initial = leadsAdapter.getInitialState({ loading: false, total: 1, page: 1 });
                leadsAdapter.addOne(initial, { id: '1', name: 'L1' } as any);
                const state = leadsSlice.reducer(initial, { type: 'leads/remove/fulfilled', payload: '1' });
                expect(state.total).toBe(0);
                expect(state.ids).not.toContain('1');
            });

            it('fetchTickets.fulfilled updates store', () => {
                const mockPayload = { data: [{ id: 't1', subject: 'T1' }], count: 1 };
                const state = ticketsSlice.reducer(undefined, { type: 'tickets/fetch/fulfilled', payload: mockPayload });
                expect(state.total).toBe(1);
            });

            it('fetchSMSHistory.fulfilled updates messaging slice', () => {
                const mockSms = [{ id: 'm1', body: 'txt' }];
                const state = messagingSlice.reducer(undefined, { type: 'messaging/fetchSMS/fulfilled', payload: mockSms });
                expect(state.sms).toHaveLength(1);
            });
        });

        describe('Knowledge & FAQ Thunks', () => {
            it('fetchFaqs.fulfilled sets state', () => {
                const mockFaqs = [{ id: 'f1', question: 'Q?' }];
                const state = faqsSlice.reducer(undefined, { type: 'faq/fetch/fulfilled', payload: mockFaqs });
                expect(state).toHaveLength(1);
            });

            it('addKnowledgeSource.fulfilled pushes to knowledge list', () => {
                const mockSource = { id: 'k2', status: 'Ready' };
                const state = orgSlice.reducer(undefined, { type: 'org/addKnowledge/fulfilled', payload: mockSource });
                expect(state.knowledge).toContainEqual(mockSource);
            });
        });

        describe('AI & Automation Thunks', () => {
            it('fetchSuggestions.fulfilled sets list', () => {
                const mockSuggestions = [{ id: 's1', content: 'Try X' }];
                const state = suggestionsSlice.reducer(undefined, { type: 'suggestions/fetch/fulfilled', payload: mockSuggestions });
                expect(state).toHaveLength(1);
            });

            it('fetchIntents.fulfilled sets list', () => {
                const mockIntents = [{ id: 'i1', intent: 'test' }];
                const state = intentsSlice.reducer(undefined, { type: 'intents/fetch/fulfilled', payload: mockIntents });
                expect(state).toHaveLength(1);
            });

            it('fetchEscalationRules.fulfilled updates workflows', () => {
                const mockRules = [{ id: 'r1', name: 'Rule' }];
                const state = workflowsSlice.reducer(undefined, { type: 'workflows/esc/fetch/fulfilled', payload: mockRules });
                expect(state.escalations).toHaveLength(1);
            });
        });

        describe('Connectivity & Hardware Thunks', () => {
            it('fetchPhoneNumbers.pending sets loading', () => {
                const state = phoneNumbersSlice.reducer(undefined, { type: 'phoneNumbers/fetch/pending' });
                expect(state.loading).toBe(true);
            });

            it('fetchWebhooks.fulfilled sets sequence', () => {
                const mockHooks = [{ id: 'w1', url: 'http://' }];
                const state = webhooksSlice.reducer(undefined, { type: 'webhooks/fetch/fulfilled', payload: mockHooks });
                expect(state).toHaveLength(1);
            });
        });

        describe('Admin & Billing Thunks', () => {
            it('fetchUsers.fulfilled updates users list', () => {
                const mockUsers = [{ id: 'u1', name: 'Admin' }];
                const state = usersSlice.reducer(undefined, { type: 'users/fetch/fulfilled', payload: mockUsers });
                expect(state).toHaveLength(1);
            });

            it('fetchPlans.fulfilled updates options', () => {
                const mockPlans = [{ id: 1, name: 'Pro' }];
                const state = plansSlice.reducer(undefined, { type: 'plans/fetch/fulfilled', payload: mockPlans });
                expect(state).toHaveLength(1);
            });

            it('fetchBillingHistory.fulfilled updates billing slice', () => {
                const mockInvoices = [{ id: 'inv1' }];
                const state = billingSlice.reducer(undefined, { type: 'billing/fetchHistory/fulfilled', payload: mockInvoices });
                expect(state).toHaveLength(1);
            });

            it('fetchActivityLogs.fulfilled updates logs', () => {
                const mockLogs = [{ id: 'l1' }];
                const state = activityLogsSlice.reducer(undefined, { type: 'audit/fetch/fulfilled', payload: mockLogs });
                expect(state).toHaveLength(1);
            });

            it('fetchReports.fulfilled updates reports list', () => {
                const mockReports = [{ id: 'rep1' }];
                const state = reportsSlice.reducer(undefined, { type: 'reports/fetch/fulfilled', payload: mockReports });
                expect(state).toHaveLength(1);
            });
        });

        describe('Auth & Settings Thunks', () => {
            it('fetchSession.fulfilled sets auth', () => {
                const mockSession = { user: { id: 'u1', name: 'User' }, token: 't1' };
                const state = authSlice.reducer(undefined, { type: 'auth/fetchSession/fulfilled', payload: mockSession });
                expect(state.isAuthenticated).toBe(true);
            });

            it('fetchOrgSettings.fulfilled updates org slice', () => {
                const mockSettings = { company_name: 'Vox' };
                const state = orgSlice.reducer(undefined, { type: 'org/fetchSettings/fulfilled', payload: mockSettings });
                expect(state.settings.company_name).toBe('Vox');
            });
        });
    });
});
