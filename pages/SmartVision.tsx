
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, Button, Badge, PageLoader } from '../components/ui.tsx';
import {
  UploadCloud, Mic, Activity, Zap, RefreshCw,
  Brain, CheckCircle2, AlertTriangle, Play, Pause,
  Volume2, MessageSquare, Headphones, Sparkles
} from 'lucide-react';
import CustomCursor from '../components/CustomCursor.tsx';
import { aiService } from '../services/ai.ts';

import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store.ts';
import { addNotification } from '../store/slices.ts';

const AudioWaveform = ({ isPlaying }: { isPlaying: boolean }) => (
  <div className="flex items-center gap-1 h-24">
    {[...Array(32)].map((_, i) => (
      <motion.div
        key={i}
        animate={{
          height: isPlaying ? [10, Math.random() * 80 + 10, 10] : 10
        }}
        transition={{
          duration: 0.5,
          repeat: Infinity,
          delay: i * 0.05
        }}
        className="w-1.5 bg-primary/40 rounded-full"
      />
    ))}
  </div>
);

const NeuralAudioLab = () => {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch<AppDispatch>();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
    }
  };

  const runAnalysis = async () => {
    if (!file) return;

    setAnalyzing(true);
    setAnalysisStep('Decompressing Substrate...');
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64Data = e.target?.result as string;
          const base64Content = base64Data.split(',')[1];
          const mimeType = file.type || 'audio/wav';

          setAnalysisStep('Neural Analysis...');
          setTimeout(async () => {
            setAnalysisStep('Mapping Intent Matrix...');
            try {
              const data = await aiService.analyzeAudio(base64Content, mimeType);
              setResult(data);
              setAnalysisStep(null);
              setAnalyzing(false);
            } catch (err) {
              setAnalysisStep('Inference Failure');
              setAnalyzing(false);
            }
          }, 1500);
        } catch (err) {
          setAnalyzing(false);
          setAnalysisStep(null);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setAnalyzing(false);
      setAnalysisStep(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans vision-grid relative overflow-hidden">
      <CustomCursor />

      <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-10 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <Activity className="text-primary size-8" />
          <div className="h-8 w-px bg-slate-200" />
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Neural Audio Lab • v4.0</p>
        </div>
        <Badge variant="success" className="animate-pulse border-none font-black text-[9px] uppercase tracking-widest px-4">Core Ready</Badge>
      </header>

      <main className="flex-1 overflow-y-auto p-10 custom-scrollbar flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase leading-none">Acoustic <span className="text-primary italic">Deconstruction.</span></h1>
          <p className="text-slate-400 font-medium text-lg uppercase tracking-widest text-[11px]">Semantic Analysis • Vocal Integrity • Intent Mapping</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          <div className="xl:col-span-8">
            <Card className="p-10 bg-slate-900 border-none rounded-[4rem] shadow-3xl relative overflow-hidden flex flex-col items-center justify-center min-h-[500px]">
              <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />

              {!file ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center cursor-pointer group"
                >
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="audio/*" />
                  <div className="size-32 bg-white/5 rounded-[3rem] flex items-center justify-center text-slate-500 mb-8 group-hover:bg-primary/10 group-hover:text-primary transition-all shadow-inner">
                    <UploadCloud size={48} />
                  </div>
                  <h3 className="text-white font-black uppercase text-xs tracking-[0.3em]">Ingest Call Recording</h3>
                  <p className="text-slate-500 text-[10px] mt-4 uppercase font-bold tracking-widest italic">WAV, MP3, FLAC (Max 50MB)</p>
                </div>
              ) : (
                <div className="w-full max-w-2xl text-center space-y-12">
                  <div className="flex items-center justify-center gap-6">
                    <div className="size-20 rounded-[2rem] bg-primary/20 flex items-center justify-center text-primary">
                      <Headphones size={32} />
                    </div>
                    <div className="text-left">
                      <p className="text-white font-black uppercase text-xl truncate max-w-xs">{file.name}</p>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Ready for Inference</p>
                    </div>
                  </div>

                  <div className="bg-black/40 rounded-[3rem] p-12 border border-white/5 relative overflow-hidden">
                    <AudioWaveform isPlaying={isPlaying || analyzing} />
                    {analyzing && <div className="scan-line" />}
                  </div>

                  <div className="flex justify-center gap-4">
                    <Button
                      onClick={() => setIsPlaying(!isPlaying)}
                      variant="secondary"
                      className="h-16 px-10 rounded-2xl bg-white/5 border-white/10 text-white font-black uppercase text-[10px] tracking-widest"
                    >
                      {isPlaying ? <Pause size={20} className="mr-2" /> : <Play size={20} className="mr-2" />}
                      {isPlaying ? 'Pause' : 'Listen'}
                    </Button>
                    <Button
                      onClick={runAnalysis}
                      disabled={analyzing}
                      className="h-16 px-16 rounded-2xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-primary/20"
                    >
                      {analyzing ? (
                        <>
                          <RefreshCw className="animate-spin mr-2" />
                          <span className="animate-pulse">{analysisStep}</span>
                        </>
                      ) : (
                        <>
                          <Zap size={20} className="mr-2" />
                          <span>Analyze Conversations</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>

          <div className="xl:col-span-4">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <Card className="p-8 bg-white border-slate-200 rounded-[2.5rem] shadow-sm">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4">Neural Summary</p>
                    <p className="text-slate-600 font-medium text-sm leading-relaxed italic">"{result.summary}"</p>
                  </Card>

                  <div className="grid grid-cols-2 gap-4">
                    <Card className="p-6 bg-white border-slate-200 rounded-3xl">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Sentiment</p>
                      <Badge variant={result.customer_sentiment === 'Frustrated' ? 'error' : 'success'} className="font-black border-none">
                        {result.customer_sentiment}
                      </Badge>
                    </Card>
                    <Card className="p-6 bg-white border-slate-200 rounded-3xl">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Outcome</p>
                      <Badge variant={result.resolution_achieved ? 'success' : 'warning'} className="font-black border-none">
                        {result.resolution_achieved ? 'Resolved' : 'Incomplete'}
                      </Badge>
                    </Card>
                  </div>

                  <Card className="p-8 bg-slate-900 border-none rounded-[2.5rem] text-white overflow-hidden relative shadow-2xl">
                    <div className="absolute top-0 right-0 p-6 opacity-10"><Brain size={64} /></div>
                    <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-6">Intent Markers</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.key_intent_markers.map((intent: string) => (
                        <button
                          key={intent}
                          onClick={() => dispatch(addNotification({ message: `Zooming into ${intent} node...`, type: 'info' }))}
                          className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tight text-slate-400 hover:bg-primary/20 hover:text-white hover:border-primary/30 transition-all active:scale-95"
                        >
                          {intent}
                        </button>
                      ))}
                    </div>
                  </Card>

                  <Card className="p-8 bg-primary/5 border-primary/20 rounded-[2.5rem]">
                    <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                      <Sparkles size={14} /> Agent Calibration
                    </h4>
                    <p className="text-xs text-slate-600 font-bold leading-relaxed">{result.suggested_agent_adjustment}</p>
                  </Card>
                </motion.div>
              ) : (
                <div className="h-[600px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-[3rem] flex flex-col items-center justify-center p-12 text-center">
                  <div className="size-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-200 mb-6">
                    <MessageSquare size={48} />
                  </div>
                  <h3 className="text-xl font-black text-slate-400 uppercase tracking-tighter">Lab Idle</h3>
                  <p className="text-slate-400 text-sm mt-3 font-medium max-w-[200px]">Ingest audio substrate to begin neural forensics.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NeuralAudioLab;
