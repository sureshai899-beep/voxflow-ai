import React from 'react';
import { Card, Badge, Button } from '../components/ui';
import { ArrowRight, Target, TrendingUp, Zap, ShieldCheck, Cpu } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { caseStudies } from '../utils/mockData';
import { FloatingShape, TiltCard } from './Home';

const CaseStudies = () => {
   return (
      <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
         <Navbar />

         <div className="absolute inset-0 pointer-events-none -z-10">
            <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
            <div className="absolute inset-0 vision-grid opacity-10" />
         </div>

         <header className="py-48 px-6 text-center max-w-5xl mx-auto relative z-10">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }}>
               <Badge variant="primary" className="mb-12 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
                  IMPACT LEDGER • VERIFIED SUCCESS
               </Badge>
               <h1 className="text-7xl md:text-[9rem] font-[950] mb-12 leading-[0.8] tracking-tighter">
                  Neural <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Outcomes.</span>
               </h1>
               <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-bold">
                  Quantified benchmarks from global hardware enterprises that have achieved sub-second diagnostic latency using the VoxAssist substrate.
               </p>
            </motion.div>
         </header>

         <section className="py-24 px-6 max-w-7xl mx-auto relative z-10 pb-64">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
               {caseStudies.map((study, i) => (
                  <motion.div
                     key={study.id}
                     initial={{ opacity: 0, y: 30 }}
                     whileInView={{ opacity: 1, y: 0 }}
                     viewport={{ once: true }}
                     transition={{ delay: i * 0.1, duration: 1 }}
                  >
                     <TiltCard depth={25} className="h-full">
                        <Card className="bg-[#0a0f1e]/40 border border-white/5 p-4 rounded-[3.5rem] overflow-hidden hover:border-primary/40 transition-all duration-700 h-full flex flex-col group backdrop-blur-3xl shadow-3xl">
                           <div className="h-72 overflow-hidden rounded-[3rem] relative border border-white/5 bg-slate-900 group">
                              <img src={study.image} alt={study.company} className="size-full object-cover transition-transform duration-[2000ms] group-hover:scale-125 opacity-40 group-hover:opacity-100 grayscale group-hover:grayscale-0" />
                              <div className="absolute top-6 left-6">
                                 <Badge className="bg-black/40 backdrop-blur-md border-white/10 text-white font-black text-[9px] uppercase tracking-[0.3em] px-4 py-1.5 rounded-full">{study.industry}</Badge>
                              </div>
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                           </div>
                           <div className="p-8 flex-1 flex flex-col">
                              <h3 className="text-3xl font-[950] text-white mb-6 tracking-tighter leading-none uppercase group-hover:text-primary transition-colors">{study.title}</h3>

                              <div className="grid grid-cols-2 gap-4 mb-10">
                                 <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Impact Metric</p>
                                    <p className="text-primary font-black text-lg tracking-tight uppercase leading-none">{study.impact}</p>
                                 </div>
                                 <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-center">
                                    <TrendingUp size={24} className="text-success" />
                                 </div>
                              </div>

                              <div className="mt-auto flex items-center gap-3 text-[10px] font-black text-white uppercase tracking-[0.4em] group-hover:gap-6 transition-all">
                                 Read Protocol <ArrowRight size={18} className="text-primary" />
                              </div>
                           </div>
                        </Card>
                     </TiltCard>
                  </motion.div>
               ))}
            </div>
         </section>

         <section className="py-64 bg-slate-900/40 backdrop-blur-3xl border-y border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
               <h2 className="text-6xl md:text-8xl font-[950] text-white mb-10 tracking-tighter uppercase leading-[0.85]">Join the <br /><span className="text-primary italic">Successive Matrix.</span></h2>
               <p className="text-slate-400 text-xl mb-16 font-medium max-w-2xl mx-auto leading-relaxed">Ready to transform your legacy diagnostic workflows into high-throughput autonomous nodes?</p>
               <Button className="h-20 px-16 rounded-[2rem] bg-primary text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/20 hover:scale-105 transition-all">
                  Initialize Case Consultation
               </Button>
            </div>
         </section>

         <PublicFooter />
      </div>
   );
};

export default CaseStudies;
