import React, { useState } from 'react';
import { Button, Badge, BrandLogo } from '../components/ui';
import { Bot, CheckCircle2, Cpu, Zap, Sparkles, ShieldCheck, ArrowRight, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import LiveVoiceAgent from '../components/LiveVoiceAgent';

const DemoRequest = () => {
   const [isAgentOpen, setIsAgentOpen] = useState(false);

   return (
      <div className="min-h-screen bg-[#020617] text-white font-sans flex flex-col lg:flex-row overflow-hidden selection:bg-primary/30">
         {/* Left: Content Substrate */}
         <div className="lg:w-1/2 flex flex-col justify-center p-12 lg:p-24 bg-[#0a0f1e] relative border-r border-white/5 overflow-hidden">
            <div className="absolute inset-0 vision-grid opacity-20 pointer-events-none" />
            <div className="absolute -top-[20%] -left-[20%] size-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-xl mx-auto relative z-10 w-full">
               <Link to="/" className="inline-block mb-16 transform transition-transform hover:scale-110 active:scale-95">
                  <BrandLogo size="md" />
               </Link>

               <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1 }}>
                  <Badge className="mb-10 py-3 px-8 bg-primary/10 border-primary/20 text-primary font-black tracking-[0.4em] text-[10px] rounded-full">
                     DEMO PROTOCOL • ALPHA v4
                  </Badge>
                  <h1 className="text-6xl lg:text-7xl font-[950] text-white mb-10 leading-[0.85] tracking-tighter">
                     Vision <br />
                     <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Synthesis.</span>
                  </h1>
                  <p className="text-2xl text-slate-400 mb-16 leading-relaxed font-medium">
                     Schedule a deep neural walkthrough with our architects to witness the world's most advanced autonomous support substrate in action.
                  </p>

                  <div className="space-y-8">
                     {[
                        { text: 'Customized Platform Calibration', icon: Cpu },
                        { text: 'Efficiency & ROI Synthesis', icon: Zap },
                        { text: 'Bespoke Hardware Integration', icon: Sparkles },
                        { text: 'Q&A with Core Engineering', icon: ShieldCheck }
                     ].map((item, i) => (
                        <motion.div
                           key={i}
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                           transition={{ delay: 0.5 + (i * 0.1) }}
                           className="flex items-center gap-6 group"
                        >
                           <div className="size-12 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-slate-500 group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                              <item.icon size={20} />
                           </div>
                           <span className="text-xl font-black text-slate-200 uppercase tracking-tighter group-hover:text-white transition-colors">{item.text}</span>
                        </motion.div>
                     ))}
                  </div>

                  <div className="mt-12 p-8 bg-white/5 border border-white/10 rounded-3xl">
                     <h3 className="text-lg font-[900] text-white uppercase tracking-tighter mb-2 flex items-center gap-2">
                        <PlayCircle className="text-success" size={20} /> Test Uncut Call Demo
                     </h3>
                     <p className="text-sm text-slate-400 mb-6 font-medium">
                        Experience our &lt;300ms latency and concurrent Queue SLAs instantly right here in the browser.
                     </p>
                     <Button
                        onClick={() => setIsAgentOpen(true)}
                        className="w-full h-14 bg-white text-slate-900 font-black uppercase text-xs tracking-widest rounded-2xl hover:scale-105 active:scale-95 transition-all"
                     >
                        Initiate Live Voice Test
                     </Button>
                  </div>
               </motion.div>
            </div>
         </div>

         {/* Right: Input Logic */}
         <div className="w-full lg:w-1/2 p-12 lg:p-24 flex flex-col justify-center bg-transparent relative">
            <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />

            <motion.div
               initial={{ opacity: 0, y: 30 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.8 }}
               className="max-w-lg mx-auto w-full relative z-10"
            >
               <div className="bg-[#0a0f1e]/80 backdrop-blur-3xl border-2 border-white/5 p-12 lg:p-16 rounded-[4rem] shadow-3xl">
                  <h2 className="text-4xl font-[950] text-white mb-10 uppercase tracking-tighter leading-none">Request Inference.</h2>
                  <form className="space-y-8">
                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-3">
                           <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">First ID</label>
                           <input type="text" className="w-full bg-white/5 border-2 border-white/5 rounded-2xl px-6 py-4 text-white font-bold focus:border-primary outline-none transition-all" />
                        </div>
                        <div className="space-y-3">
                           <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Last ID</label>
                           <input type="text" className="w-full bg-white/5 border-2 border-white/5 rounded-2xl px-6 py-4 text-white font-bold focus:border-primary outline-none transition-all" />
                        </div>
                     </div>
                     <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Relay Endpoint</label>
                        <input type="email" placeholder="work@enterprise.com" className="w-full bg-white/5 border-2 border-white/5 rounded-2xl px-6 py-4 text-white font-bold focus:border-primary outline-none transition-all" />
                     </div>
                     <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Corporate Entity</label>
                        <input type="text" className="w-full bg-white/5 border-2 border-white/5 rounded-2xl px-6 py-4 text-white font-bold focus:border-primary outline-none transition-all" />
                     </div>
                     <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Narrative Context</label>
                        <textarea rows={3} placeholder="Operational objectives..." className="w-full bg-white/5 border-2 border-white/5 rounded-3xl px-6 py-4 text-white font-bold focus:border-primary outline-none resize-none transition-all"></textarea>
                     </div>
                     <Button className="w-full h-20 rounded-[2rem] bg-primary text-white font-[950] uppercase text-lg tracking-widest border-none shadow-2xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all gap-4">
                        Initialize Demo <ArrowRight size={20} />
                     </Button>
                  </form>
                  <p className="text-center text-slate-600 text-[9px] font-black uppercase tracking-widest mt-10">
                     Transmission implies agreement with our <Link to="/terms" className="text-primary hover:underline">Handshake Protocol</Link>.
                  </p>
               </div>
            </motion.div>
         </div>
         <LiveVoiceAgent isOpen={isAgentOpen} onClose={() => setIsAgentOpen(false)} />
      </div>
   );
};

export default DemoRequest;
