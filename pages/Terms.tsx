import React from 'react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { Badge } from '../components/ui';
import { FileText, CheckCircle, Shield, User, Database, CreditCard, Lock, AlertTriangle, ChevronRight } from 'lucide-react';
import { FloatingShape } from './Home';

const Terms = () => {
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
                     HANDSHAKE PROTOCOL
                  </Badge>
                  <h4 className="text-white font-[950] mb-8 text-xs uppercase tracking-[0.3em] pl-1">Agreement Index</h4>
                  <div className="space-y-4 border-l border-white/5">
                     {[
                        { label: 'Core Definitions', id: 'section-0', icon: FileText },
                        { label: 'Acceptance', id: 'section-1', icon: CheckCircle },
                        { label: 'License Parameters', id: 'section-2', icon: Shield },
                        { label: 'Account Integrity', id: 'section-3', icon: User },
                        { label: 'Fiscal Terms', id: 'section-4', icon: CreditCard },
                        { label: 'Intellectual Property', id: 'section-5', icon: Lock },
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
                  <h1 className="text-7xl font-[950] text-white mb-4 tracking-tighter uppercase leading-[0.8]">Terms of <br /><span className="text-primary italic">Synthesis.</span></h1>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-16 text-slate-500">Registry Snapshot: V4.2 // Effective Date: Oct 26, 2023</p>

                  <div className="space-y-32 pb-64">
                     <section id="section-0" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><FileText size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">1. Definitions</h3>
                        </div>
                        <p className="leading-relaxed text-xl font-medium text-slate-300">In this Handshake Protocol, 'VoxAssist AI,' 'the substrate,' or 'our platform' refers to the autonomous communication stack. 'The operator' refers to any entity utilizing these nodes.</p>
                     </section>

                     <section id="section-1" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><CheckCircle size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">2. Acceptance of Protocol</h3>
                        </div>
                        <p className="leading-relaxed text-lg font-medium">By initializing any connection with the VoxAssist AI substrate, you verify that you have decrypted, understood, and agreed to this protocol in its entirety.</p>
                     </section>

                     <section id="section-2" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><Shield size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">3. License & Usage</h3>
                        </div>
                        <p className="leading-relaxed text-lg font-medium text-slate-400">VoxAssist AI grants you a limited, non-exclusive, non-transferable license to deploy autonomous nodes for internal infrastructure support, subject to the constraints defined in this ledger.</p>
                     </section>

                     <section id="section-3" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><User size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">4. Node Integrity</h3>
                        </div>
                        <p className="leading-relaxed text-lg font-medium text-slate-400">Operators are responsible for maintaining the entropy of their access keys. Any breach originating from leaked credentials remains the absolute liability of the registry owner.</p>
                     </section>

                     <section id="section-4" className="space-y-8">
                        <div className="flex items-center gap-4">
                           <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><CreditCard size={20} /></div>
                           <h3 className="text-3xl font-[950] text-white tracking-tight uppercase">5. Fiscal Balancing</h3>
                        </div>
                        <p className="leading-relaxed text-lg font-medium text-slate-400">Operators agree to fulfill all subscription duties as defined in the pricing ledger. Service suspension occurs automatically upon failure to clear fiscal thresholds.</p>
                     </section>
                  </div>
               </motion.div>
            </article>
         </div>

         <PublicFooter />
      </div>
   );
};

export default Terms;
