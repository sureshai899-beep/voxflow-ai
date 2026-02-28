
import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Badge, Modal } from '../components/ui.tsx';
import {
   User, PhoneOff, Mic, MicOff, MessageSquare, AlertCircle,
   Send, Zap, ShieldAlert, ChevronRight, Activity, Terminal, ExternalLink,
   X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { telemetryService } from '../utils/telemetry.ts';

const initialActiveCalls = [
   { id: '1', customer: 'Olivia Rhye', agent: 'AI Agent 007', status: 'Active', duration: '02:34', sentiment: 'Positive', callId: '#C5A3B-84321', phoneNumber: '+1 (555) 123-4567' },
   { id: '2', customer: 'John Doe', agent: 'Human - Sarah', status: 'Escalated', duration: '05:12', sentiment: 'Negative', callId: '#C5A3B-99124', phoneNumber: '+1 (555) 987-6543' },
];

const LiveCalls = () => {
   const [calls, setCalls] = useState(initialActiveCalls);
   const [selectedCallId, setSelectedCallId] = useState<string | null>('1');
   const [whisperText, setWhisperText] = useState('');
   const [interceptionMode, setInterceptionMode] = useState<'Monitor' | 'Whisper' | 'Takeover'>('Monitor');
   const [isTerminateModalOpen, setIsTerminateModalOpen] = useState(false);
   const [terminateReason, setTerminateReason] = useState('');

   const selectedCall = calls.find(c => c.id === selectedCallId);

   useEffect(() => {
      if (selectedCall) {
         telemetryService.emit('Inference Engine', `Substrate Synchronized: ${selectedCall.callId}`, 'Info');
      }
   }, [selectedCallId]);

   const handleModeChange = (mode: 'Monitor' | 'Whisper' | 'Takeover') => {
      setInterceptionMode(mode);
      telemetryService.emit('Inference Engine', `Interception Vector: ${mode} enabled for ${selectedCall?.callId}`, mode === 'Takeover' ? 'Warning' : 'Info');
   };

   const handleWhisper = () => {
      if (!whisperText.trim()) return;
      telemetryService.emit('Inference Engine', `Neural Whisper Injected: ${whisperText}`, 'Warning');
      setWhisperText('');
      setInterceptionMode('Monitor');
   };

   const handleTakeover = () => {
      handleModeChange('Takeover');
      telemetryService.emit('Neural Core', `Protocol Hijack: Supervisor took control of Session ${selectedCall?.callId}`, 'Critical');
   };

   const handleTerminate = () => {
      if (selectedCallId) {
         setCalls(prev => prev.filter(c => c.id !== selectedCallId));
         setSelectedCallId(null);
         setIsTerminateModalOpen(false);
         telemetryService.emit('Neural Core', `Session ${selectedCall?.callId} terminated by Supervisor. Reason: ${terminateReason || 'Manual Overide'}`, 'Critical');
      }
   };

   // Helper for current mock time
   const getTime = (offset = 0) => {
      const d = new Date(Date.now() - offset);
      return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
   };

   return (
      <div className="flex flex-col lg:flex-row h-[calc(100vh-8rem)] gap-8 animate-in fade-in duration-500 pb-20">
         {/* Live Feed Sidebar */}
         <div className="w-full lg:w-80 flex flex-col shrink-0">
            <div className="flex items-center justify-between mb-6">
               <h2 className="text-xl font-[900] text-slate-900 tracking-tighter uppercase">Active Links</h2>
               <Badge variant="primary" className="animate-pulse">{calls.length} Live</Badge>
            </div>

            <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar text-slate-900">
               {calls.map((call) => (
                  <Card
                     key={call.id}
                     onClick={() => setSelectedCallId(call.id)}
                     className={`p-5 cursor-pointer transition-all border-2 rounded-2xl flex items-center gap-4 ${selectedCallId === call.id ? 'border-primary bg-primary/[0.02] shadow-lg shadow-primary/10' : 'border-slate-100 hover:border-slate-200'}`}
                  >
                     <div className={`size-12 rounded-xl flex items-center justify-center ${call.sentiment === 'Positive' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                        <User size={24} />
                     </div>
                     <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                           <p className="font-black text-slate-900 text-sm truncate uppercase tracking-tighter">{call.customer}</p>
                           <span className="text-[9px] font-mono text-slate-400">{call.duration}</span>
                        </div>
                        <p className="text-[10px] text-textMuted font-bold uppercase tracking-tight">{call.agent}</p>
                        <div className="flex items-center gap-1.5 mt-2">
                           <span className={`size-1.5 rounded-full ${call.status === 'Escalated' ? 'bg-error animate-pulse' : 'bg-success'}`} />
                           <span className="text-[9px] font-black uppercase text-slate-500">{call.status}</span>
                        </div>
                     </div>
                  </Card>
               ))}
            </div>
         </div>

         {/* Interception Console */}
         <div className="flex-1 flex flex-col min-w-0">
            {selectedCall ? (
               <div className="flex-1 flex flex-col space-y-6">
                  <Card className="p-8 bg-white border-slate-200 rounded-[2.5rem] shadow-sm">
                     <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div className="flex items-center gap-6">
                           <div className="size-20 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300">
                              <User size={48} />
                           </div>
                           <div>
                              <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-1">Session Target</p>
                              <h2 className="text-3xl font-[900] text-slate-900 tracking-tighter uppercase">{selectedCall.customer}</h2>
                              <p className="text-sm font-bold text-slate-400 mt-1">{selectedCall.phoneNumber} • {selectedCall.callId}</p>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           <Button variant="secondary" className="h-12 px-6 rounded-xl border-slate-200 text-slate-600 font-bold bg-white">
                              <ExternalLink size={16} className="mr-2" /> CRM Profile
                           </Button>
                           <Button variant="danger" className="h-12 px-6 rounded-xl font-black uppercase text-[10px] tracking-widest bg-error hover:bg-error/90 text-white shadow-xl shadow-error/20">
                              <PhoneOff size={16} /> Terminate Link
                           </Button>
                        </div>
                     </div>

                     <div className="flex gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner w-fit">
                        {(['Monitor', 'Whisper', 'Takeover'] as const).map(mode => (
                           <button
                              key={mode}
                              onClick={() => setInterceptionMode(mode)}
                              className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${interceptionMode === mode ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                           >
                              {mode} Mode
                           </button>
                        ))}
                     </div>
                  </Card>

                  <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-0">
                     <Card className="xl:col-span-8 flex flex-col p-0 overflow-hidden bg-slate-950 border-none rounded-[3rem] shadow-2xl relative">
                        <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
                        <div className="p-6 border-b border-white/5 flex items-center justify-between relative z-10">
                           <div className="flex items-center gap-3">
                              <Activity size={18} className="text-primary animate-pulse" />
                              <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Live Interaction Buffer</span>
                           </div>
                           <Badge variant="primary" className="border-none font-black text-[9px] uppercase tracking-widest bg-primary/20 text-primary px-3">Sync Active</Badge>
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto custom-scrollbar-dark space-y-8 relative z-10">
                           <div className="space-y-6">
                              <div className="flex gap-6">
                                 <div className="shrink-0 w-12 text-center pt-1">
                                    <span className="text-[10px] font-black text-primary uppercase block">NOVA</span>
                                    <span className="text-[8px] font-mono text-slate-500 block mt-1 tracking-tighter">{getTime(120000)}</span>
                                 </div>
                                 <p className="text-sm text-slate-300 font-medium leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/5 shadow-inner">"I understand the urgency. I am currently cross-referencing your hardware serial number in the diagnostic substrate."</p>
                              </div>

                              <div className="flex gap-6">
                                 <div className="shrink-0 w-12 text-center pt-1">
                                    <span className="text-[10px] font-black text-white uppercase block">USER</span>
                                    <span className="text-[8px] font-mono text-slate-500 block mt-1 tracking-tighter">{getTime(90000)}</span>
                                 </div>
                                 <p className="text-sm text-white font-black leading-relaxed pt-2">"The diagnostic bridge keeps returning a 502 error. This is the third time I've tried to initialize the scan."</p>
                              </div>

                              <div className="flex gap-6">
                                 <div className="shrink-0 w-12 text-center pt-1">
                                    <span className="text-[10px] font-black text-primary uppercase block animate-pulse">NOVA</span>
                                    <span className="text-[8px] font-mono text-slate-500 block mt-1 tracking-tighter">{getTime(30000)}</span>
                                 </div>
                                 <p className="text-sm text-slate-500 italic pt-2">Deconstructing user query... established temporal link...</p>
                              </div>
                           </div>
                        </div>

                        {interceptionMode === 'Whisper' && (
                           <div className="p-8 bg-white/5 border-t border-white/5 relative z-10 animate-in slide-in-from-bottom-4 duration-300">
                              <div className="flex items-center gap-2 mb-4 text-warning">
                                 <ShieldAlert size={14} />
                                 <span className="text-[10px] font-black uppercase tracking-widest">Neural Whisper: Direct to Agent Only</span>
                              </div>
                              <div className="flex gap-3">
                                 <input
                                    value={whisperText}
                                    onChange={(e) => setWhisperText(e.target.value)}
                                    placeholder="Inject prompt into agent logic..."
                                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-primary transition-all font-medium"
                                    autoFocus
                                 />
                                 <Button onClick={handleWhisper} className="h-14 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-primary/20 bg-primary hover:bg-primaryHover text-white">
                                    <Send size={16} /> Relay
                                 </Button>
                              </div>
                           </div>
                        )}

                        {interceptionMode === 'Takeover' && (
                           <div className="absolute inset-0 bg-primary/20 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-500">
                              <div className="text-center p-12 bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl max-w-sm">
                                 <div className="size-20 bg-primary rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-white shadow-2xl">
                                    <Mic size={32} />
                                 </div>
                                 <h3 className="text-2xl font-black text-white tracking-tighter uppercase mb-4">Takeover Enabled</h3>
                                 <p className="text-slate-400 text-sm font-medium mb-8 leading-relaxed">Neural inference has been bypassed. You are now the primary voice node for this session.</p>
                                 <Button onClick={() => setInterceptionMode('Monitor')} className="w-full h-14 rounded-2xl bg-white text-slate-900 font-black uppercase text-[10px] tracking-widest border-none">
                                    Yield to AI
                                 </Button>
                              </div>
                           </div>
                        )}
                     </Card>

                     <div className="xl:col-span-4 space-y-6">
                        <Card className="p-8 bg-white border-slate-200 rounded-[2.5rem] shadow-sm">
                           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Supervisor Actions</h3>
                           <div className="space-y-3">
                              <Button onClick={handleTakeover} className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest border-none group">
                                 <Zap size={16} className="text-primary group-hover:animate-pulse" /> Manual Takeover
                              </Button>
                              <Button onClick={() => setInterceptionMode('Whisper')} variant="secondary" className="w-full h-14 rounded-2xl bg-slate-50 border-slate-100 font-black uppercase text-[10px] tracking-widest text-slate-600">
                                 <MessageSquare size={16} /> Whisper Protocol
                              </Button>
                           </div>
                        </Card>

                        <Card className="p-8 bg-white border-slate-200 rounded-[2.5rem] shadow-sm">
                           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Cognitive Analytics</h3>
                           <div className="space-y-6">
                              <div>
                                 <div className="flex justify-between mb-2">
                                    <span className="text-[10px] font-black text-slate-500 uppercase">Sentiment Stability</span>
                                    <span className="text-[10px] font-black text-error uppercase">34% (Critical)</span>
                                 </div>
                                 <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-error" style={{ width: '34%' }} />
                                 </div>
                              </div>
                              <div>
                                 <div className="flex justify-between mb-2">
                                    <span className="text-[10px] font-black text-slate-500 uppercase">AI Confidence Index</span>
                                    <span className="text-[10px] font-black text-success uppercase">92%</span>
                                 </div>
                                 <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-success" style={{ width: '92%' }} />
                                 </div>
                              </div>
                           </div>
                        </Card>
                     </div>
                  </div>
               </div>
            ) : (
               <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[3rem]">
                  <Terminal size={64} className="text-slate-200 mb-6" />
                  <h2 className="text-2xl font-black text-slate-400 uppercase tracking-tighter">Zero Links Selected</h2>
                  <p className="text-slate-400 max-w-xs mt-2 font-medium">Provision an active session from the left substrate to begin interception.</p>
               </div>
            )}
         </div>
      </div>
   );
};

export default LiveCalls;
