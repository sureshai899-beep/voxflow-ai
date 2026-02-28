import { supabase, isSupabaseConfigured } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';

export interface UsageDay {
    date: string;
    count: number;
    latency: number;
}

class UsageService {
    async getHistory(orgId: string, days: number = 7): Promise<UsageDay[]> {
        if (!isSupabaseConfigured) {
            return this.generateMockHistory(days);
        }

        const { data, error } = await supabase.from('usage_history')
            .select('*')
            .eq('organization_id', orgId)
            .order('date', { ascending: true })
            .limit(days);

        if (error || !data || data.length === 0) {
            return this.seedHistory(orgId, days);
        }

        return data as UsageDay[];
    }

    async incrementUsage(orgId: string): Promise<void> {
        if (!isSupabaseConfigured) return;

        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase.rpc('increment_usage', {
            org_id: orgId,
            usage_date: today
        });

        if (error) {
            console.error('Failed to increment usage', error);
        }
    }

    private generateMockHistory(days: number): UsageDay[] {
        const history: UsageDay[] = [];
        const today = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(today.getDate() - i);

            const dateStr = date.toISOString().split('T')[0];
            const hash = dateStr.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a }, 0);
            const count = Math.abs(hash % 300) + 50;
            const latency = Math.abs(hash % 40) + 120;

            history.push({
                date: dateStr,
                count,
                latency
            });
        }
        return history;
    }

    private async seedHistory(orgId: string, days: number): Promise<UsageDay[]> {
        const history = this.generateMockHistory(days);

        if (isSupabaseConfigured) {
            const { error } = await supabase.from('usage_history').insert(
                history.map(h => ({ ...h, organization_id: orgId }))
            );
            if (error) console.error('Failed to seed history', error);
        }
        return history;
    }
}

export const usageService = new UsageService();
