import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

interface PhoneNumber {
    id: string;
    organization_id: string;
    number: string;
    provider: string;
    provider_sid?: string;
    assigned_agent_id?: string;
    label?: string;
    status: 'active' | 'inactive' | 'pending';
    created_at: string;
}

class TwilioService {
    // Simulate fetching available numbers from Twilio
    async searchAvailableNumbers(areaCode?: string): Promise<string[]> {
        log.info('Searching for available Twilio numbers', { areaCode });
        await new Promise(resolve => setTimeout(resolve, 800));

        // In production, use twilio.availablePhoneNumbers('US').local.list({ areaCode })
        return Array.from({ length: 5 }, () => `+1 (${areaCode || '800'}) ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`);
    }

    async provisionNumber(orgId: string, number: string, label?: string): Promise<PhoneNumber> {
        log.info('Provisioning Twilio number', { number, orgId });

        // 1. In production, call Twilio API to purchase number
        // const bought = await twilio.incomingPhoneNumbers.create({ phoneNumber: number });
        const providerSid = 'PN' + Math.random().toString(36).substr(2, 32);

        // 2. Save to database
        const { data, error } = await supabase
            .from('phone_numbers')
            .insert([{
                organization_id: orgId,
                number,
                provider: 'twilio',
                provider_sid: providerSid,
                label: label || 'Main Line',
                status: 'active'
            }])
            .select()
            .single();

        if (error) throw new DatabaseError('Failed to save provisioned number', ErrorCode.DATABASE_ERROR, error);

        log.info('Number provisioned and synchronized', { id: data.id, number });
        return data as PhoneNumber;
    }

    async listProvisionedNumbers(orgId: string): Promise<PhoneNumber[]> {
        const { data, error } = await supabase
            .from('phone_numbers')
            .select('*')
            .eq('organization_id', orgId)
            .order('created_at', { ascending: false });

        if (error) throw new DatabaseError('Failed to list provisioned numbers', ErrorCode.DATABASE_ERROR, error);
        return data as PhoneNumber[];
    }

    async releaseNumber(numberId: string): Promise<void> {
        // 1. In production, call Twilio API to release number
        // await twilio.incomingPhoneNumbers(providerSid).remove();

        // 2. Remove from database
        const { error } = await supabase
            .from('phone_numbers')
            .delete()
            .eq('id', numberId);

        if (error) throw new DatabaseError('Failed to release number', ErrorCode.DATABASE_ERROR, error);
        log.warn('Number released from perimeter', { numberId });
    }

    async assignNumberToAgent(numberId: string, agentId: string): Promise<void> {
        const { error } = await supabase
            .from('phone_numbers')
            .update({ assigned_agent_id: agentId })
            .eq('id', numberId);

        if (error) throw new DatabaseError('Failed to assign number to agent', ErrorCode.DATABASE_ERROR, error);
        log.info('Number route updated', { numberId, agentId });
    }
}

export const twilioService = new TwilioService();
export type { PhoneNumber };
