import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authMiddleware } from './auth.middleware';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config';

vi.mock('../redis', () => ({
    redisClient: {
        get: vi.fn().mockResolvedValue(null),
        set: vi.fn().mockResolvedValue('OK'),
        del: vi.fn().mockResolvedValue(1),
    },
}));

describe('Auth Middleware', () => {
    let mockReq: any;
    let mockRes: any;
    let next: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockReq = { headers: {}, path: '/api/test' };
        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        };
        next = vi.fn();
    });

    it('should call next if token is valid', () => {
        const token = jwt.sign({ sub: '123' }, JWT_SECRET);
        mockReq.headers.authorization = `Bearer ${token}`;
        authMiddleware(mockReq, mockRes, next);
        expect(next).toHaveBeenCalled();
        expect(mockReq.user).toBeDefined();
    });

    it('should return 401 if token is missing', () => {
        authMiddleware(mockReq, mockRes, next);
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 if token is invalid', () => {
        mockReq.headers.authorization = 'Bearer invalid';
        authMiddleware(mockReq, mockRes, next);
        expect(mockRes.status).toHaveBeenCalledWith(401);
    });
});

import { adaptiveRateLimiter } from './rate-limit';

describe('Adaptive Rate Limiter', () => {
    let mockReq: any;
    let mockRes: any;
    let next: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockReq = { headers: {}, ip: '127.0.0.1' };
        mockRes = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis(), getHeader: vi.fn() };
        next = vi.fn();
    });

    it('should allow requests within limit', async () => {
        const limiter = adaptiveRateLimiter({ windowMs: 1000, defaultLimit: 10 });
        await limiter(mockReq, mockRes, next);
        expect(next).toHaveBeenCalled();
    });
});
