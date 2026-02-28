import { configureStore, createSelector, Middleware } from '@reduxjs/toolkit';
import authReducer, { authSlice } from './slices/auth.slice';
import notificationsReducer, { notificationsSlice } from './slices/notifications.slice';
import usageReducer from './slices/usage.slice';
import { crmReducers } from './slices/crm.slice';
import callsReducer from './slices/calls.slice';
import { teamReducers } from './slices/team.slice';
import orgReducer from './slices/ai.slice';
import suggestionsReducer from './slices/suggestions.slice';
import faqsReducer from './slices/faqs.slice';
import intentsReducer from './slices/intents.slice';
import { developerReducers } from './slices/developer.slice';
import phoneNumbersReducer from './slices/telephony.slice';
import { billingReducers } from './slices/billing.slice';
import workflowsReducer from './slices/workflows.slice';
import messagingReducer from './slices/messaging.slice';
import activityLogsReducer from './slices/audit.slice';
import reportsReducer from './slices/reports.slice';

import { apiSlice } from './apiSlice';
import { EntityState } from '@reduxjs/toolkit';
import { Lead, Ticket } from '../types';
import { recordAction } from '../utils/audit';
import { workflowService } from '../services/workflows';

/**
 * Automation Middleware
 * Triggers email workflows based on Redux actions
 */
const automationMiddleware: Middleware = (store) => (next) => (action: any) => {
  const result = next(action);
  const state = store.getState();

  if (action.type?.endsWith('/fulfilled')) {
    const actionType = action.type.split('/')[0]; // e.g. leads
    const subType = action.type.split('/')[1];   // e.g. create

    // Map Redux actions to Automation Triggers
    const triggerMap: Record<string, string> = {
      'leads/create': 'lead.created',
      'tickets/create': 'ticket.created',
      'plans/checkout': 'billing.success',
      'teams/invite': 'user.invited'
    };

    const actionKey = `${actionType}/${subType}`;
    const mappedTrigger = triggerMap[actionKey];

    if (mappedTrigger) {
      const automations = state.workflows.automations || [];
      const matching = automations.filter((a: any) => a.trigger_event === mappedTrigger && a.enabled);

      if (matching.length > 0) {
        matching.forEach((auto: any) => {
          // Log execution
          workflowService.logEmailDispatch(
            state.auth.activeOrgId,
            auto.id,
            mappedTrigger,
            state.org.settings?.support_email || 'automations@voxflow.ai'
          );

          // Notify User
          store.dispatch(notificationsSlice.actions.addNotification({
            message: `Automation Triggered: ${auto.name}`,
            type: 'info',
            duration: 3000
          }));
        });
      }
    }
  }

  return result;
};

/**
 * Global Audit Middleware
 */
const auditMiddleware: Middleware = (store) => (next) => (action: any) => {
  const result = next(action);
  const state = store.getState();

  if (!state.auth) return result;

  if (action.type?.endsWith('/fulfilled')) {
    const user = state.auth.user;
    if (!user) return result;

    const actionType = action.type.split('/')[0];
    const subType = action.type.split('/')[1];

    const mutationMap: Record<string, string> = {
      'leads/create': 'Lead Provisioned',
      'leads/remove': 'Lead Node Erased',
      'tickets/create': 'Incident Recorded',
      'org/saveSettings': 'Org Config Updated',
      'org/saveAgent': 'Agent Calibrated',
      'users/provision': 'Access Granted',
      'users/remove': 'Identity Revoked',
      'roles/persist': 'Tier Modified',
      'apiKeys/create': 'Key Generated'
    };

    const actionKey = `${actionType}/${subType}`;
    if (mutationMap[actionKey]) {
      recordAction(
        mutationMap[actionKey],
        `System state mutation via protocol: ${actionKey}`,
        user
      );
    }
  }

  return result;
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    notifications: notificationsReducer,
    leads: crmReducers.leads,
    tickets: crmReducers.tickets,
    calls: callsReducer,
    apiKeys: developerReducers.apiKeys,
    webhooks: developerReducers.webhooks,
    users: teamReducers.users,
    team: teamReducers.team,
    roles: teamReducers.roles,
    plans: billingReducers.plans,
    billing: billingReducers.billing,
    org: orgReducer, // Now uses the renamed aiReducer
    usage: usageReducer,
    suggestions: suggestionsReducer,
    faqs: faqsReducer,
    workflows: workflowsReducer,
    intents: intentsReducer,
    messaging: messagingReducer,
    phoneNumbers: phoneNumbersReducer, // Now uses the renamed telephonyReducer
    activityLogs: activityLogsReducer,
    reports: reportsReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    serializableCheck: false,
  }).concat(auditMiddleware).concat(automationMiddleware).concat(apiSlice.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const selectLeads = (state: RootState) => state.leads;
export const selectQualifiedLeads = createSelector(
  [selectLeads],
  (leads: EntityState<Lead, string>) => (Object.values(leads.entities) as (Lead | undefined)[]).filter(l => l?.status === 'Qualified') as Lead[]
);

export const selectActiveTickets = createSelector(
  [(state: RootState) => state.tickets],
  (tickets: EntityState<Ticket, string>) => (Object.values(tickets.entities) as (Ticket | undefined)[]).filter(t => t?.status !== 'Closed') as Ticket[]
);