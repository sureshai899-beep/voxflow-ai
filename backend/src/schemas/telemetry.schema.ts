import { z } from 'zod';

export const telemetrySchema = z.object({
    sessionId: z.string().min(1),
    orgId: z.string().optional(),
    intent_label: z.string().optional(),
    confidence_score: z.number().min(0).max(1).optional(),
    handoff_reason: z.string().optional(),
    call_duration: z.number().optional(),
    sip_jitter: z.number().optional(),
    packet_loss: z.number().optional(),
    latency_p95: z.number().optional(),
    tts_duration: z.number().optional(),
    asr_confidence_history: z.any().optional(),
});
