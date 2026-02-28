import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { redisClient } from '../redis';
import { logger } from '../logger';

/**
 * Adaptive Rate Limiter
 * Dynamically adjusts limits based on organization tier and health.
 */
export const adaptiveRateLimiter = (options: { windowMs: number; defaultLimit: number }) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const orgId = req.headers['x-org-id'] as string || 'default';

        try {
            // Fetch limit from Redis (cached from org_settings)
            const cachedLimit = await redisClient.get(`rate_limit_config:${orgId}`);
            const limit = cachedLimit ? parseInt(cachedLimit) : options.defaultLimit;

            const limiter = rateLimit({
                windowMs: options.windowMs,
                max: limit,
                standardHeaders: true,
                legacyHeaders: false,
                keyGenerator: (req) => `${req.ip}_${orgId}`,
                handler: (req, res) => {
                    logger.warn({ orgId, ip: req.ip }, 'Rate limit protocol breached');
                    res.status(429).json({
                        success: false,
                        error: 'Neural congestion detected. Please throttle requests.',
                        retryAfter: res.getHeader('Retry-After')
                    });
                }
            });

            return limiter(req, res, next);
        } catch (err) {
            logger.error({ err }, 'AdaptiveRateLimiter: Configuration retrieval failure');
            next(); // Fail open to ensure availability
        }
    };
};
