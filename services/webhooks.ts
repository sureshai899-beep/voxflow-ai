import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';
import { Webhook } from '../types';

interface DbWebhook {
    id: string;
    organization_id: string;
    url: string;
    events: string[];
    secret: string;
    status: string;
    created_at: string;
    last_triggered_at?: string;
}

interface WebhookPayload {
    event: string;
    data: any;
    timestamp: string;
    webhook_id: string;
}

class WebhookService {
    // Generate webhook secret
    private generateSecret(): string {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return 'whsec_' + Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    async createWebhook(orgId: string, url: string, events: string[]): Promise<Webhook> {
        const secret = this.generateSecret();

        const { data, error } = await supabase
            .from('webhooks')
            .insert([{
                organization_id: orgId,
                url,
                events,
                secret,
                status: 'active'
            }])
            .select()
            .single();

        if (error) throw new DatabaseError('Failed to create webhook', ErrorCode.DATABASE_ERROR, error);

        log.info('Webhook created', { url, events });
        return {
            id: data.id,
            url: data.url,
            events: data.events,
            status: data.status === 'active' ? 'Active' : 'Failing'
        };
    }

    async listWebhooks(orgId: string): Promise<Webhook[]> {
        const { data, error } = await supabase
            .from('webhooks')
            .select('*')
            .eq('organization_id', orgId)
            .order('created_at', { ascending: false });

        if (error) throw new DatabaseError('Failed to fetch webhooks', ErrorCode.DATABASE_ERROR, error);
        return (data as DbWebhook[]).map(w => ({
            id: w.id,
            url: w.url,
            events: w.events,
            status: w.status === 'active' ? 'Active' : 'Failing'
        }));
    }

    async deleteWebhook(webhookId: string): Promise<void> {
        const { error } = await supabase
            .from('webhooks')
            .delete()
            .eq('id', webhookId);

        if (error) throw new DatabaseError('Failed to delete webhook', ErrorCode.DATABASE_ERROR, error);
        log.warn('Webhook deleted', { webhookId });
    }

    async triggerWebhook(orgId: string, event: string, data: any): Promise<void> {
        // Get all webhooks subscribed to this event
        const { data: webhooks, error } = await supabase
            .from('webhooks')
            .select('*')
            .eq('organization_id', orgId)
            .eq('status', 'active')
            .contains('events', [event]);

        if (error) {
            log.error('Failed to fetch webhooks for event', { event, error });
            return;
        }

        if (!webhooks || webhooks.length === 0) return;

        // Trigger each webhook
        for (const webhook of webhooks) {
            await this.deliverWebhook(webhook as DbWebhook, event, data);
        }
    }

    private async deliverWebhook(webhook: DbWebhook, event: string, data: any): Promise<void> {
        const payload: WebhookPayload = {
            event,
            data,
            timestamp: new Date().toISOString(),
            webhook_id: webhook.id
        };

        try {
            const response = await fetch(webhook.url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Webhook-Secret': webhook.secret,
                    'X-Webhook-Event': event
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`Webhook delivery failed: ${response.status}`);
            }

            // Update last_triggered_at
            await supabase
                .from('webhooks')
                .update({ last_triggered_at: new Date().toISOString(), status: 'active' })
                .eq('id', webhook.id);

            log.info('Webhook delivered', { url: webhook.url, event });
        } catch (err: any) {
            log.error('Webhook delivery error', { url: webhook.url, event, error: err.message });

            // Update status to failing
            await supabase
                .from('webhooks')
                .update({ status: 'failing' })
                .eq('id', webhook.id);
        }
    }
}

export const webhookService = new WebhookService();
export type { WebhookPayload };
