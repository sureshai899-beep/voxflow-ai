import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TelemetryController } from '../controllers/telemetry.controller';
import { telemetryService } from '../services/telemetry.service';

vi.mock('../services/telemetry.service');

describe('TelemetryController Unit', () => {
    let controller: TelemetryController;
    let mockReq: any;
    let mockRes: any;

    beforeEach(() => {
        controller = new TelemetryController();
        mockReq = { body: {} };
        mockRes = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    });

    it('logTelemetry should call service', async () => {
        mockReq.body = { sessionId: 's1', sip_jitter: 10 };
        vi.mocked(telemetryService.logCallTelemetry).mockResolvedValue({ success: true });
        await controller.logTelemetry(mockReq, mockRes);
        expect(telemetryService.logCallTelemetry).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalled();
    });
});
