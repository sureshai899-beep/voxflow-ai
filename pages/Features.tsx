import React from 'react';
import { Card, Button, Badge } from '../components/ui';
import { Zap, Shield, Globe, MessageSquare, BarChart3, Workflow, ChevronRight, Cpu, Layers, Fingerprint, Eye, Database, Microchip, Search, Terminal, Mic } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { FloatingShape, TiltCard } from './Home';

const FeatureCard = ({ icon: Icon, title, desc, delay = 0, colorClass = "text-primary" }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9, y: 40 }}
    whileInView={{ opacity: 1, scale: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
  >
    <TiltCard depth={20} className="h-full">
      <Card className="p-12 bg-[#0a0f1e]/40 border border-white/5 hover:border-primary/50 transition-all duration-700 shadow-3xl group h-full rounded-[4rem] flex flex-col backdrop-blur-3xl">
        <div className="mb-12 bg-white/5 size-20 rounded-[2rem] flex items-center justify-center transition-all duration-700 shadow-inner group-hover:bg-primary group-hover:text-white">
          <Icon size={36} className={colorClass + " group-hover:text-white transition-colors"} />
        </div>
        <h3 className="text-3xl font-[950] mb-6 text-white tracking-tighter uppercase leading-none">{title}</h3>
        <p className="text-slate-400 text-lg leading-relaxed mb-12 font-medium flex-1">{desc}</p>
        <div className="flex items-center gap-3 text-[10px] font-black text-primary group-hover:gap-6 transition-all uppercase tracking-[0.4em]">
          Initialize Protocol <ChevronRight size={14} />
        </div>
      </Card>
    </TiltCard>
  </motion.div>
);

const Features = () => {
  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
      <Navbar />

      <div className="absolute inset-0 pointer-events-none -z-10">
        <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
        <div className="absolute inset-0 vision-grid opacity-10" />
      </div>

      <header className="py-48 px-6 text-center max-w-6xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }} className="space-y-12">
          <Badge variant="primary" className="py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
            AI VOICE FEATURES • VERSION 4.2
          </Badge>
          <h1 className="text-7xl md:text-[9rem] font-[950] mb-12 leading-[0.8] tracking-tighter uppercase">
            Intelligent <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-primary animate-prism italic">Voice Features.</span>
          </h1>
          <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-bold">
            Every AI voice agent is powered by Gemini 2.5 Flash, delivering sub-second natural language understanding for the world's most complex customer conversations.
          </p>
        </motion.div>
      </header>

      <section className="py-24 px-6 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 pb-48">
          <FeatureCard icon={Search} title="Natural Language" desc="Advanced NLU that understands context, intent, and sentiment in real-time conversations." delay={0.1} />
          <FeatureCard icon={Layers} title="Sentiment Analysis" desc="Real-time emotion detection to adapt conversation tone and escalate when needed." delay={0.2} colorClass="text-cyan-400" />
          <FeatureCard icon={Fingerprint} title="Secure Recording" desc="End-to-end encrypted call recordings. Keep your customer data private and compliant." delay={0.3} colorClass="text-success" />
          <FeatureCard icon={Workflow} title="Custom Call Flows" desc="Design adaptive conversation workflows that respond dynamically to customer needs." delay={0.4} colorClass="text-amber-400" />
          <FeatureCard icon={Database} title="Knowledge Integration" desc="Connect your CRM, knowledge base, and business systems for intelligent responses." delay={0.5} colorClass="text-indigo-400" />
          <FeatureCard icon={BarChart3} title="Call Analytics" desc="Monitor call success rates, customer satisfaction, and agent performance in real-time." delay={0.6} colorClass="text-error" />
        </div>
      </section>

      <section className="py-64 bg-white/5 backdrop-blur-3xl border-y border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center relative z-10">
          <div>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Infrastructure Specs</p>
            <h2 className="text-6xl font-[950] text-white mb-10 tracking-tighter uppercase leading-[0.85]">Platform <br />Agnostic.</h2>
            <p className="text-xl text-slate-400 font-medium leading-relaxed mb-12">Whether it's phone calls, web chat, or messaging platforms, our voice AI delivers consistent, natural conversations across all channels.</p>
            <div className="flex flex-wrap gap-8">
              <div className="flex items-center gap-3">
                <Terminal size={18} className="text-primary" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-200">Sub-200ms Latency</span>
              </div>
              <div className="flex items-center gap-3">
                <Mic size={18} className="text-success" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-200">Neural Voice Synthesis</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-video bg-slate-900 rounded-[3rem] border border-white/10 p-4 shadow-3xl overflow-hidden group">
              <div className="size-full bg-[#020617] rounded-[2.5rem] relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 grid-3d opacity-5" />
                <Cpu size={120} className="text-primary opacity-20 animate-pulse" />
                <div className="absolute bottom-6 left-6 right-6 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: '100%' }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="h-full bg-primary shadow-lg shadow-primary/40"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Features;