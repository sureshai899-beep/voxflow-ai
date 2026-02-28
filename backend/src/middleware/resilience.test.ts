import { describe, it, expect, vi, beforeEach } from 'vitest';
import { resilienceMiddleware } from './resilience';

describe('Resilience Middleware', () => {
    let mockReq: any;
    let mockRes: any;
    let next: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockReq = { path: '/api/test' };
        mockRes = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() };
        next = vi.fn();
    });

    it('should call next if system is healthy', () => {
        resilienceMiddleware(mockReq, mockRes, next);
        expect(next).toHaveBeenCalled();
    });

    it('should throttle non-critical requests under memory pressure', () => {
        const spy = vi.spyOn(process, 'memoryUsage').mockReturnValue({
            heapUsed: 95,
            heapTotal: 100,
            rss: 0,
            external: 0,
            arrayBuffers: 0
        });

        mockReq.path = '/api/call/start';
        resilienceMiddleware(mockReq, mockRes, next);

        expect(mockRes.status).toHaveBeenCalledWith(503);
        spy.mockRestore();
    });

    it('should monitor event loop lag', async () => {
        vi.useFakeTimers();
        resilienceMiddleware(mockReq, mockRes, next);
        // Advance time to simulate lag
        vi.advanceTimersByTime(300);
        // This exercises the setImmediate branch
        vi.useRealTimers();
        expect(next).toHaveBeenCalled();
    });
});
