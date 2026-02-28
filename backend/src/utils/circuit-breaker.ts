import CircuitBreaker from 'opossum';
import { logger } from '../logger';
import { alertingService } from '../services/alerting.service';

const defaultOptions = {
    timeout: 5000, // If the function takes longer than 5s, trigger a failure
    errorThresholdPercentage: 50, // When 50% of requests fail, open the circuit
    resetTimeout: 30000 // After 30s, try to close the circuit
};

export function createCircuitBreaker<T extends (...args: any[]) => Promise<any>>(action: T, component: string, options = {}) {
    const breaker = new CircuitBreaker(action, { ...defaultOptions, ...options });

    breaker.on('open', () => {
        logger.error(`[CIRCUIT-BREAKER][OPEN] ${component}: Success rate low. Circuit opened.`);
        alertingService.notify('HIGH', component, 'Circuit Breaker Opened', { state: 'OPEN' });
    });

    breaker.on('halfOpen', () => {
        logger.warn(`[CIRCUIT-BREAKER][HALF-OPEN] ${component}: Testing service availability...`);
    });

    breaker.on('close', () => {
        logger.info(`[CIRCUIT-BREAKER][CLOSED] ${component}: Service restored. Circuit closed.`);
        alertingService.notify('MEDIUM', component, 'Circuit Breaker Closed', { state: 'CLOSED' });
    });

    breaker.fallback((err: any) => {
        logger.warn(`[CIRCUIT-BREAKER][FALLBACK] ${component}: Executing fallback. Original error: ${err?.message}`);
        // Return a generic error or null depending on the context
        return { success: false, error: 'Service temporarily unavailable (Circuit Open)', isCircuitOpen: true };
    });

    return breaker;
}
