import { describe, it, expect, vi, beforeEach } from 'vitest';
import { callService } from '../services/call.service';
import { redisClient } from '../redis';

vi.mock('../redis', () => ({
    redisClient: {
        scard: vi.fn(),
        sadd: vi.fn(),
        srem: vi.fn(),
        set: vi.fn(),
        get: vi.fn(),
        del: vi.fn(),
        on: vi.fn(),
    },
    bullMQConnections: { connection: { on: vi.fn() } },
}));

vi.mock('../queue', () => ({
    callQueue: { add: vi.fn() },
}));

vi.mock('../services/broadcaster', () => ({
    broadcaster: { init: vi.fn(), emit: vi.fn() },
}));

vi.mock('twilio', () => {
    return {
        default: vi.fn(() => ({
            calls: vi.fn().mockReturnThis(),
            messages: { create: vi.fn().mockResolvedValue({ sid: 'SM123' }) },
            update: vi.fn().mockResolvedValue({}),
        }))
    };
});

describe('CallService Stable', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should handle start success', async () => {
        vi.mocked(redisClient.scard).mockResolvedValue(0);
        await callService.startCall({ sessionId: 's1', phoneNumber: '+1', limit: 5 });
        expect(redisClient.sadd).toHaveBeenCalled();
    });

    it('should handle start fail', async () => {
        vi.mocked(redisClient.scard).mockRejectedValue(new Error('fail'));
        // We expect it to throw or be caught by service logger
        await expect(callService.startCall({ sessionId: 's1', phoneNumber: '+1', limit: 1 })).rejects.toThrow();
    });

    it('should handle end success', async () => {
        await callService.endCall({ sessionId: 's1', phoneNumber: '+1' });
        expect(redisClient.srem).toHaveBeenCalled();
    });

    it('should handle context push', async () => {
        vi.mocked(redisClient.get).mockResolvedValue(JSON.stringify({}));
        await callService.handoffCall({ sessionId: 's1', phoneNumber: '+1', agentNumber: '+2' });
    });
});
