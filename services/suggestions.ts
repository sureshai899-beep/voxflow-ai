import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

export interface AISuggestion {
    id: string;
    organization_id: string;
    priority: 'High' | 'Medium' | 'Low';
    title: string;
    description: string;
    category: 'Knowledge Base' | 'Script' | 'Settings';
    status: 'New' | 'In Progress' | 'Completed';
    created_at: string;
}

class SuggestionsService {
    async getSuggestions(orgId: string): Promise<AISuggestion[]> {
        const { data, error } = await supabase
            .from('ai_suggestions')
            .select('*')
            .eq('organization_id', orgId)
            .order('created_at', { ascending: false });

        if (error) throw new DatabaseError('Failed to fetch suggestions', ErrorCode.DATABASE_ERROR, error);
        return data as AISuggestion[];
    }

    async updateSuggestionStatus(id: string, status: AISuggestion['status']): Promise<void> {
        const { error } = await supabase
            .from('ai_suggestions')
            .update({ status })
            .eq('id', id);

        if (error) throw new DatabaseError('Failed to update suggestion', ErrorCode.DATABASE_ERROR, error);
        log.info('AISuggestion state transition', { id, status });
    }

    async dismissSuggestion(id: string): Promise<void> {
        const { error } = await supabase
            .from('ai_suggestions')
            .delete()
            .eq('id', id);

        if (error) throw new DatabaseError('Failed to dismiss suggestion', ErrorCode.DATABASE_ERROR, error);
        log.warn('AISuggestion purged from ledger', { id });
    }
}

export const suggestionsService = new SuggestionsService();
