import React, { useState } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { AlertTriangle, CheckCircle2, ArrowLeft, LogOut, ShieldAlert, Trash2, Database, Zap, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const DeleteAccount = () => {
   const [confirmed, setConfirmed] = useState(false);
   const navigate = useNavigate();

   const handleDelete = () => {
      setTimeout(() => {
         navigate('/login');
      }, 2000);
   };

   return (
      <div className="space-y-12 max-w-4xl mx-auto py-10 animate-in fade-in duration-500 pb-32">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
               <Badge variant="error" className="mb-4 py-1.5 px-6 bg-error/10 border-error/20 text-error font-black tracking-[0.3em] text-[10px] rounded-full">
                  CRITICAL TERMINATION PROTOCOL
               </Badge>
               <h1 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase leading-none">Sever Neural Link.</h1>
               <p className="text-textMuted mt-2 font-medium">Permanent data scrubbing sequence. This action cannot be reversed.</p>
            </div>
            <Button
               variant="secondary"
               className="h-12 px-6 rounded-xl border-slate-200 bg-white font-bold text-slate-600 hover:text-slate-900 gap-2"
               onClick={() => navigate('/app/settings')}
            >
               <ArrowLeft size={16} /> Revert to Safety
            </Button>
         </div>

         <Card className="p-10 bg-error/5 border-2 border-error/20 rounded-[3rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-10">
               <ShieldAlert size={120} className="text-error" />
            </div>
            <div className="flex flex-col md:flex-row gap-10 relative z-10">
               <div className="size-20 bg-error/20 rounded-[2rem] flex items-center justify-center shrink-0 text-error shadow-2xl">
                  <AlertTriangle size={40} />
               </div>
               <div>
                  <h3 className="font-[950] text-slate-900 text-2xl tracking-tighter uppercase mb-4">Registry Erasure Imminent</h3>
                  <p className="text-slate-600 font-medium leading-relaxed italic">
                     Initializing this protocol will permanently erase your enterprise substrate, including all vision nodes, acoustic models, and diagnostic ledgers. Your technical debt and success metrics will be scrubbed from the global core.
                  </p>
               </div>
            </div>
         </Card>

         <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            <div className="md:col-span-7 space-y-12">
               <div className="space-y-8">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest border-l-4 border-error pl-6">Data Deletion Registry</h3>
                  <div className="space-y-4">
                     {[
                        { title: 'Vision Blueprints', desc: 'Custom hardware deconstruction nodes and visual training sets.', icon: Zap },
                        { title: 'Acoustic Signatures', desc: 'Synthesized voice profiles and neural turn-taking logic.', icon: Database },
                        { title: 'Diagnostic History', desc: 'Complete historical logs of hardware failures and remediations.', icon: XCircle },
                        { title: 'Registry Identity', desc: 'Personal credentials and enterprise access tokens.', icon: Trash2 },
                     ].map((item, i) => (
                        <div key={i} className="flex gap-6 p-6 bg-white border border-slate-100 rounded-[2rem] hover:border-error/20 transition-all group shadow-sm">
                           <div className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:text-error transition-colors"><item.icon size={20} /></div>
                           <div>
                              <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight">{item.title}</h4>
                              <p className="text-textMuted text-xs font-medium">{item.desc}</p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>

            <div className="md:col-span-5">
               <Card className="p-10 bg-slate-900 border-none rounded-[3.5rem] text-white shadow-2xl sticky top-24 relative overflow-hidden">
                  <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
                  <h3 className="text-[10px] font-black text-error uppercase tracking-[0.4em] mb-10 relative z-10">Final Handshake</h3>

                  <div className="space-y-8 relative z-10">
                     <div className="space-y-3">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity Password</label>
                        <input
                           type="password"
                           className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-bold focus:border-error outline-none transition-all placeholder:text-slate-800"
                           placeholder="Enter credentials..."
                        />
                     </div>

                     <label className="flex items-start gap-4 cursor-pointer group">
                        <div className="mt-1 relative">
                           <input
                              type="checkbox"
                              className="sr-only peer"
                              checked={confirmed}
                              onChange={(e) => setConfirmed(e.target.checked)}
                           />
                           <div className="size-6 bg-white/5 border-2 border-white/10 rounded-lg group-hover:border-error transition-all peer-checked:bg-error peer-checked:border-error flex items-center justify-center">
                              <CheckCircle2 size={14} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                           </div>
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 group-hover:text-slate-200 transition-colors leading-relaxed uppercase tracking-tight">I acknowledge that this total erasure protocol is non-recoverable.</span>
                     </label>

                     <Button
                        disabled={!confirmed}
                        onClick={handleDelete}
                        className={`w-full h-18 rounded-2xl font-black uppercase text-xs tracking-widest bg-error text-white border-none shadow-2xl shadow-error/20 hover:scale-105 active:scale-95 transition-all
                            ${!confirmed ? 'opacity-30 cursor-not-allowed grayscale' : ''}
                        `}
                     >
                        Execute Deletion Query
                     </Button>
                  </div>
               </Card>
            </div>
         </div>
      </div>
   );
};

export default DeleteAccount;
