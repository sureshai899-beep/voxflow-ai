import React from 'react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { Badge } from '../components/ui';
import { Shield, Lock, Eye, Scale, Database, Globe, ChevronRight } from 'lucide-react';
import { FloatingShape } from './Home';

const Legal = () => {
   return (
      <div className="min-h-screen bg-[#020617] text-slate-400 font-sans overflow-x-hidden selection:bg-primary/30">
         <Navbar />

         <div className="absolute inset-0 pointer-events-none -z-10">
            <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
            <div className="absolute inset-0 vision-grid opacity-10" />
         </div>

         <div className="max-w-7xl mx-auto px-6 py-48 flex flex-col lg:flex-row gap-24 relative z-10">
            {/* Sidebar TOC */}
            <aside className="w-full lg:w-80 shrink-0 hidden lg:block">
               <div className="sticky top-48">
                  <Badge variant="primary" className="mb-10 py-2 px-6 bg-primary/10 border-primary/20 text-primary font-black tracking-[0.4em] text-[9px] rounded-full">
                     LEGAL PROTOCOL
                  </Badge>
                  <h4 className="text-white font-[950] mb-8 text-xs uppercase tracking-[0.3em] pl-1">Registry Index</h4>
                  <div className="space-y-4 border-l border-white/5">
                     {[
                        { label: 'Data Collection', id: 'section-0', icon: Database },
                        { label: 'Neural Usage', id: 'section-1', icon: Eye },
                        { label: 'Shared Disclosures', id: 'section-2', icon: Globe },
                        { label: 'Encrypted Security', id: 'section-3', icon: Lock },
                        { label: 'Operational Rights', id: 'section-4', icon: Scale },
                     ].map((item, i) => (
                        <a
                           key={i}
                           href={`#${item.id}`}
                           className={`group flex items-center gap-4 pl-6 py-3 text-[11px] hover:text-white transition-all border-l-2 -ml-px ${i === 0 ? 'border-primary text-white font-black' : 'border-transparent font-bold font-black'}`}
                        >
                           <item.icon size={16} className={i === 0 ? 'text-primary' : 'text-slate-600 group-hover:text-primary'} />
                           <span className="uppercase tracking-widest">{item.label}</span>
                        </a>
                     ))}
                  </div>
               </div>
            </aside>

            {/* Content */}
            <article className="flex-1 max-w-3xl">
               <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
                  <h1 className="text-7xl font-[950] text-white mb-4 tracking-tighter uppercase leading-[0.8]">Privacy <br /><span className="text-primary italic">Protocol.</span></h1>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-16 text-slate-500">Registry Snapshot: V4.0 // Last updated: Oct 26, 2023</p>

                  <p className="mb-20 text-2xl leading-relaxed text-slate-400 font-medium">
                     At VoxAssist AI, we treat your technical and personal substrate with the same integrity we treat our own core logic. This protocol outlines our procedures for data ingestion and safeguarding.
                  </p>

                  <div className="space-y-32 pb-64">
                     <section id="section-0" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><Database size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">1. Information We Collect</h3>
                        </div>
                        <p className="leading-relaxed text-lg">We ingest information about you in a variety of ways to maintain operational integrity. The data types stored on our servers include:</p>
                        <div className="grid gap-6 mt-10">
                           <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5 hover:border-primary/20 transition-all">
                              <strong className="text-white font-black block mb-4 uppercase text-[11px] tracking-[0.4em] text-primary">Neural Artifacts</strong>
                              <p className="text-sm font-medium leading-relaxed">Personally identifiable information, such as your identity node, communication endpoints, and hardware identifiers that you voluntarily provision during registry.</p>
                           </div>
                           <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5 hover:border-primary/20 transition-all">
                              <strong className="text-white font-black block mb-4 uppercase text-[11px] tracking-[0.4em] text-primary">Diagnostic Telemetry</strong>
                              <p className="text-sm font-medium leading-relaxed">Information our load balancers automatically collect when you access the substrate, such as your IP node, browser shim, and session latency markers.</p>
                           </div>
                        </div>
                     </section>

                     <section id="section-1" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><Eye size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">2. Use of Information</h3>
                        </div>
                        <p className="leading-relaxed text-lg font-medium">Accurate telemetry allows us to provide a high-fidelity experience. Specifically, we use information to:</p>
                        <ul className="grid gap-6 px-4">
                           {[
                              "Normalize and provision your user account.",
                              "Relay system alerts and authentication tokens.",
                              "Enable encrypted peer-to-peer communication nodes.",
                              "Fulfill fiscal transactions related to the platform.",
                              "Optimize the sub-second latency of inference engines."
                           ].map((li, i) => (
                              <li key={i} className="flex gap-6 items-start">
                                 <div className="size-6 rounded-full bg-primary/20 flex items-center justify-center mt-1 shrink-0"><ChevronRight size={12} className="text-primary" /></div>
                                 <span className="text-slate-300 text-base font-bold uppercase tracking-tight leading-tight">{li}</span>
                              </li>
                           ))}
                        </ul>
                     </section>

                     <section id="section-3" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><Lock size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">3. Data Security</h3>
                        </div>
                        <p className="leading-relaxed text-lg font-medium">We utilize AES-256 administrative, technical, and physical security shims to safeguard your information. Our neural processing occurs in isolated temporal buffers to minimize persistence.</p>
                     </section>
                  </div>
               </motion.div>
            </article>
         </div>

         <PublicFooter />
      </div>
   );
};

export default Legal;
