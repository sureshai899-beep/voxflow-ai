import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

export interface TelemetryLog {
    id: string;
    organization_id: string;
    severity: string;
    node: string;
    message: string;
    metadata: any;
    created_at: string;
}

class TelemetryLogService {
    async getLogs(orgId: string): Promise<TelemetryLog[]> {
        const { data, error } = await supabase
            .from('telemetry_logs')
            .select('*')
            .eq('organization_id', orgId)
            .order('created_at', { ascending: false })
            .limit(100);

        if (error) throw new DatabaseError('Failed to fetch telemetry logs', ErrorCode.DATABASE_ERROR, error);
        return data as TelemetryLog[];
    }

    async log(orgId: string, node: string, message: string, severity: string, metadata?: any): Promise<void> {
        const { error } = await supabase
            .from('telemetry_logs')
            .insert([{
                organization_id: orgId,
                node,
                message,
                severity,
                metadata
            }]);

        if (error) {
            log.error('Failed to persist telemetry log', { error: error.message });
        }
    }

    async clearLogs(orgId: string): Promise<void> {
        const { error } = await supabase
            .from('telemetry_logs')
            .delete()
            .eq('organization_id', orgId);

        if (error) throw new DatabaseError('Failed to clear logs', ErrorCode.DATABASE_ERROR, error);
    }
}

export const telemetryLogService = new TelemetryLogService();
