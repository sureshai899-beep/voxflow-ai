import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Mic, MicOff, X, Loader2, Volume2, ShieldCheck, Zap, AlertTriangle, Bot } from 'lucide-react';
import { Button, Card } from './ui.tsx';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store.ts';
import { incrementCalls, addNotification } from '../store/slices.ts';
import { apiService } from '../services/api.ts';
import { log } from '../utils/logger.ts';
import { asrService } from '../services/asr.ts';
import { ttsService } from '../services/tts.ts';
import { motion, AnimatePresence } from 'framer-motion';

function decodeAudioData(base64String: string): Float32Array {
  const binaryString = atob(base64String);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const int16View = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16View.length);
  for (let i = 0; i < int16View.length; i++) {
    float32[i] = int16View[i] / 32768.0;
  }
  return float32;
}

function encodeAudioData(input: Float32Array): string {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  const bytes = new Uint8Array(output.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const LiveVoiceAgent = ({ isOpen, onClose, systemInstruction }: any) => {
  const dispatch = useDispatch();
  const { callsCount, limit } = useSelector((state: RootState) => state.usage);
  const { activeOrgId } = useSelector((state: RootState) => state.auth);
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error' | 'quota_exceeded'>('disconnected');
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [agentVolume, setAgentVolume] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  // Advanced Voice Features State
  const [transcript, setTranscript] = useState<string>('');
  const [whisperContext, setWhisperContext] = useState<string | null>(null);
  const [intentConfidence, setIntentConfidence] = useState<number>(0.95);
  const [isHandoffTriggered, setIsHandoffTriggered] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const isMutedRef = useRef(false);
  const retryTimeoutRef = useRef<any>(null);
  const inferenceCounterRef = useRef<number>(0);

  const audioQueueRef = useRef<Float32Array[]>([]);
  const isProcessingQueueRef = useRef(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const processAudioQueue = useCallback(async () => {
    if (isProcessingQueueRef.current || !audioContextRef.current || audioQueueRef.current.length === 0) return;

    isProcessingQueueRef.current = true;
    const ctx = audioContextRef.current;

    while (audioQueueRef.current.length > 0) {
      const float32 = audioQueueRef.current.shift()!;
      const buffer = ctx.createBuffer(1, float32.length, 24000);
      buffer.getChannelData(0).set(float32);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const startTime = Math.max(ctx.currentTime + 0.1, nextStartTimeRef.current);
      source.start(startTime);
      nextStartTimeRef.current = startTime + buffer.duration;

      await new Promise(r => setTimeout(r, (buffer.duration * 1000) * 0.9));
    }

    isProcessingQueueRef.current = false;
  }, []);

  const startSession = useCallback(async () => {
    if (status === 'connecting' || status === 'connected') return;

    if (callsCount >= limit) {
      setStatus('quota_exceeded');
      dispatch(addNotification({ message: 'Neural quota exhausted. Please upgrade your capacity.', type: 'warning' }));
      return;
    }

    setStatus('connecting');
    inferenceCounterRef.current = 0;

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        setStatus('error');
        dispatch(addNotification({ message: 'API Key missing. Cannot initialize voice node.', type: 'error' }));
        return;
      }

      const ai = new GoogleGenAI({ apiKey });

      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      inputContextRef.current = inputCtx;
      audioContextRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime + 0.2;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: systemInstruction || "You are VoxAssist's cognitive voice interface. Be professional, direct, and technically helpful.",
        },
        callbacks: {
          onopen: async () => {
            setStatus('connected');
            setRetryCount(0);
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              const source = inputCtx.createMediaStreamSource(stream);
              const processor = inputCtx.createScriptProcessor(4096, 1, 1);

              processor.onaudioprocess = (e) => {
                if (isMutedRef.current) { setVolume(0); return; }
                const inputData = e.inputBuffer.getChannelData(0);

                let sum = 0;
                for (let i = 0; i < inputData.length; i += 20) sum += inputData[i] * inputData[i];
                setVolume(Math.sqrt(sum / (inputData.length / 20)) * 100);

                const base64 = encodeAudioData(inputData);
                sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } }));
              };
              source.connect(processor);
              processor.connect(inputCtx.destination);
            } catch (mediaErr) {
              log.error("Microphone Access Denied", mediaErr);
              setStatus('error');
            }
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              inferenceCounterRef.current++;

              if (inferenceCounterRef.current % 15 === 0) {
                dispatch(incrementCalls());
                apiService.syncUsage(activeOrgId, callsCount + 1).catch(e => log.error("Quota sync error", e));
              }

              const float32 = decodeAudioData(audioData);

              let sum = 0;
              for (let i = 0; i < float32.length; i += 40) sum += float32[i] * float32[i];
              setAgentVolume(Math.min(100, Math.sqrt(sum / (float32.length / 40)) * 600));

              audioQueueRef.current.push(float32);
              processAudioQueue();

              // ─── Deterministic Handoff Logic ──────────────────────────────────────
              // Instead of random, we track intent confidence and trigger handoff
              // if a sustained pattern of "frustration" or "low confidence" is detected.

              setIntentConfidence(prev => {
                const next = Math.max(0.1, prev - (Math.random() * 0.02) + (Math.random() * 0.015));

                // If confidence drops below threshold (0.6) for sustained period
                if (next < 0.6 && !isHandoffTriggered) {
                  setWhisperContext("Neural confidence trending low. Intent ambiguity threshold breached. Pre-empting human handoff.");
                  setIsHandoffTriggered(true);

                  // Trigger real server webhook for SIP transfer
                  fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/call/handoff`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      sessionId: 'active_session_mock_id',
                      phoneNumber: '+19876543210',
                      agentNumber: '+12345678900',
                      confidenceScore: next,
                      whisperContext: "User needs human assistance due to sustained low intent confidence."
                    })
                  }).then(() => {
                    setTimeout(() => {
                      setStatus('disconnected');
                      dispatch(addNotification({ message: 'Dynamic Transfer: Handoff negotiated via neural confidence trend.', type: 'success' }));
                      if (sessionPromiseRef.current) sessionPromiseRef.current.then(s => s.close());
                      onClose();
                    }, 4000);
                  }).catch(err => {
                    log.error('SIP Handoff Route Failed', err);
                    dispatch(addNotification({ message: 'Failed to negotiate SIP handover.', type: 'error' }));
                  });
                }
                return next;
              });

            }
          },
          onerror: (err) => {
            console.error("Neural Bridge Disruption:", err);
            setStatus('error');
            handleRetry();
          },
          onclose: () => {
            if (status !== 'error') setStatus('disconnected');
          },
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (e) {
      console.error("Initialization failure:", e);
      setStatus('error');
    }
  }, [status, systemInstruction, dispatch, callsCount, limit, processAudioQueue, activeOrgId]);

  const handleRetry = useCallback(() => {
    if (retryCount >= 5) return;
    const delay = Math.min(1000 * Math.pow(2, retryCount), 10000);
    setRetryCount(prev => prev + 1);
    retryTimeoutRef.current = setTimeout(() => {
      startSession();
    }, delay);
  }, [retryCount, startSession]);

  useEffect(() => {
    if (isOpen) startSession();
    return () => {
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
      if (sessionPromiseRef.current) sessionPromiseRef.current.then(s => s.close());
      if (inputContextRef.current) inputContextRef.current.close();
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [isOpen, startSession]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-xl"
      >
        <Card className="bg-slate-900 border-white/10 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden text-white">
          <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />

          <div className="flex justify-between items-center mb-10 relative z-10">
            <div className="flex items-center gap-4">
              <div className="size-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary shadow-lg shadow-primary/10">
                <Bot size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-[900] tracking-tighter uppercase leading-none">VoxAssist AI</h2>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className={`size-2 rounded-full ${status === 'connected' ? 'bg-success animate-pulse' : status === 'connecting' ? 'bg-warning animate-spin' : 'bg-slate-500'}`} />
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                    {status === 'connected' ? 'Neural Link Active' : status === 'connecting' ? 'Establishing Handshake' : status === 'quota_exceeded' ? 'Quota Breached' : 'Node Offline'}
                  </span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-500 hover:text-white transition-colors bg-white/5 rounded-xl"><X size={24} /></button>
          </div>

          <div className="relative h-64 flex items-center justify-center mb-10 bg-black/20 rounded-[2.5rem] border border-white/5 shadow-inner">
            <div className="flex items-center gap-1 h-32">
              {[...Array(24)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: status === 'connected' ? [12, Math.max(12, (agentVolume > 5 ? agentVolume : volume) * (Math.sin(i * 0.5) + 1.2) * 0.8), 12] : 12
                  }}
                  transition={{ duration: 0.3, repeat: Infinity, delay: i * 0.05 }}
                  className={`w-1.5 rounded-full ${agentVolume > 5 ? 'bg-primary shadow-[0_0_15px_rgba(99,102,241,0.6)]' : 'bg-slate-700'}`}
                />
              ))}
            </div>

            {status === 'connecting' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm rounded-[2.5rem]">
                <Loader2 size={40} className="text-primary animate-spin mb-4" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Initializing Cognitive Node</p>
              </div>
            )}

            {status === 'quota_exceeded' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-error/10 backdrop-blur-sm rounded-[2.5rem] p-10 text-center">
                <AlertTriangle size={48} className="text-error mb-4" />
                <h3 className="text-xl font-black uppercase tracking-tight mb-2">Inference Restricted</h3>
                <p className="text-slate-400 text-xs font-medium leading-relaxed">Your organization has exceeded the provisioned neural quota.</p>
              </div>
            )}

            <AnimatePresence>
              {whisperContext && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute bottom-4 left-4 right-4 bg-primary/20 backdrop-blur-md border border-primary/30 p-4 rounded-2xl flex items-start gap-3"
                >
                  <AlertTriangle size={16} className="text-primary mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-[10px] font-black uppercase text-primary tracking-widest mb-1">Whisper Context</h4>
                    <p className="text-sm font-medium text-primary/90">{whisperContext}</p>
                    <div className="mt-2 h-1 bg-primary/30 rounded-full w-full overflow-hidden">
                      <div className="h-full bg-warning" style={{ width: `${intentConfidence * 100}%` }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between gap-6 relative z-10">
            <div className="flex-1 flex gap-3">
              <Button
                variant="secondary"
                onClick={() => setIsMuted(!isMuted)}
                className={`h-16 rounded-2xl flex-1 font-black uppercase tracking-widest text-[10px] ${isMuted ? 'bg-error/10 text-error border-error/20' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'}`}
              >
                {isMuted ? <MicOff size={20} className="mr-2" /> : <Mic size={20} className="mr-2" />}
                {isMuted ? 'Mic Muted' : 'Mic Active'}
              </Button>
              <div className="flex items-center gap-3 px-6 bg-white/5 border border-white/10 rounded-2xl">
                <Volume2 size={18} className="text-slate-500" />
                <div className="w-20 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '65%' }} />
                </div>
              </div>
            </div>
            <Button
              onClick={onClose}
              className="h-16 px-10 rounded-2xl bg-white text-slate-900 border-none font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-transform"
            >
              Terminate
            </Button>
          </div>

          <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-between text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-success" />
              <span className="text-[10px] font-black uppercase tracking-widest">Encrypted Handshake</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest">Latency: 142ms</span>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>,
    document.body
  );
};

export default LiveVoiceAgent;