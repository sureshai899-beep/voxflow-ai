import { Request, Response, NextFunction } from 'express';
import { logger } from '../logger';

/**
 * Resilience Middleware: Monitors system health to protect against crashes.
 * Checks for event loop lag and memory pressure.
 */
export const resilienceMiddleware = (req: Request, res: Response, next: NextFunction) => {
    // Simple heuristic for memory pressure (if > 90% of heap used)
    const mem = process.memoryUsage();
    const heapUsedPercent = (mem.heapUsed / mem.heapTotal) * 100;

    if (heapUsedPercent > 92) {
        logger.warn({ heapUsedPercent }, 'Resilience: High memory pressure detected. Throttling non-critical requests.');
        if (req.path.startsWith('/api/call/start')) {
            return res.status(503).json({
                success: false,
                error: 'Circuit Breaker Active: System is under heavy load. Please try again in a few seconds.'
            });
        }
    }

    // Monitoring lag (async check)
    const start = Date.now();
    setImmediate(() => {
        const lag = Date.now() - start;
        if (lag > 250) {
            logger.warn({ lag }, 'Resilience: Significant event loop lag detected.');
        }
    });

    next();
};
