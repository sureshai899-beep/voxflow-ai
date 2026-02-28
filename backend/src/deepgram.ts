import axios from 'axios';
import { logger } from './logger';

const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY || '';
const DEEPGRAM_BASE_URL = 'https://api.deepgram.com/v1';

/**
 * Generate a short-lived Deepgram temporary API key that allows the frontend
 * to open a WebSocket directly for streaming ASR without exposing the master key.
 * Token TTL is set to 30 seconds — enough for WebSocket handshake.
 */
export async function getDeepgramStreamToken(comment = 'voxflow-asr-session'): Promise<string> {
    if (!DEEPGRAM_API_KEY) {
        logger.warn('DEEPGRAM_API_KEY not set, returning placeholder token');
        return 'demo_token';
    }

    try {
        const response = await axios.post(
            `${DEEPGRAM_BASE_URL}/keys`,
            {
                comment,
                scopes: ['usage:write'],
                time_to_live_in_seconds: 30
            },
            {
                headers: {
                    Authorization: `Token ${DEEPGRAM_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const key = response.data?.key;
        if (!key) throw new Error('Deepgram returned empty key');
        logger.info({ comment }, 'Deepgram stream token generated');
        return key;
    } catch (err: any) {
        logger.error({ err: err.message }, 'Failed to generate Deepgram token');
        throw err;
    }
}

/**
 * Returns the Deepgram WebSocket URL that the frontend should connect to.
 * Supports Nova-2 model with smart_format for best accuracy.
 */
export function getDeepgramWsUrl(token: string): string {
    const params = new URLSearchParams({
        model: 'nova-2',
        language: 'en-US',
        smart_format: 'true',
        interim_results: 'true',
        endpointing: '300', // Faster turnaround
        utterance_end_ms: '1000',
        vad_turnoff: '500' // Ensure quick silence detection
    });

    return `wss://api.deepgram.com/v1/listen?${params.toString()}`;
}
