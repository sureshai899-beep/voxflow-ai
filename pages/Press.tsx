import React from 'react';
import { Button, Badge, Card } from '../components/ui';
import { ExternalLink, Newspaper, Globe, MessageSquare, ChevronRight, Share2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { pressReleases } from '../utils/mockData';
import { FloatingShape, TiltCard } from './Home';

const Press = () => {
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
                  MEDIA RELATIONS • NEWSROOM
               </Badge>
               <h1 className="text-7xl md:text-[9rem] font-[950] mb-12 leading-[0.8] tracking-tighter">
                  Neural <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Dispatch.</span>
               </h1>
               <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
                  The latest infrastructure logs, deployment announcements, and official technical briefings from the VoxAssist AI core team.
               </p>
            </motion.div>
         </header>

         <section className="py-24 px-6 max-w-5xl mx-auto pb-64 relative z-10">
            <div className="space-y-8">
               {pressReleases.map((news, i) => (
                  <motion.div
                     key={news.id}
                     initial={{ opacity: 0, x: -30 }}
                     whileInView={{ opacity: 1, x: 0 }}
                     viewport={{ once: true }}
                     transition={{ delay: i * 0.1, duration: 1 }}
                  >
                     <Card className="p-10 bg-[#0a0f1e]/40 border border-white/5 rounded-[3rem] hover:border-primary/40 hover:bg-white/5 transition-all flex flex-col md:flex-row justify-between md:items-center gap-10 shadow-3xl group backdrop-blur-xl">
                        <div className="flex-1">
                           <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                              <span className="text-slate-500">{news.date}</span>
                              <span className="size-2 bg-primary rounded-full shadow-[0_0_15px_rgba(99,102,241,0.6)] animate-pulse"></span>
                              <span className="text-primary">{news.source}</span>
                           </div>
                           <h3 className="text-3xl font-[950] text-slate-200 group-hover:text-white transition-colors tracking-tighter leading-tight uppercase">{news.title}</h3>
                        </div>
                        <div className="flex gap-4">
                           <Button variant="secondary" className="shrink-0 size-14 rounded-2xl bg-white/5 border-white/10 text-slate-500 hover:text-white hover:bg-white/10 transition-all p-0">
                              <Share2 size={20} />
                           </Button>
                           <Button className="shrink-0 h-14 px-10 bg-primary text-white font-black rounded-[1.5rem] border-none shadow-2xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all gap-3 text-[10px] uppercase tracking-widest">
                              Read Protocol <ExternalLink size={16} />
                           </Button>
                        </div>
                     </Card>
                  </motion.div>
               ))}
            </div>
         </section>

         <section className="py-48 bg-white/5 backdrop-blur-3xl border-y border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
               <div className="flex justify-center mb-10">
                  <div className="p-8 bg-primary/10 rounded-[2.5rem] text-primary">
                     <Newspaper size={48} />
                  </div>
               </div>
               <h2 className="text-5xl md:text-6xl font-[950] text-white mb-6 tracking-tighter uppercase">Media Inquiries.</h2>
               <p className="text-slate-400 text-xl mb-12 font-medium max-w-2xl mx-auto leading-relaxed">For interview requests, brand assets, or technical briefings, synchronize with our media architects.</p>
               <div className="flex flex-col sm:flex-row justify-center gap-6">
                  <Button className="h-20 px-12 rounded-2xl bg-white text-slate-900 font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-all">Download Brand Kit</Button>
                  <Button variant="secondary" className="h-20 px-12 rounded-2xl bg-white/5 border-white/10 text-white font-black uppercase tracking-widest text-[10px] hover:bg-white/10">Contact Press Node</Button>
               </div>
            </div>
         </section>

         <PublicFooter />
      </div>
   );
};

export default Press;
