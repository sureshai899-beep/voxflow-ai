import React, { useState, useEffect } from 'react';
import { Card, Button, Toggle, PageLoader, Badge } from '../components/ui';
import { Play, Volume2, UploadCloud, Mic, Plus, ChevronDown, CheckCircle2, Save, Sparkles, Brain, Loader2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchAgentConfig, saveAgentConfig, addNotification } from '../store/slices';
import { GoogleGenAI, Modality } from "@google/genai";

const AgentSettings = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { agent } = useSelector((state: RootState) => state.org);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Personality');
  const [isPlayingSample, setIsPlayingSample] = useState(false);

  const [formData, setFormData] = useState({
    tone: 'Friendly',
    voiceName: 'Aria',
    pitch: 1.0,
    speed: 1.1
  });

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const config = await dispatch(fetchAgentConfig()).unwrap();
        if (config) {
          setFormData({
            tone: config.tone || 'Friendly',
            voiceName: config.voiceName || 'Aria',
            pitch: config.pitch || 1.0,
            speed: config.speed || 1.1
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handlePlaySample = async () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      dispatch(addNotification({ message: 'Neural vocalizer restricted: API Key missing.', type: 'error' }));
      return;
    }

    setIsPlayingSample(true);
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Say cheerfully: "Hello, I am your VoxAssist AI agent. My neural parameters are synchronized."`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const binaryString = atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const int16 = new Int16Array(bytes.buffer);
        const float32 = new Float32Array(int16.length);
        for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768.0;

        const buffer = audioCtx.createBuffer(1, float32.length, 24000);
        buffer.getChannelData(0).set(float32);
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.start();
        source.onended = () => setIsPlayingSample(false);
      }
    } catch (err) {
      console.error("TTS Failure:", err);
      dispatch(addNotification({ message: 'Neural vocalizer unavailable.', type: 'error' }));
      setIsPlayingSample(false);
    }
  };

  const handleSave = async () => {
    try {
      await dispatch(saveAgentConfig(formData)).unwrap();
      dispatch(addNotification({ message: 'Configuration synchronized.', type: 'success' }));
    } catch (err) {
      dispatch(addNotification({ message: 'Update failure.', type: 'error' }));
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-[900] text-slate-900 tracking-tight">Agent Configuration</h1>
          <p className="text-textMuted text-sm font-medium">Define the cognitive identity and acoustic profile.</p>
        </div>
        <Button className="gap-2 px-6 shadow-lg shadow-primary/20" onClick={handleSave}>
          <Save size={18} /> Commit Configuration
        </Button>
      </div>

      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        {['Personality', 'Acoustics'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {activeTab === 'Personality' ? (
            <div className="space-y-4">
              {[{ id: 'Friendly', icon: Sparkles }, { id: 'Formal', icon: Brain }, { id: 'Internal Ops (Inventory/Vendor)', icon: Plus }].map((tone) => (
                <Card
                  key={tone.id}
                  onClick={() => setFormData({ ...formData, tone: tone.id })}
                  className={`p-6 border-2 cursor-pointer transition-all flex items-center gap-6 ${formData.tone === tone.id ? 'border-primary bg-primary/[0.02]' : 'border-slate-100 bg-white'}`}
                >
                  <div className={`size-12 rounded-2xl flex items-center justify-center shrink-0 ${formData.tone === tone.id ? 'bg-primary text-white' : 'bg-slate-50 text-slate-400'}`}>
                    <tone.icon size={20} />
                  </div>
                  <div>
                    <h4 className="text-lg font-[900] text-slate-900 mb-1">{tone.id}</h4>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 bg-white border-slate-100 shadow-sm rounded-[2rem]">
              <Button variant="secondary" className="h-16 rounded-2xl bg-slate-50" onClick={handlePlaySample} disabled={isPlayingSample}>
                {isPlayingSample ? <Loader2 className="animate-spin" /> : <Play size={20} />}
                {isPlayingSample ? 'Generating Vocals...' : 'Test Vocal Output'}
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentSettings;