import { supabase } from '../utils/supabase';

// Re-exports for components to maintain compatibility
export * from './slices/auth.slice';
export * from './slices/notifications.slice';
export * from './slices/usage.slice';
export * from './slices/crm.slice';
export * from './slices/calls.slice';
export * from './slices/team.slice';
export * from './slices/ai.slice';
export * from './slices/suggestions.slice';
export * from './slices/faqs.slice';
export * from './slices/intents.slice';
export * from './slices/developer.slice';
export * from './slices/telephony.slice';
export * from './slices/billing.slice';
export * from './slices/workflows.slice';
export * from './slices/messaging.slice';
export * from './slices/audit.slice';
export * from './slices/reports.slice';

import { fetchLeads } from './slices/crm.slice';
import { fetchTickets } from './slices/crm.slice';

/**
 * Setup Realtime Listeners
 * Invalidate cache tags or refetch data when Supabase broadcast is detected
 */
export const setupRealtimeListeners = (dispatch: any) => {
  const channel = supabase.channel('neural_updates')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => dispatch(fetchLeads()))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => dispatch(fetchTickets()))
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};