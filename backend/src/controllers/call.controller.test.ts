import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CallController } from '../controllers/call.controller';
import { callService } from '../services/call.service';

vi.mock('../services/call.service');
vi.mock('../deepgram', () => ({
    getDeepgramStreamToken: vi.fn().mockResolvedValue('token'),
    getDeepgramWsUrl: vi.fn().mockReturnValue('ws://url'),
}));

describe('CallController Unit', () => {
    let controller: CallController;
    let mockReq: any;
    let mockRes: any;

    beforeEach(() => {
        controller = new CallController();
        mockReq = { body: {}, params: {} };
        mockRes = {
            json: vi.fn().mockReturnThis(),
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        };
    });

    it('getAsrToken should return token', async () => {
        await controller.getAsrToken(mockReq, mockRes);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it('startCall should call service', async () => {
        mockReq.body = { sessionId: 's1', phoneNumber: '+1234567890', limit: 10 };
        vi.mocked(callService.startCall).mockResolvedValue({ success: true, message: 'ok', state: {} });
        await controller.startCall(mockReq, mockRes);
        expect(callService.startCall).toHaveBeenCalled();
    });

    it('handoffCall should return success', async () => {
        mockReq.body = { sessionId: 's1', phoneNumber: '+1234567890', agentNumber: '+9876543210' };
        vi.mocked(callService.handoffCall).mockResolvedValue({ success: true, message: 'fail' });
        await controller.handoffCall(mockReq, mockRes);
        expect(mockRes.json).toHaveBeenCalled();
    });
});
