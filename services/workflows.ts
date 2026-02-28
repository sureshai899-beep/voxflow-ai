import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

export interface EscalationRule {
    id: string;
    organization_id: string;
    name: string;
    condition: string;
    target_role: string;
    is_active: boolean;
    created_at: string;
}

export interface EmailAutomation {
    id: string;
    organization_id: string;
    name: string;
    trigger_event: string;
    subject: string;
    body: string;
    enabled: boolean;
    created_at: string;
}

export interface AutomationLog {
    id: string;
    automation_id: string;
    trigger_event: string;
    recipient: string;
    status: 'Sent' | 'Failed';
    timestamp: string;
}

class WorkflowService {
    // Escalation Rules
    async getEscalationRules(orgId: string): Promise<EscalationRule[]> {
        const { data, error } = await supabase.from('escalation_rules').select('*').eq('organization_id', orgId);
        if (error) throw new DatabaseError('Failed to fetch escalation rules', ErrorCode.DATABASE_ERROR, error);
        return data as EscalationRule[];
    }

    async toggleEscalationRule(id: string, is_active: boolean): Promise<void> {
        const { error } = await supabase.from('escalation_rules').update({ is_active }).eq('id', id);
        if (error) throw new DatabaseError('Failed to toggle escalation rule', ErrorCode.DATABASE_ERROR, error);
    }

    // Email Automations
    async getEmailAutomations(orgId: string): Promise<EmailAutomation[]> {
        const { data, error } = await supabase.from('email_automations').select('*').eq('organization_id', orgId);
        if (error) throw new DatabaseError('Failed to fetch email automations', ErrorCode.DATABASE_ERROR, error);
        return data as EmailAutomation[];
    }

    async toggleEmailAutomation(id: string, enabled: boolean): Promise<void> {
        const { error } = await supabase.from('email_automations').update({ enabled }).eq('id', id);
        if (error) throw new DatabaseError('Failed to toggle automation', ErrorCode.DATABASE_ERROR, error);
    }

    async logEmailDispatch(orgId: string, automationId: string, trigger: string, recipient: string): Promise<void> {
        const { error } = await supabase.from('automation_logs').insert([{
            organization_id: orgId,
            automation_id: automationId,
            trigger_event: trigger,
            recipient,
            status: 'Sent'
        }]);
        if (error) {
            // Non-blocking log error
            console.error('Failed to log automation dispatch', error);
        }
    }

    async getAutomationLogs(orgId: string): Promise<AutomationLog[]> {
        const { data, error } = await supabase.from('automation_logs').select('*').eq('organization_id', orgId).order('created_at', { ascending: false });
        if (error) return [];
        return data as AutomationLog[];
    }
}

export const workflowService = new WorkflowService();
