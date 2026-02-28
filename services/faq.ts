import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

export interface FAQItem {
    id: string;
    organization_id: string;
    question: string;
    answer: string;
    category: string;
    created_at: string;
}

class FAQService {
    async getFaqs(orgId: string): Promise<FAQItem[]> {
        const { data, error } = await supabase
            .from('faq_items')
            .select('*')
            .eq('organization_id', orgId)
            .order('created_at', { ascending: false });

        if (error) throw new DatabaseError('Failed to fetch FAQs', ErrorCode.DATABASE_ERROR, error);
        return data as FAQItem[];
    }

    async addFaq(orgId: string, item: Partial<FAQItem>): Promise<FAQItem> {
        const { data, error } = await supabase
            .from('faq_items')
            .insert([{ ...item, organization_id: orgId }])
            .select()
            .single();

        if (error) throw new DatabaseError('Failed to add FAQ', ErrorCode.DATABASE_ERROR, error);
        log.info('FAQ item provisioned', { id: data.id });
        return data as FAQItem;
    }

    async updateFaq(id: string, updates: Partial<FAQItem>): Promise<FAQItem> {
        const { data, error } = await supabase
            .from('faq_items')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw new DatabaseError('Failed to update FAQ', ErrorCode.DATABASE_ERROR, error);
        log.info('FAQ item updated', { id });
        return data as FAQItem;
    }

    async deleteFaq(id: string): Promise<void> {
        const { error } = await supabase
            .from('faq_items')
            .delete()
            .eq('id', id);

        if (error) throw new DatabaseError('Failed to delete FAQ', ErrorCode.DATABASE_ERROR, error);
        log.warn('FAQ item erased', { id });
    }
}

export const faqService = new FAQService();
