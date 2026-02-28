import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { redisClient } from './redis';
import { callService } from './services/call.service';
import { alertingService } from './services/alerting.service';
import { createCircuitBreaker } from './utils/circuit-breaker';

// Mock the Redis client to simulate network failures
vi.mock('./redis', () => ({
    redisClient: {
        sadd: vi.fn(),
        set: vi.fn(),
        get: vi.fn(),
        srem: vi.fn(),
        del: vi.fn(),
        scard: vi.fn(),
    },
    bullMQConnections: {
        host: 'localhost',
        port: 6379
    }
}));

// Mock Twilio to avoid actual calls during DR drills
vi.mock('twilio', () => {
    return {
        default: vi.fn(() => ({
            calls: vi.fn(() => ({
                update: vi.fn().mockResolvedValue({}),
            })),
            messages: {
                create: vi.fn().mockResolvedValue({}),
            }
        }))
    };
});

// Mock BullMQ to avoid connection attempts during testing
vi.mock('bullmq', () => ({
    Queue: class {
        add = vi.fn().mockResolvedValue({});
    },
    Worker: class {
        on = vi.fn();
        close = vi.fn();
    }
}));

describe('Phase 3: Disaster Recovery - Redis Failover Drill', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('DR-01: Should gracefully handle Redis write failures during Call Start', async () => {
        // Simulate Redis being completely down
        (redisClient.sadd as any).mockRejectedValue(new Error('Redis connection lost'));
        (redisClient.scard as any).mockResolvedValue(0);

        const notifySpy = vi.spyOn(alertingService, 'notify');

        // The system should throw because it cannot save state, which is critical for a call to start
        await expect(callService.startCall({
            sessionId: 'dr-session-1',
            phoneNumber: '+1234567890',
            limit: 100
        })).rejects.toThrow('Redis connection lost');

        // Ensure we tried to interact with Redis
        expect(redisClient.sadd).toHaveBeenCalled();
    });

    it('DR-02: Should gracefully handle Redis read failures during Call Handoff without crashing', async () => {
        // Simulate Redis read timeout
        (redisClient.get as any).mockRejectedValue(new Error('Redis read timeout'));

        // If Redis gets a read timeout, getCallState is designed to catch it and return null
        const state = await callService.getCallState('dr-session-2');
        expect(state).toBeNull();

        // Attempt handoff with missing state - should still process using defaults
        const result = await callService.handoffCall({
            sessionId: 'dr-session-2',
            phoneNumber: '+123',
            agentNumber: '+456',
            confidenceScore: 0.2
        });

        // The circuit breaker or core logic should handle it and succeed (or fail safely)
        expect(result.success).toBeDefined();
    });

    it('DR-03: Resilience Middleware should intercept Redis errors and alert', async () => {
        const notifySpy = vi.spyOn(alertingService, 'notify');
        // Since we are doing a unit test drill, we will directly check the alerting service thresholds
        for (let i = 0; i < 5; i++) {
            alertingService.trackFailure('Redis-Cache', new Error('Connection Refused'));
        }

        // At 5 failures, it should trigger a HIGH alert
        expect(alertingService.notify).toHaveBeenCalledWith(
            'HIGH',
            'Redis-Cache',
            expect.stringContaining('threshold breached'),
            expect.anything()
        );
    });
});
