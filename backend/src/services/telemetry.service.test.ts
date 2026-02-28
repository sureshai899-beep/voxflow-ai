import { describe, it, expect, vi, beforeEach } from 'vitest';
import { telemetryService } from '../services/telemetry.service';
import { supabase } from '../config';
import { broadcaster } from '../services/broadcaster';

vi.mock('../config', () => ({
    supabase: {
        from: vi.fn(() => ({
            update: vi.fn(() => ({
                eq: vi.fn().mockResolvedValue({ error: null }),
            })),
        })),
    },
}));

vi.mock('../services/broadcaster', () => ({
    broadcaster: {
        emit: vi.fn(),
    },
}));

describe('TelemetryService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should log telemetry to Supabase', async () => {
        const data = { sessionId: 's1', confidence_score: 0.8 };
        await telemetryService.logCallTelemetry(data);
        expect(supabase.from).toHaveBeenCalledWith('calls');
    });

    it('should trigger alert for low confidence', async () => {
        const data = { sessionId: 's1', confidence_score: 0.2 };
        await telemetryService.logCallTelemetry(data);
        // Throttle might affect immediate call if many tests run, but should work here
        expect(broadcaster.emit).toHaveBeenCalledWith('alert.low_confidence', expect.anything());
    });

    it('should trigger alert for high latency/jitter', async () => {
        const data = { sessionId: 's1', sip_jitter: 600 };
        await telemetryService.logCallTelemetry(data);
        expect(broadcaster.emit).toHaveBeenCalledWith('alert.latency_spike', expect.anything());
    });
});
