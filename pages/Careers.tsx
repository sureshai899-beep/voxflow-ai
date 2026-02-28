import React, { useState } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { jobListings } from '../utils/mockData';
import { ArrowRight, Sparkles, TrendingUp, Users, MapPin, Briefcase, ChevronRight, Zap, Globe } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion, AnimatePresence } from 'framer-motion';
import { FloatingShape, TiltCard } from './Home';

const Careers = () => {
   const [filterDept, setFilterDept] = useState('All Departments');
   const departments = ['All Departments', 'Engineering', 'Product', 'Sales', 'Operations'];

   const filteredJobs = filterDept === 'All Departments'
      ? jobListings
      : jobListings.filter(j => j.department === filterDept);

   return (
      <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
         <Navbar />

         <div className="absolute inset-0 pointer-events-none -z-10">
            <FloatingShape color="bg-primary/10" size="size-[800px]" top="20%" left="-10%" />
            <div className="absolute inset-0 vision-grid opacity-10" />
         </div>

         <header className="py-48 px-6 text-center max-w-6xl mx-auto relative z-10">
            <motion.div
               initial={{ opacity: 0, y: 30 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 1.2 }}
               className="space-y-12"
            >
               <Badge className="mb-6 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
                  JOIN OUR TEAM • GROW WITH US
               </Badge>
               <h1 className="text-7xl md:text-[8rem] font-[950] mb-12 leading-[0.8] tracking-tighter uppercase">
                  Build the <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Future.</span>
               </h1>
               <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-bold">
                  We're building the future of customer support with AI voice agents. Join our team of engineers, researchers, and innovators shaping conversational AI.
               </p>
               <Button size="lg" className="px-16 h-20 rounded-full bg-white text-slate-900 font-black uppercase tracking-widest hover:scale-110 active:scale-90 transition-all shadow-3xl shadow-white/5 text-[10px]">View Open Positions</Button>
            </motion.div>
         </header>

         <section className="py-48 bg-white/5 backdrop-blur-3xl border-y border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="max-w-7xl mx-auto px-6 relative z-10">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                  {[
                     { icon: Sparkles, color: 'text-primary', title: 'Innovation First', desc: 'Solve cutting-edge challenges in conversational AI, natural language understanding, and voice synthesis.' },
                     { icon: Globe, color: 'text-success', title: 'Remote Friendly', desc: 'Work from anywhere with our distributed team spanning multiple time zones and continents.' },
                     { icon: Users, color: 'text-cyan-400', title: 'Collaborative Culture', desc: 'Transparent communication, flat hierarchies, and ownership of impactful projects from day one.' }
                  ].map((val, i) => (
                     <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}>
                        <Card className="p-12 bg-[#0a0f1e]/40 border border-white/5 rounded-[3.5rem] hover:border-primary/40 transition-all duration-700 h-full backdrop-blur-2xl">
                           <div className={`mb-10 size-16 rounded-[1.5rem] bg-white/5 flex items-center justify-center ${val.color} shadow-inner`}>
                              <val.icon size={32} />
                           </div>
                           <h3 className="text-3xl font-[950] mb-4 text-white uppercase tracking-tighter">{val.title}</h3>
                           <p className="text-slate-400 text-lg font-medium leading-relaxed">{val.desc}</p>
                        </Card>
                     </motion.div>
                  ))}
               </div>
            </div>
         </section>

         <section className="py-64 px-6 relative z-10 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-10">
               <div>
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Active Vacancies</p>
                  <h2 className="text-5xl md:text-6xl font-[950] text-white tracking-tighter uppercase">Open Positions.</h2>
               </div>
               <div className="flex gap-4 w-full md:w-auto overflow-x-auto no-scrollbar pb-4 md:pb-0">
                  {departments.map((dept, i) => (
                     <button
                        key={i}
                        onClick={() => setFilterDept(dept)}
                        className={`px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.3em] whitespace-nowrap transition-all border-2 ${filterDept === dept ? 'bg-primary border-primary text-white shadow-xl shadow-primary/20' : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'}`}
                     >
                        {dept}
                     </button>
                  ))}
               </div>
            </div>

            <div className="space-y-6 pb-64">
               <AnimatePresence mode="popLayout">
                  {filteredJobs.map((job, i) => (
                     <motion.div
                        key={job.id}
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: i * 0.05 }}
                        className="group"
                     >
                        <Card className="p-10 bg-[#0a0f1e]/40 border border-white/5 rounded-[3rem] hover:bg-white/5 hover:border-primary/50 transition-all flex flex-col sm:flex-row items-center justify-between gap-10 cursor-pointer shadow-3xl backdrop-blur-2xl group relative overflow-hidden">
                           <div className="relative z-10 flex flex-col sm:flex-row items-center gap-10 text-center sm:text-left">
                              <div className="size-16 bg-white/5 rounded-[1.5rem] flex items-center justify-center text-slate-500 group-hover:text-primary transition-all shadow-inner group-hover:bg-primary/20">
                                 <Briefcase size={28} />
                              </div>
                              <div>
                                 <h3 className="text-3xl font-[950] text-white uppercase tracking-tighter mb-2 group-hover:text-primary transition-colors">{job.title}</h3>
                                 <div className="flex flex-wrap justify-center sm:justify-start gap-8 mt-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <div className="flex items-center gap-2 group-hover:text-slate-300 transition-colors"><Zap size={14} className="text-primary" /> {job.department}</div>
                                    <div className="flex items-center gap-2 group-hover:text-slate-300 transition-colors"><MapPin size={14} className="text-success" /> {job.location}</div>
                                 </div>
                              </div>
                           </div>
                           <div className="relative z-10 flex items-center gap-4 text-[10px] font-black text-primary uppercase tracking-[0.4em] opacity-0 group-hover:opacity-100 group-hover:gap-6 transition-all">
                              View Position <ChevronRight size={18} />
                           </div>
                        </Card>
                     </motion.div>
                  ))}
               </AnimatePresence>
               {filteredJobs.length === 0 && (
                  <div className="py-24 text-center text-slate-500 font-black uppercase tracking-[0.4em] italic bg-white/5 rounded-[3rem] border border-dashed border-white/10">No open positions in this department.</div>
               )}
            </div>
         </section>

         <PublicFooter />
      </div>
   );
};

export default Careers;
