import React from 'react';
import { Card, Button, Badge } from '../components/ui';
import { ShoppingCart, Activity, Landmark, Plane, Briefcase, ChevronRight, Cpu, Drill, Microchip, Zap, Target, Layers } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { FloatingShape, TiltCard } from './Home';

const UseCases = () => {
  const industries = [
    { name: 'E-commerce', icon: ShoppingCart, title: 'E-commerce & Retail', desc: 'Handle order status, returns, product recommendations, and customer inquiries with AI agents that boost conversion and reduce cart abandonment.', delay: 0.1, color: 'text-cyan-400' },
    { name: 'Healthcare', icon: Activity, title: 'Healthcare & Wellness', desc: 'Automate appointment scheduling, prescription refills, insurance verification, and patient support while maintaining HIPAA compliance.', delay: 0.2, color: 'text-error' },
    { name: 'Financial', icon: Landmark, title: 'Financial Services', desc: 'Provide instant account inquiries, fraud alerts, payment support, and loan applications with bank-grade security and compliance.', delay: 0.3, color: 'text-success' },
    { name: 'Travel', icon: Plane, title: 'Travel & Hospitality', desc: 'Assist with booking changes, itinerary updates, loyalty programs, and 24/7 customer service across hotels, airlines, and travel agencies.', delay: 0.4, color: 'text-amber-400' },
    { name: 'Telecom', icon: Zap, title: 'Telecommunications', desc: 'Resolve technical support issues, billing inquiries, plan upgrades, and service activations with reduced wait times and higher satisfaction.', delay: 0.5, color: 'text-primary' },
    { name: 'RealEstate', icon: Briefcase, title: 'Real Estate', desc: 'Qualify leads, schedule property showings, answer listing questions, and provide market insights to potential buyers and renters.', delay: 0.6, color: 'text-indigo-400' },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
      <Navbar />

      <div className="absolute inset-0 pointer-events-none -z-10">
        <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
        <div className="absolute inset-0 vision-grid opacity-10" />
      </div>

      <header className="py-48 px-6 text-center max-w-6xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }}>
          <Badge variant="primary" className="mb-12 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
            INDUSTRY SOLUTIONS • VOICE POWERED
          </Badge>
          <h1 className="text-7xl md:text-[9rem] font-[950] mb-12 leading-[0.8] tracking-tighter">
            Voice AI <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Solutions.</span>
          </h1>
          <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
            Discover how VoxFlow AI transforms customer interactions across industries with intelligent voice agents that understand context, resolve issues, and deliver exceptional experiences 24/7.
          </p>
        </motion.div>
      </header>

      <section className="py-24 px-6 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-48">
          {industries.map((ind, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: ind.delay, duration: 1 }}
            >
              <TiltCard depth={25} className="h-full">
                <Card className="p-12 bg-[#0a0f1e]/40 border border-white/10 hover:border-primary/50 transition-all duration-700 group cursor-pointer h-full rounded-[3.5rem] shadow-3xl flex flex-col backdrop-blur-3xl">
                  <div className={`mb-12 bg-white/5 size-20 rounded-[2rem] flex items-center justify-center ${ind.color} group-hover:bg-primary group-hover:text-white transition-all duration-700 shadow-inner`}>
                    <ind.icon size={36} />
                  </div>
                  <h3 className="text-3xl font-[950] mb-6 text-white tracking-tighter uppercase leading-none">{ind.title}</h3>
                  <p className="text-slate-400 text-lg leading-relaxed mb-12 font-medium flex-1">{ind.desc}</p>
                  <div className="flex items-center gap-3 text-[10px] font-black text-primary group-hover:gap-5 transition-all uppercase tracking-[0.4em]">
                    Explore Solution <ChevronRight size={14} />
                  </div>
                </Card>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-64 bg-white/5 backdrop-blur-3xl border-y border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center relative z-10">
          <div>
            <Badge variant="primary" className="mb-8 py-2 px-6 bg-primary/10 border-primary/20 text-primary font-black tracking-[0.4em] text-[9px] rounded-full">
              ADAPTIVE LEARNING
            </Badge>
            <h2 className="text-6xl font-[950] text-white mb-10 tracking-tighter uppercase leading-[0.85]">Custom <br />Integration.</h2>
            <p className="text-xl text-slate-400 font-medium leading-relaxed mb-12">Don't see your industry? Our AI voice platform can be customized to your specific business needs and integrated with your existing systems in under 48 hours.</p>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/5">
                <Target size={18} className="text-primary" />
                <span className="text-[10px] font-[900] uppercase tracking-widest text-slate-200">99.8% Precision</span>
              </div>
              <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/5">
                <Layers size={18} className="text-success" />
                <span className="text-[10px] font-[900] uppercase tracking-widest text-slate-200">Seamless Integration</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-primary/20 to-indigo-500/20 rounded-[4rem] border-2 border-white/10 p-12 relative overflow-hidden group shadow-3xl">
              <div className="absolute inset-0 grid-3d opacity-10 animate-pulse" />
              <motion.div
                animate={{
                  rotate: [0, 360],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="size-full border-4 border-dashed border-primary/20 rounded-full flex items-center justify-center"
              >
                <div className="size-3/4 border-4 border-dashed border-indigo-400/20 rounded-full flex items-center justify-center">
                  <Cpu size={120} className="text-white opacity-20 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default UseCases;