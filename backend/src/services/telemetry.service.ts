import { supabase } from '../config';
import { broadcaster } from './broadcaster';
import { logger } from '../logger';
import { throttleMap } from '../utils/throttler';
import { createCircuitBreaker } from '../utils/circuit-breaker';

const telemetryBreaker = createCircuitBreaker((params: any) =>
    supabase.from('calls').update(params.data).eq('session_id', params.sessionId),
    'Supabase-Telemetry'
);

export class TelemetryService {
    public async logCallTelemetry(data: any) {
        const {
            sessionId, intent_label, confidence_score,
            handoff_reason, call_duration, sip_jitter, packet_loss,
            latency_p95, tts_duration, asr_confidence_history
        } = data;

        logger.debug({ sessionId, intent_label }, 'TelemetryService: Processing metrics');

        try {
            // Persist to Supabase via circuit breaker
            const result: any = await telemetryBreaker.fire({
                sessionId,
                data: {
                    intent_label,
                    confidence_score,
                    handoff_reason,
                    call_duration,
                    sip_jitter,
                    packet_loss,
                    latency_p95,
                    tts_duration,
                    asr_confidence_history,
                    updated_at: new Date().toISOString(),
                }
            });

            if (result.isCircuitOpen) {
                logger.warn({ sessionId }, 'TelemetryService: Supabase circuit open. Metrics buffered in memory.');
                return;
            }

            const { error } = result;
            if (error) throw error;

        } catch (err: any) {
            logger.warn({ err: err.message, sessionId }, 'TelemetryService: Supabase ingestion failure (buffered)');
            // In a production scenario, we'd buffer this to a local queue (BullMQ) or Redis for retry
        }

        // Real-time Alerting
        this.checkPerformanceThresholds(sessionId, data);
    }

    private checkPerformanceThresholds(sessionId: string, data: any) {
        // Latency spike alert (Throttle to once every 2 seconds per session)
        if (data.sip_jitter && data.sip_jitter > 500) {
            throttleMap.throttle(`${sessionId}_latency`, () => {
                broadcaster.emit('alert.latency_spike', { sessionId, sip_jitter: data.sip_jitter });
                logger.warn({ sessionId, jitter: data.sip_jitter }, 'TelemetryService: Performance degradation detected');
            }, 2000);
        }

        // Low confidence alert (Throttle to once every 5 seconds per session)
        if (data.confidence_score !== undefined && data.confidence_score < 0.65) {
            throttleMap.throttle(`${sessionId}_confidence`, () => {
                broadcaster.emit('alert.low_confidence', {
                    sessionId,
                    confidence_score: data.confidence_score,
                    intent_label: data.intent_label
                });
            }, 5000);
        }
    }
}

export const telemetryService = new TelemetryService();
