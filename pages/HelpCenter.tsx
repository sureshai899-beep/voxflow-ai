import React, { useState } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { Search, Book, Video, MessageCircle, FileText, ChevronRight, HelpCircle, LifeBuoy, Zap, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion, AnimatePresence } from 'framer-motion';
import { FloatingShape } from './Home';

const HelpCenter = () => {
   const navigate = useNavigate();
   const [searchQuery, setSearchQuery] = useState('');

   const handleContact = () => {
      navigate('/contact');
   };

   const categories = [
      { icon: Book, title: "Neural Docs", desc: "Detailed guides and API references.", color: "text-primary", delay: 0.1 },
      { icon: Video, title: "Visual Lab", desc: "Step-by-step visual walkthroughs.", color: "text-success", delay: 0.2 },
      { icon: MessageCircle, title: "Neural Hub", desc: "Collaborate with the global developer collective.", color: "text-cyan-400", delay: 0.3 },
   ];

   const popularArticles = [
      'Establishing the Neural Handshake',
      'Integrating with Custom Hardware Nodes',
      'Calibrating Voice Agent Sensitivity',
      'Decoding Inference Analytics',
      'Provisioning Team Access Tokens',
      'Managing Scaling Thresholds'
   ];

   return (
      <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
         <Navbar />

         <div className="absolute inset-0 pointer-events-none -z-10">
            <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
            <div className="absolute inset-0 vision-grid opacity-10" />
         </div>

         <header className="py-48 px-6 text-center max-w-5xl mx-auto relative z-10">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }}>
               <Badge className="mb-12 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
                  SUPPORT SUBSTRATE • V4.0
               </Badge>
               <h1 className="text-7xl md:text-[8rem] font-[950] mb-12 leading-[0.8] tracking-tighter">
                  Knowledge <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Retrieval.</span>
               </h1>
               <div className="max-w-2xl mx-auto relative group">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-all" size={24} />
                  <input
                     type="text"
                     placeholder="Query the infrastructure..."
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     className="w-full bg-white/5 backdrop-blur-3xl border-2 border-white/10 rounded-[2.5rem] pl-16 pr-8 py-6 text-white font-bold text-lg focus:border-primary outline-none shadow-3xl transition-all placeholder:text-slate-600"
                  />
               </div>
            </motion.div>
         </header>

         <section className="py-24 px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
            {categories.map((cat, i) => (
               <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: cat.delay, duration: 1 }}
               >
                  <Card className="bg-[#0a0f1e]/40 border border-white/10 p-12 hover:border-primary/40 transition-all duration-700 group shadow-2xl rounded-[3.5rem] h-full flex flex-col items-center text-center backdrop-blur-xl">
                     <div className={`size-20 bg-white/5 rounded-[2rem] flex items-center justify-center ${cat.color} mb-10 group-hover:bg-primary group-hover:text-white transition-all duration-700 shadow-inner`}>
                        <cat.icon size={36} />
                     </div>
                     <h3 className="text-3xl font-[950] mb-6 text-white tracking-tighter uppercase leading-none">{cat.title}</h3>
                     <p className="text-slate-400 text-lg leading-relaxed font-medium flex-1">{cat.desc}</p>
                     <button className="mt-10 text-[10px] font-black uppercase tracking-[0.4em] text-primary group-hover:gap-4 flex items-center gap-2 transition-all">
                        Initialize <ChevronRight size={14} />
                     </button>
                  </Card>
               </motion.div>
            ))}
         </section>

         <section className="py-48 px-6 relative z-10">
            <div className="max-w-7xl mx-auto">
               <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
                  <div>
                     <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Trending Nodes</p>
                     <h2 className="text-5xl md:text-6xl font-[950] text-white tracking-tighter uppercase">High Fidelity Guides.</h2>
                  </div>
                  <Button variant="secondary" className="bg-white/5 border-white/10 text-white font-black uppercase text-[10px] tracking-widest px-10 h-14 rounded-2xl">Browse All Repository</Button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {popularArticles.map((article, i) => (
                     <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="group p-8 bg-white/5 border border-white/5 rounded-[2.5rem] hover:bg-white/10 hover:border-primary/30 transition-all cursor-pointer flex justify-between items-center"
                     >
                        <div className="flex items-center gap-6">
                           <div className="size-12 rounded-2xl bg-slate-900 flex items-center justify-center text-slate-500 group-hover:text-primary transition-colors">
                              <FileText size={20} />
                           </div>
                           <span className="text-lg font-black text-slate-200 group-hover:text-white uppercase tracking-tight">{article}</span>
                        </div>
                        <div className="p-3 rounded-full bg-white/5 group-hover:bg-primary group-hover:text-white transition-all">
                           <ChevronRight size={18} />
                        </div>
                     </motion.div>
                  ))}
               </div>
            </div>
         </section>

         <section className="py-64 px-6 relative z-10 overflow-hidden">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <Card className="max-w-5xl mx-auto p-20 bg-primary/5 border-primary/20 rounded-[4rem] text-center relative backdrop-blur-3xl">
               <div className="flex justify-center mb-10">
                  <div className="p-8 bg-primary/20 rounded-[2.5rem] text-primary shadow-2xl animate-bounce">
                     <LifeBuoy size={48} />
                  </div>
               </div>
               <h2 className="text-5xl md:text-6xl font-[950] text-white mb-6 tracking-tighter uppercase">Still in the Grey?</h2>
               <p className="text-slate-400 text-xl mb-12 font-medium max-w-2xl mx-auto">Our human engineers are on standby for high-complexity protocol escalations.</p>
               <Button className="px-20 h-20 rounded-full bg-primary text-white border-none font-black uppercase tracking-widest hover:scale-110 active:scale-90 transition-all shadow-2xl shadow-primary/30" onClick={handleContact}>
                  Summon Engineer
               </Button>
            </Card>
         </section>

         <PublicFooter />
      </div>
   );
};

export default HelpCenter;
