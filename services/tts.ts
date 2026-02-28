import { log } from '../utils/logger';

export class StreamingTTSService {
    private apiKey: string;
    private voiceId: string;

    constructor() {
        this.apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY || '';
        this.voiceId = '21m00Tcm4TlvDq8ikWAM'; // Default Rachel voice, can be configured
    }

    async streamSpeech(text: string, onAudioChunk: (chunk: ArrayBuffer) => void): Promise<void> {
        if (!this.apiKey) {
            log.error('ElevenLabs TTS: Missing API Key');
            return;
        }

        try {
            log.info('ElevenLabs TTS: Starting stream', { length: text.length });

            const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}/stream`, {
                method: 'POST',
                headers: {
                    'Accept': 'audio/mpeg',
                    'xi-api-key': this.apiKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text,
                    model_id: 'eleven_turbo_v2', // Turbo model for lower latency
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.75
                    }
                })
            });

            if (!response.ok) throw new Error(`ElevenLabs Error: ${response.statusText}`);

            const reader = response.body?.getReader();
            if (!reader) throw new Error('ReadableStream not supported');

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value) onAudioChunk(value.buffer);
            }
        } catch (err) {
            log.error('ElevenLabs TTS Streaming Error:', err);
            throw err;
        }
    }
}

export const ttsService = new StreamingTTSService();
