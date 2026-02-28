import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Badge } from '../components/ui';
import { Bot, CheckCircle2, ArrowRight, ArrowLeft, Building2, Users, MessageSquare, Loader2 } from 'lucide-react';
import { GoogleGenAI, Modality } from "@google/genai";
import { useDispatch } from 'react-redux';
import { addNotification } from '../store/slices';

const Onboarding = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [step, setStep] = useState(1);
  const [isTestingVoice, setIsTestingVoice] = useState(false);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
      companyName: '',
      industry: 'E-commerce',
      agentTone: 'Friendly'
  });

  const handlePlaySample = async () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return;

    setIsTestingVoice(true);
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Say: "Handshake confirmed. VoxAssist is ready."`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
      });

      const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioData) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const binary = atob(audioData);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const int16 = new Int16Array(bytes.buffer);
        const float32 = new Float32Array(int16.length);
        for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768.0;

        const buffer = audioCtx.createBuffer(1, float32.length, 24000);
        buffer.getChannelData(0).set(float32);
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.start();
        source.onended = () => setIsTestingVoice(false);
      }
    } catch (err) {
      setIsTestingVoice(false);
    }
  };

  const handleNext = () => step < totalSteps ? setStep(step + 1) : navigate('/app/dashboard');
  const handleBack = () => step > 1 && setStep(step - 1);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 font-sans">
      <div className="mb-12 flex items-center gap-3">
        <div className="size-10 rounded-xl bg-primary flex items-center justify-center">
           <Bot className="text-white size-6" />
        </div>
        <span className="font-[900] text-2xl text-white tracking-tighter uppercase">VoxAssist AI</span>
      </div>

      <div className="w-full max-w-4xl mb-12">
        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
           <div className="h-full bg-primary transition-all duration-700 ease-out" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
        </div>
      </div>

      <div className="w-full max-w-4xl">
         {step === 1 && (
            <div className="animate-in fade-in duration-300">
               <h1 className="text-4xl font-[900] text-white mb-2 tracking-tighter">Your business profile.</h1>
               <div className="space-y-6 bg-slate-900 border border-slate-800 rounded-[2rem] p-10 mt-8">
                  <input 
                    type="text" placeholder="Company Entity" 
                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-white outline-none font-bold"
                    value={formData.companyName}
                    onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  />
               </div>
            </div>
         )}
         {step === 2 && (
            <div className="animate-in fade-in duration-300 flex flex-col items-center">
               <h1 className="text-4xl font-[900] text-white mb-8 tracking-tighter text-center">Acoustic Calibration.</h1>
               <Button className="h-16 px-12 rounded-2xl bg-white text-slate-900 font-black uppercase text-xs" onClick={handlePlaySample} disabled={isTestingVoice}>
                  {isTestingVoice ? <Loader2 className="animate-spin" /> : 'Play Neural Sample'}
               </Button>
            </div>
         )}
         {step === 3 && <div className="text-center py-20 text-white text-2xl font-black">Syncing Cloud Nodes...</div>}
         {step === 4 && <div className="text-center py-20 text-white text-2xl font-black">Handshake Complete.</div>}

         <div className="flex justify-between items-center mt-20 pt-10 border-t border-slate-900">
            <Button variant="secondary" className="px-10 h-14 bg-slate-900 border-slate-800 text-slate-500 font-bold rounded-2xl" onClick={handleBack}>Protocol Back</Button>
            <Button className="px-12 h-16 bg-primary text-white font-black uppercase text-xs tracking-widest rounded-2xl" onClick={handleNext}>
               {step === totalSteps ? 'Access Console' : 'Proceed'} <ArrowRight className="ml-2" size={20} />
            </Button>
         </div>
      </div>
    </div>
  );
};

export default Onboarding;