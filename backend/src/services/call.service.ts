import { redisClient } from '../redis';
import { callQueue } from '../queue';
import { broadcaster } from './broadcaster';
import { logger } from '../logger';
import twilio from 'twilio';
import { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER, HANDOFF_CONFIDENCE_THRESHOLD } from '../config';

import { createCircuitBreaker } from '../utils/circuit-breaker';

const twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
const twilioBreaker = createCircuitBreaker((params: any) => twilioClient.calls(params.sid).update(params.data), 'Twilio-SIP');

export class CallService {
    public async startCall(data: { sessionId: string; phoneNumber: string; orgId?: string; limit: number }) {
        const { sessionId, phoneNumber, orgId, limit } = data;

        try {
            // Check if session already exists for resumption
            const existingState: any = await this.getCallState(sessionId);
            if (existingState) {
                logger.info({ sessionId }, 'CallService: Resuming existing session');
                return { success: true, message: 'Session resumed', state: existingState };
            }

            const activeCalls = await redisClient.scard('active_call_sessions');

            if (activeCalls >= limit) {
                await callQueue.add('overflow_callback', { sessionId, phoneNumber, orgId });
                return { success: false, status: 429, message: 'Concurrency limit reached. Call queued for callback.' };
            }

            await redisClient.sadd('active_call_sessions', sessionId);
            await this.saveCallState(sessionId, {
                sessionId,
                phoneNumber,
                orgId,
                startedAt: new Date().toISOString(),
                confidenceHistory: [],
                conversationHistory: [],
            });

            broadcaster.emit('call.started', { sessionId, phoneNumber, activeCalls: activeCalls + 1 });
            logger.info({ sessionId, phoneNumber }, 'CallService: Session initialized');
            return { success: true, message: 'Call started successfully' };
        } catch (err: any) {
            logger.error({ err: err.message }, 'CallService: Failed to start session');
            throw err;
        }
    }

    public async updateConversationHistory(sessionId: string, role: 'agent' | 'user', content: string) {
        try {
            const state: any = await this.getCallState(sessionId);
            if (!state) return;

            const conversationHistory = state.conversationHistory || [];
            conversationHistory.push({ role, content, ts: new Date().toISOString() });

            await this.saveCallState(sessionId, { ...state, conversationHistory });
            logger.debug({ sessionId, role }, 'CallService: Conversation state updated');
        } catch (err) {
            logger.warn({ sessionId }, 'CallService: Failed to update conversation history');
        }
    }

    public async triggerCallback(phoneNumber: string, orgId: string) {
        // This will be called by the BullMQ worker
        logger.info({ phoneNumber, orgId }, 'CallService: Triggering automated callback');
        // Logic to hit Exotel/Twilio goes here
    }

    public async endCall(data: { sessionId: string; phoneNumber: string; summary?: string; callDuration?: number }) {
        const { sessionId, phoneNumber, summary, callDuration } = data;

        try {
            await redisClient.srem('active_call_sessions', sessionId);
            await redisClient.del(`call_state:${sessionId}`);

            broadcaster.emit('call.ended', { sessionId, phoneNumber });

            if (summary) {
                await this.sendWhatsAppSummary(phoneNumber, summary, callDuration);
            }

            logger.info({ sessionId }, 'CallService: Session terminated');
            return { success: true, message: 'Call ended successfully' };
        } catch (err: any) {
            logger.error({ err: err.message }, 'CallService: Failed to end session');
            throw err;
        }
    }

    public async handoffCall(data: { sessionId: string; phoneNumber: string; agentNumber: string; whisperContext?: string; confidenceScore?: number }) {
        const { sessionId, phoneNumber, agentNumber, whisperContext, confidenceScore } = data;

        // Retrieve current state to analyze trend
        const state: any = await this.getCallState(sessionId);
        const history = state?.confidenceHistory || [];

        if (confidenceScore !== undefined) {
            history.push(confidenceScore);
            if (history.length > 5) history.shift(); // Keep last 5
        }

        const shouldHandoff = this.checkConfidenceTrend(history);

        if (!shouldHandoff && confidenceScore !== undefined && confidenceScore >= 0.6) {
            await this.saveCallState(sessionId, { ...state, confidenceHistory: history });
            return { success: false, status: 400, message: `Confidence trend stable. Handoff not warranted.` };
        }

        logger.info({ sessionId, agentNumber, confidenceScore }, 'CallService: Executing warm transfer');

        try {
            // SIP Transfer via Twilio
            try {
                await twilioBreaker.fire({
                    sid: sessionId,
                    data: { twiml: `<Response><Dial>${agentNumber}</Dial></Response>` }
                });
            } catch (err: any) {
                logger.warn({ err: err.message }, 'CallService: Twilio SIP transfer failed or skipped');
            }

            // WhatsApp Context Push
            await this.pushContextToAgent(phoneNumber, agentNumber, whisperContext, confidenceScore);

            await this.saveCallState(sessionId, { handoffInitiated: true, handoffReason: whisperContext, confidenceScore });
            await redisClient.srem('active_call_sessions', sessionId);

            broadcaster.emit('call.handoff', { sessionId, phoneNumber, agentNumber, confidenceScore });

            return { success: true, message: 'SIP warm transfer initiated successfully' };
        } catch (err: any) {
            logger.error({ err: err.message }, 'CallService: Handoff protocol failure');
            throw err;
        }
    }

    private async saveCallState(sessionId: string, data: object) {
        try {
            await redisClient.set(
                `call_state:${sessionId}`,
                JSON.stringify({ ...data, updatedAt: new Date().toISOString() }),
                'EX', 3600
            );
        } catch (err) {
            logger.warn({ sessionId }, 'CallService: Failed to cache state in Redis (resilience active)');
        }
    }

    public async getCallState(sessionId: string): Promise<object | null> {
        try {
            const raw = await redisClient.get(`call_state:${sessionId}`);
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    private async sendWhatsAppSummary(phoneNumber: string, summary: string, callDuration?: number) {
        try {
            await twilioClient.messages.create({
                from: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
                to: `whatsapp:${phoneNumber}`,
                body: `✅ *Voxflow AI Call Summary*\n\n${summary}\n\n_Duration: ${callDuration ? `${Math.round(callDuration / 60)}min` : 'N/A'}_`
            });
            logger.info({ phoneNumber }, 'CallService: WhatsApp summary dispatched');
        } catch (err: any) {
            logger.error({ err: err.message, phoneNumber }, 'CallService: WhatsApp summary failure');
        }
    }

    private async pushContextToAgent(phoneNumber: string, agentNumber: string, context?: string, confidence?: number) {
        try {
            await twilioClient.messages.create({
                from: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
                to: `whatsapp:${agentNumber}`,
                body: `🚨 *VOXFLOW WARM TRANSFER*\n📞 Caller: ${phoneNumber}\n🤖 AI Context: ${context || 'User needs human assistance.'}\n📊 Confidence: ${confidence ?? 'N/A'}`
            });
            logger.info({ agentNumber }, 'CallService: Agent whisper pushed');
        } catch (err: any) {
            logger.error({ err: err.message }, 'CallService: Agent context push failure');
        }
    }
    private checkConfidenceTrend(history: number[]): boolean {
        if (history.length < 3) return false; // Need at least 3 samples to decide
        const avg = history.reduce((a, b) => a + b, 0) / history.length;
        // Trigger if average confidence in window is below 0.4
        return avg < 0.4;
    }
}

export const callService = new CallService();
