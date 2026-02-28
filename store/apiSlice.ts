import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { leadRepo, ticketRepo } from '../services/repositories';
import { apiService } from '../services/api';
import { supabase } from '../utils/supabase';
import { Lead, Ticket, CallLog, Integration, User, RoleDef, Plan } from '../types';
import { RootState } from './store';

// RTK Query API slice — all data fetching and mutation goes through here.
// Uses fakeBaseQuery to integrate with our repository/service layer.
export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: fakeBaseQuery(),
    tagTypes: ['Leads', 'Tickets', 'Calls', 'Usage', 'Integrations', 'Users', 'Roles', 'Plans', 'OrgSettings', 'AgentConfig'],
    endpoints: (builder) => ({

        // ─── Leads ───────────────────────────────────────────────────────────
        getLeads: builder.query<{ data: Lead[], count: number }, { page?: number, pageSize?: number }>({
            queryFn: async (arg, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const orgId = state.auth.activeOrgId;
                    const page = arg?.page ?? 0;
                    const pageSize = arg?.pageSize ?? 20;
                    const result = await leadRepo.getAll(orgId, page, pageSize);
                    return { data: result };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['Leads'],
        }),

        createLead: builder.mutation<Lead, Partial<Lead>>({
            queryFn: async (lead, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await leadRepo.create(state.auth.activeOrgId, lead);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['Leads'],
        }),

        removeLead: builder.mutation<string, string>({
            queryFn: async (id) => {
                try {
                    await leadRepo.delete(id);
                    return { data: id };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['Leads'],
        }),

        // ─── Tickets ─────────────────────────────────────────────────────────
        getTickets: builder.query<{ data: Ticket[], count: number }, void>({
            queryFn: async (_, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const orgId = state.auth.activeOrgId;
                    const result = await ticketRepo.getAll(orgId);
                    return { data: result };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['Tickets'],
        }),

        createTicket: builder.mutation<Ticket, Partial<Ticket>>({
            queryFn: async (ticket, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await ticketRepo.create(state.auth.activeOrgId, ticket);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['Tickets'],
        }),

        // ─── Calls ───────────────────────────────────────────────────────────
        getCalls: builder.query<{ data: CallLog[], count: number }, void>({
            queryFn: async (_, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const orgId = state.auth.activeOrgId;
                    const result = await apiService.getCalls(orgId);
                    return { data: result };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['Calls'],
        }),

        // ─── Integrations ─────────────────────────────────────────────────────
        getIntegrations: builder.query<Integration[], void>({
            queryFn: async (_, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await apiService.getIntegrations(state.auth.activeOrgId);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['Integrations'],
        }),

        updateIntegrationStatus: builder.mutation<{ id: string, status: string }, { id: string, status: string }>({
            queryFn: async ({ id, status }) => {
                try {
                    const data = await apiService.updateIntegrationStatus(id, status);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['Integrations'],
        }),

        // ─── Users / Team ─────────────────────────────────────────────────────
        getUsers: builder.query<User[], void>({
            queryFn: async (_, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await apiService.getUsers(state.auth.activeOrgId);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['Users'],
        }),

        removeUser: builder.mutation<string, string>({
            queryFn: async (id) => {
                try {
                    await apiService.removeUser(id);
                    return { data: id };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['Users'],
        }),

        // ─── Roles & Permissions ──────────────────────────────────────────────
        getRoles: builder.query<RoleDef[], void>({
            queryFn: async (_, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await apiService.getRoles(state.auth.activeOrgId);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['Roles'],
        }),

        persistRole: builder.mutation<RoleDef, RoleDef>({
            queryFn: async (role, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await apiService.persistRole(state.auth.activeOrgId, role);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['Roles'],
        }),

        deleteRole: builder.mutation<string, string>({
            queryFn: async (id) => {
                try {
                    await apiService.deleteRole(id);
                    return { data: id };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['Roles'],
        }),

        // ─── Plans ────────────────────────────────────────────────────────────
        getPlans: builder.query<Plan[], void>({
            queryFn: async () => {
                try {
                    const data = await apiService.getPlans();
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['Plans'],
        }),

        // ─── Org Settings ─────────────────────────────────────────────────────
        getOrgSettings: builder.query<any, string>({
            queryFn: async (orgId) => {
                try {
                    const data = await apiService.getOrgSettings(orgId);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['OrgSettings'],
        }),

        saveOrgSettings: builder.mutation<any, { orgId: string, settings: any }>({
            queryFn: async ({ orgId, settings }) => {
                try {
                    const data = await apiService.saveOrgSettings(orgId, settings);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['OrgSettings'],
        }),

        // ─── Agent Config ─────────────────────────────────────────────────────
        getAgentConfig: builder.query<any, void>({
            queryFn: async (_, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await apiService.getAgentConfig(state.auth.activeOrgId);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            providesTags: ['AgentConfig'],
        }),

        saveAgentConfig: builder.mutation<any, any>({
            queryFn: async (config, queryApi) => {
                try {
                    const state = queryApi.getState() as RootState;
                    const data = await apiService.saveAgentConfig(state.auth.activeOrgId, config);
                    return { data };
                } catch (error: any) {
                    return { error: { message: error.message } };
                }
            },
            invalidatesTags: ['AgentConfig'],
        }),
    })
});

// ─── Realtime Channel Listener ────────────────────────────────────────────────
// Sets up Supabase realtime subscriptions. When a row changes in a watched table,
// the corresponding RTK Query cache tag is invalidated, triggering a refetch
// for all active subscribers of that data automatically.
export function subscribeToRealtimeUpdates(dispatch: any) {
    const channel = supabase.channel('voxflow_neural_updates')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' },
            () => dispatch(apiSlice.util.invalidateTags(['Leads'])))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' },
            () => dispatch(apiSlice.util.invalidateTags(['Tickets'])))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'calls' },
            () => dispatch(apiSlice.util.invalidateTags(['Calls'])))
        .subscribe();

    // Returns the cleanup function for unmounting (e.g., in App.tsx)
    return () => supabase.removeChannel(channel);
}

export const {
    useGetLeadsQuery,
    useGetTicketsQuery,
    useGetCallsQuery,
    useGetIntegrationsQuery,
    useGetUsersQuery,
    useGetRolesQuery,
    useGetPlansQuery,
    useGetOrgSettingsQuery,
    useGetAgentConfigQuery,
    useCreateLeadMutation,
    useRemoveLeadMutation,
    useCreateTicketMutation,
    useUpdateIntegrationStatusMutation,
    useRemoveUserMutation,
    usePersistRoleMutation,
    useDeleteRoleMutation,
    useSaveOrgSettingsMutation,
    useSaveAgentConfigMutation,
} = apiSlice;
