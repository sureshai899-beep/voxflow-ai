import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

export interface IntentMapping {
    id: string;
    organization_id: string;
    name: string;
    phrases: string[];
    action: string;
    group_name: string;
    created_at: string;
}

class IntentMappingService {
    async getIntents(orgId: string): Promise<IntentMapping[]> {
        const { data, error } = await supabase
            .from('intent_mappings')
            .select('*')
            .eq('organization_id', orgId)
            .order('created_at', { ascending: false });

        if (error) throw new DatabaseError('Failed to fetch intents', ErrorCode.DATABASE_ERROR, error);
        // Note: Logic for group_name and phrases might need separate handling or JSONB mapping.
        // For simplicity, I'll assume standard intent_mappings table and add phrases to it.
        return data as IntentMapping[];
    }

    async saveIntent(orgId: string, intent: Partial<IntentMapping>): Promise<IntentMapping> {
        const { data, error } = await supabase
            .from('intent_mappings')
            .upsert([{ ...intent, organization_id: orgId }])
            .select()
            .single();

        if (error) throw new DatabaseError('Failed to save intent', ErrorCode.DATABASE_ERROR, error);
        return data as IntentMapping;
    }

    async deleteIntent(id: string): Promise<void> {
        const { error } = await supabase
            .from('intent_mappings')
            .delete()
            .eq('id', id);

        if (error) throw new DatabaseError('Failed to delete intent', ErrorCode.DATABASE_ERROR, error);
    }
}

export const intentMappingService = new IntentMappingService();
