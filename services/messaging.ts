import { supabase, isSupabaseConfigured } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

export interface MessageLog {
    id: string;
    organization_id: string;
    from_number: string;
    to_number: string;
    body: string;
    status: string;
    created_at: string;
}

class MessagingService {
    async getSMSHistory(orgId: string): Promise<MessageLog[]> {
        if (!isSupabaseConfigured) return [];
        const { data, error } = await supabase.from('sms_history').select('*').eq('organization_id', orgId).order('created_at', { ascending: false });
        if (error) throw new DatabaseError('Failed to fetch SMS history', ErrorCode.DATABASE_ERROR, error);
        return data as MessageLog[];
    }

    async getWhatsAppHistory(orgId: string): Promise<MessageLog[]> {
        if (!isSupabaseConfigured) return [];
        const { data, error } = await supabase.from('whatsapp_history').select('*').eq('organization_id', orgId).order('created_at', { ascending: false });
        if (error) throw new DatabaseError('Failed to fetch WhatsApp history', ErrorCode.DATABASE_ERROR, error);
        return data as MessageLog[];
    }

    async sendSMS(orgId: string, to: string, body: string): Promise<MessageLog> {
        log.info('Messaging Service: Sending SMS', { to, body });

        // Simulate network latency
        await new Promise(resolve => setTimeout(resolve, 800));

        if (!isSupabaseConfigured) {
            return {
                id: Math.random().toString(36).substr(2, 9),
                organization_id: orgId,
                from_number: '+15017122661',
                to_number: to,
                body,
                status: 'delivered',
                created_at: new Date().toISOString()
            };
        }

        const { data, error } = await supabase.from('sms_history').insert([{
            organization_id: orgId,
            from_number: '+15017122661',
            to_number: to,
            body,
            status: 'delivered'
        }]).select().single();

        if (error) throw new DatabaseError('Failed to log SMS', ErrorCode.DATABASE_ERROR, error);
        return data as MessageLog;
    }

    async sendWhatsApp(orgId: string, to: string, body: string): Promise<MessageLog> {
        log.info('Messaging Service: Sending WhatsApp', { to, body });

        await new Promise(resolve => setTimeout(resolve, 800));

        if (!isSupabaseConfigured) {
            return {
                id: Math.random().toString(36).substr(2, 9),
                organization_id: orgId,
                from_number: 'whatsapp:+14155238886',
                to_number: to,
                body,
                status: 'sent',
                created_at: new Date().toISOString()
            };
        }

        const { data, error } = await supabase.from('whatsapp_history').insert([{
            organization_id: orgId,
            from_number: 'whatsapp:+14155238886',
            to_number: to,
            body,
            status: 'sent' // WhatsApp uses 'sent' -> 'delivered' -> 'read'
        }]).select().single();

        if (error) throw new DatabaseError('Failed to log WhatsApp', ErrorCode.DATABASE_ERROR, error);
        return data as MessageLog;
    }
}

export const messagingService = new MessagingService();
