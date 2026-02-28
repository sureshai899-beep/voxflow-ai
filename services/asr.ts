/**
 * Streaming ASR Service — Voxflow Frontend
 *
 * Uses Deepgram WebSocket for sub-1 second first response:
 * 1. Fetch a short-lived token from backend (keeps API key server-side)
 * 2. Open WebSocket directly to Deepgram with nova-2 model
 * 3. Stream microphone MediaStream chunks every 250ms for low latency
 * 4. Fire onTranscript callbacks with interim + final results
 */

import { log } from '../utils/logger';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export interface TranscriptEvent {
    type: 'interim' | 'final';
    text: string;
    confidence: number;
    durationMs?: number;
}

export interface ASRSession {
    stop: () => void;
    isActive: () => boolean;
}

/** Fetch a short-lived Deepgram connection URL from the Voxflow backend. */
async function fetchASRToken(): Promise<string> {
    const res = await fetch(`${BACKEND_URL}/api/call/asr-token`);
    if (!res.ok) throw new Error(`ASR token fetch failed: ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error('Backend failed to issue ASR token');
    return data.wsUrl;
}

/**
 * Start a streaming ASR session.
 * Connects the browser microphone to Deepgram's nova-2 model via WebSocket.
 */
export async function startStreamingASR(
    onTranscript: (event: TranscriptEvent) => void,
    onError?: (err: Error) => void,
    onClose?: () => void
): Promise<ASRSession> {
    let mediaStream: MediaStream;
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    } catch {
        const err = new Error('Microphone access denied');
        onError?.(err);
        throw err;
    }

    const wsUrl = await fetchASRToken();
    const socket = new WebSocket(wsUrl);
    let isOpen = false;
    let mediaRecorder: MediaRecorder | null = null;

    socket.onopen = () => {
        isOpen = true;
        log.info('Deepgram ASR: Connected (nova-2 streaming)');

        mediaRecorder = new MediaRecorder(mediaStream, { mimeType: 'audio/webm;codecs=opus' });
        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
                socket.send(event.data);
            }
        };
        mediaRecorder.start(250); // 250ms chunks for low latency
    };

    socket.onmessage = (message) => {
        try {
            const data = JSON.parse(message.data);
            const alt = data?.channel?.alternatives?.[0];
            if (!alt?.transcript?.trim()) return;

            onTranscript({
                type: data.is_final ? 'final' : 'interim',
                text: alt.transcript.trim(),
                confidence: alt.confidence ?? 1,
                durationMs: data.duration ? Math.round(data.duration * 1000) : undefined,
            });
        } catch { /* Skip malformed messages */ }
    };

    socket.onerror = () => onError?.(new Error('Deepgram WebSocket error'));

    socket.onclose = () => {
        isOpen = false;
        mediaStream.getTracks().forEach(t => t.stop());
        onClose?.();
        log.info('Deepgram ASR: Session closed');
    };

    return {
        stop: () => {
            mediaRecorder?.stop();
            if (socket.readyState === WebSocket.OPEN) socket.close();
            mediaStream.getTracks().forEach(t => t.stop());
        },
        isActive: () => isOpen && socket.readyState === WebSocket.OPEN,
    };
}

/**
 * Connect to the Voxflow backend WebSocket for real-time dashboard events.
 * Events: call.started | call.ended | call.handoff | alert.latency_spike | alert.low_confidence
 */
export function connectDashboardWS(
    onEvent: (event: string, data: any) => void,
    onClose?: () => void
): () => void {
    const wsUrl = BACKEND_URL.replace(/^http/, 'ws') + '/ws';
    const socket = new WebSocket(wsUrl);

    socket.onmessage = (msg) => {
        try {
            const { event, data } = JSON.parse(msg.data);
            onEvent(event, data);
        } catch { }
    };

    socket.onclose = () => onClose?.();
    return () => socket.close();
}

// Keep backward compat — legacy class-based wrapper
export class StreamingASRService {
    private session: ASRSession | null = null;

    async connect(onTranscript: (text: string) => void, onError: (err: any) => void) {
        this.session = await startStreamingASR(
            (evt) => { if (evt.type === 'final') onTranscript(evt.text); },
            onError
        );
    }

    sendAudio(_: ArrayBuffer | Blob) { /* noop — MediaRecorder handles this internally */ }

    disconnect() {
        this.session?.stop();
        this.session = null;
    }
}

export const asrService = new StreamingASRService();
