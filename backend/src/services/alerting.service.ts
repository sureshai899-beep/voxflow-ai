import { logger } from '../logger';

export class AlertingService {
    private static instance: AlertingService;
    private alertThresholds: Map<string, number> = new Map();
    private failureCounts: Map<string, number> = new Map();

    private constructor() { }

    public static getInstance(): AlertingService {
        if (!AlertingService.instance) {
            AlertingService.instance = new AlertingService();
        }
        return AlertingService.instance;
    }

    /**
     * Sends a notification to external monitoring systems (Simulated).
     */
    public async notify(level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', component: string, message: string, context?: any) {
        const payload = {
            ts: new Date().toISOString(),
            level,
            component,
            message,
            context
        };

        // In production, this would hit Sentry, PagerDuty, or Slack Webhooks
        logger.warn({ alert: payload }, `[ALERT][${level}] ${component}: ${message}`);

        // Example: If it's CRITICAL, we might want to trigger a specific urgent flow
        if (level === 'CRITICAL') {
            this.handleCriticalAlert(payload);
        }
    }

    /**
     * Tracks failures and triggers alerts if thresholds are breached.
     */
    public trackFailure(component: string, error: any, threshold = 5) {
        const count = (this.failureCounts.get(component) || 0) + 1;
        this.failureCounts.set(component, count);

        if (count >= threshold) {
            this.notify('HIGH', component, `Error threshold breached (${count} failures)`, { lastError: error.message });
            this.failureCounts.set(component, 0); // Reset after alerting
        }
    }

    private handleCriticalAlert(payload: any) {
        // Future: Integration with incident management platforms
        logger.info(`Critical incident recorded for ${payload.component}.`);
    }
}

export const alertingService = AlertingService.getInstance();
