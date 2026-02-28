/**
 * Throttler utility to limit the frequency of function executions.
 * Useful for high-density telemetry streams or real-time UI updates.
 */
export class Throttler {
    private lastExecuted: number = 0;
    private timeoutId: NodeJS.Timeout | null = null;

    /**
     * Executes the provided function at most once within the specified interval.
     */
    public throttle(fn: () => void, intervalMs: number) {
        const now = Date.now();
        const remaining = intervalMs - (now - this.lastExecuted);

        if (remaining <= 0) {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
            this.lastExecuted = now;
            fn();
        } else if (!this.timeoutId) {
            this.timeoutId = setTimeout(() => {
                this.lastExecuted = Date.now();
                this.timeoutId = null;
                fn();
            }, remaining);
        }
    }

    /**
     * Cancels any pending execution.
     */
    public cancel() {
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
            this.timeoutId = null;
        }
    }
}

/**
 * Creates a map of throttlers identified by keys.
 * Useful for per-session throttling.
 */
export class ThrottleMap {
    private throttlers = new Map<string, Throttler>();

    public throttle(key: string, fn: () => void, intervalMs: number) {
        if (!this.throttlers.has(key)) {
            this.throttlers.set(key, new Throttler());
        }
        this.throttlers.get(key)!.throttle(fn, intervalMs);
    }

    public cleanup(key: string) {
        this.throttlers.get(key)?.cancel();
        this.throttlers.delete(key);
    }
}

export const throttleMap = new ThrottleMap();
