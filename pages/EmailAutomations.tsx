import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, PageLoader, Modal, Toggle } from '../components/ui';
import { Mail, Edit2, Trash2, Zap, X, Plus, RefreshCw, Send, ChevronRight, Layers, Layout, Clock, ShieldCheck, ArrowUpRight, Globe, Command, Filter, MoreVertical, MousePointer2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchEmailAutomations, toggleEmailAuto, fetchAutomationLogs, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';
import { AutomationLog } from '../services/workflows';

const EmailAutomations = () => {
   const dispatch = useDispatch<AppDispatch>();
   const { automations } = useSelector((state: RootState) => state.workflows);
   const logs = (useSelector((state: RootState) => state.workflows) as any).logs || [];
   const [isLoading, setIsLoading] = useState(true);
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [isSyncing, setIsSyncing] = useState(false);
   const [activeView, setActiveView] = useState<'Streams' | 'Logs'>('Streams');

   useEffect(() => {
      const init = async () => {
         setIsLoading(true);
         try {
            if (activeView === 'Streams') {
               await dispatch(fetchEmailAutomations()).unwrap();
            } else {
               await dispatch(fetchAutomationLogs()).unwrap();
            }
         } finally {
            setIsLoading(false);
         }
      };
      init();
   }, [dispatch, activeView]);

   const handleToggle = (id: string, current: boolean) => {
      dispatch(toggleEmailAuto({ id, enabled: !current }));
   };

   const handleSync = () => {
      setIsSyncing(true);
      setTimeout(() => {
         dispatch(fetchEmailAutomations());
         setIsSyncing(false);
      }, 2000);
   };

   if (isLoading) return <PageLoader />;

   return (
      <div className="space-y-12 animate-in fade-in duration-500 pb-32">
         <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Autonomous Communication Substrate</p>
               <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Email <br />Streams.</h1>
               <p className="text-lg text-textMuted max-w-xl font-medium">Provision and manage high-fidelity automated relay streams triggered by neural inference events across the node network.</p>
            </div>
            <div className="flex gap-4">
               <Button
                  className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
                  onClick={() => setIsModalOpen(true)}
               >
                  <Plus size={20} /> Provision Stream
               </Button>
               <Button
                  className="px-8 h-16 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
                  onClick={handleSync}
                  isLoading={isSyncing}
               >
                  <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} /> Sync Matrix
               </Button>
               <Button
                  className="px-8 h-16 bg-white border-2 border-slate-100 text-slate-400 hover:text-primary font-black uppercase text-[10px] tracking-[0.2em] gap-3 rounded-2xl"
                  onClick={() => {
                     dispatch({ type: 'leads/create/fulfilled' }); // Simulate Event
                     dispatch(addNotification({ message: 'Simulated Event: Lead Created', type: 'info' }));
                  }}
               >
                  <Zap size={20} /> Test Trigger
               </Button>
            </div>
         </header>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-8">
               <div className="flex items-center justify-between px-4">
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner border border-slate-50"><Layers size={21} /></div>
                     <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Automation Ledger</h3>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                     {['Streams', 'Logs'].map(view => (
                        <button
                           key={view}
                           onClick={() => setActiveView(view as any)}
                           className={`px-6 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeView === view ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-900'}`}
                        >
                           {view}
                        </button>
                     ))}
                  </div>
               </div>

               <div className="space-y-6">
                  {activeView === 'Streams' && (
                     <AnimatePresence mode="popLayout">
                        {automations.map((auto, i) => (
                           <motion.div
                              key={auto.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ duration: 0.4, delay: i * 0.1 }}
                           >
                              <Card className={`p-8 border-2 rounded-[3.5rem] flex flex-col md:flex-row md:items-center justify-between gap-8 transition-all relative overflow-hidden group ${auto.enabled ? 'bg-white border-slate-100 hover:border-primary/20 hover:shadow-2xl' : 'bg-slate-50 border-slate-50 opacity-60'}`}>
                                 <div className="absolute top-0 right-0 p-12 opacity-0 group-hover:opacity-5 transition-opacity duration-700 pointer-events-none scale-150 rotate-12">
                                    <Mail size={120} className="text-slate-900" />
                                 </div>

                                 <div className="flex-1 relative z-10">
                                    <div className="flex items-center gap-8 mb-8">
                                       <div className={`size-20 rounded-[1.5rem] flex items-center justify-center border-2 transition-all duration-500 shadow-xl ${auto.enabled ? 'bg-primary/5 border-primary/10 text-primary group-hover:bg-primary group-hover:text-white group-hover:scale-110' : 'bg-slate-200 border-slate-300 text-slate-400'}`}>
                                          <Mail size={32} />
                                       </div>
                                       <div className="flex-1">
                                          <div className="flex items-center gap-4 mb-3">
                                             <h3 className={`text-2xl font-[950] tracking-tighter uppercase leading-none ${auto.enabled ? 'text-slate-900 group-hover:text-primary transition-colors' : 'text-slate-400'}`}>{auto.name}</h3>
                                             <Badge variant={auto.enabled ? 'primary' : 'neutral'} className="border-none font-[950] text-[8px] uppercase tracking-[0.2em] px-4 py-1.5 shadow-sm rounded-lg opacity-80">
                                                {auto.enabled ? 'STREAM ACTIVE' : 'PAUSED'}
                                             </Badge>
                                          </div>
                                          <div className="flex flex-wrap items-center gap-3">
                                             <div className="bg-slate-100/50 border border-slate-100 rounded-xl px-4 py-1.5 flex items-center gap-2">
                                                <Zap size={12} className="text-primary" />
                                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">TRIGGER: <span className="text-slate-900">{auto.trigger_event.toUpperCase()}</span></span>
                                             </div>
                                             <span className="text-[11px] font-bold text-textMuted italic max-w-xs truncate">"{auto.subject}"</span>
                                          </div>
                                       </div>
                                    </div>
                                 </div>

                                 <div className="flex items-center gap-10 relative z-10 px-10 border-l border-slate-50 hidden md:flex">
                                    <div className="flex flex-col items-center gap-4">
                                       <Toggle enabled={auto.enabled} onChange={() => handleToggle(auto.id, auto.enabled)} />
                                       <span className={`text-[9px] font-black uppercase tracking-widest ${auto.enabled ? 'text-primary' : 'text-slate-400'}`}>{auto.enabled ? 'DISPATCHING' : 'IDLE'}</span>
                                    </div>
                                    <div className="flex flex-col gap-3">
                                       <button className="p-4 bg-white hover:bg-slate-50 text-slate-300 hover:text-slate-900 rounded-2xl transition-all border border-slate-50 shadow-sm hover:shadow-xl"><Edit2 size={24} /></button>
                                       <button className="p-4 bg-white hover:bg-error/5 text-slate-300 hover:text-error rounded-2xl transition-all border border-slate-50 shadow-sm hover:shadow-xl"><Trash2 size={24} /></button>
                                    </div>
                                 </div>
                              </Card>
                           </motion.div>
                        ))}
                     </AnimatePresence>
                  )}

                  {activeView === 'Streams' && automations.length === 0 && (
                     <div className="text-center py-48 border-4 border-dashed border-slate-100 rounded-[4rem] bg-slate-50/50 flex flex-col items-center gap-10 group overflow-hidden relative">
                        <div className="absolute inset-0 bg-primary/2 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="size-28 bg-white rounded-3xl flex items-center justify-center text-slate-200 shadow-2xl border border-slate-50 group-hover:scale-110 transition-transform duration-700">
                           <Layout size={64} strokeWidth={1} />
                        </div>
                        <div className="relative z-10 space-y-4">
                           <h3 className="font-[950] text-2xl text-slate-900 uppercase tracking-tighter">Empty Relay Matrix.</h3>
                           <p className="font-black uppercase tracking-[0.4em] text-xs text-slate-300 italic max-w-xs mx-auto">"Provision an automated relay stream to begin synchronizing neural events with external mail hubs."</p>
                        </div>
                        <Button className="h-16 px-10 rounded-2xl bg-white border-2 border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-primary transition-all relative z-10" onClick={() => setIsModalOpen(true)}>Initialize First Stream</Button>
                     </div>
                  )}

                  {activeView === 'Logs' && (
                     <div className="space-y-4">
                        {logs.map((log: AutomationLog) => (
                           <div key={log.id} className="p-6 bg-white border border-slate-100 rounded-3xl flex items-center justify-between hover:shadow-lg transition-all group">
                              <div className="flex items-center gap-6">
                                 <div className={`size-12 rounded-2xl flex items-center justify-center border ${log.status === 'Sent' ? 'bg-success/5 border-success/10 text-success' : 'bg-error/5 border-error/10 text-error'}`}>
                                    <Send size={20} />
                                 </div>
                                 <div>
                                    <p className="font-black text-slate-900 text-xs uppercase tracking-tight mb-1">{log.trigger_event}</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Just Now'}</p>
                                 </div>
                              </div>
                              <div className="text-right">
                                 <p className="font-mono text-[10px] text-slate-500 mb-1">{log.recipient}</p>
                                 <Badge variant={log.status === 'Sent' ? 'success' : 'error'}>{log.status}</Badge>
                              </div>
                           </div>
                        ))}
                        {logs.length === 0 && (
                           <div className="py-32 text-center text-slate-400 font-black uppercase tracking-widest italic text-xs">No execution logs found.</div>
                        )}
                     </div>
                  )}
               </div>
            </div>

            <div className="lg:col-span-4 space-y-10">
               <Card className="p-12 bg-slate-950 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                  <div className="relative z-10">
                     <div className="flex items-center gap-5 mb-14">
                        <div className="p-4 bg-primary/20 rounded-[1.5rem] text-primary shadow-2xl shadow-primary/20 border border-primary/10 group-hover:scale-110 transition-transform duration-500 animate-pulse">
                           <Layout size={32} />
                        </div>
                        <h4 className="font-[950] text-3xl uppercase tracking-tighter leading-[0.8]">Stream <br />Substrate.</h4>
                     </div>
                     <p className="text-slate-400 text-xs font-medium italic mb-12 leading-relaxed px-2">"Automated dispatch streams interface directly with SES and SendGrid regional hubs via TLS 1.3 encrypted tunnels."</p>

                     <div className="w-full space-y-5">
                        {[
                           { label: 'Signal Buffer', value: 'Synced', color: 'text-success' },
                           { label: 'Relay Identity', value: 'DKIM Verified', color: 'text-primary' },
                           { label: 'Avg Latency', value: '142ms', color: 'text-slate-400' }
                        ].map((stat, i) => (
                           <div key={i} className="flex justify-between items-center px-6 py-5 bg-white/5 border border-white/5 rounded-2xl group-hover:bg-white/10 transition-colors">
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</span>
                              <span className={`text-[10px] font-black uppercase tracking-widest ${stat.color}`}>{stat.value}</span>
                           </div>
                        ))}
                     </div>
                     <div className="mt-14 pt-10 border-t border-white/5">
                        <Button variant="secondary" className="w-full h-20 rounded-[2.5rem] bg-white text-slate-950 font-[950] uppercase text-[10px] tracking-[0.2em] shadow-2xl border-none hover:bg-slate-100 transition-all gap-4">
                           <Globe size={18} /> Global Relay Docs
                        </Button>
                     </div>
                  </div>
               </Card>

               <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm flex flex-col items-center justify-center text-center group overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-45 pointer-events-none text-slate-900">
                     <ShieldCheck size={100} />
                  </div>
                  <div className="size-20 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-200 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform">
                     <ShieldCheck size={40} />
                  </div>
                  <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-4 relative z-10">Integrity Check</h4>
                  <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-8 relative z-10">"All outbound dispatches are cryptographically signed to ensure total zero-spoofing reliability across all ISP nodes."</p>
                  <div className="flex items-center gap-3 relative z-10">
                     <div className="size-2.5 rounded-full bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">DKIM / SPF Rigid</span>
                  </div>
               </Card>

               <Card className="p-10 bg-slate-50 border-2 border-slate-50 rounded-[3.5rem] flex flex-col items-center justify-center text-center group">
                  <div className="flex items-center gap-4 mb-4">
                     <Layout size={24} className="text-primary" />
                     <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">Dynamic Templates</h4>
                  </div>
                  <p className="text-[11px] text-textMuted font-medium italic leading-relaxed px-8 mb-8">"Neural templates utilize Liquid syntax for high-fidelity lead personalization."</p>
                  <button className="text-[10px] font-black text-primary uppercase tracking-[0.2em] hover:underline flex items-center gap-2 group/btn">Manage Library <ArrowUpRight size={14} className="group-hover/btn:translate-x-1 transition-transform" /></button>
               </Card>
            </div>
         </div>

         <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="p-0 border-none bg-transparent w-full max-w-xl">
            <div className="bg-white border-none p-16 rounded-[5rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,0.3)] relative overflow-hidden animate-in zoom-in-95 duration-300">
               <div className="flex justify-between items-start mb-16 relative z-10">
                  <div>
                     <h2 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-6">Initialize <br />Relay Stream.</h2>
                     <p className="text-textMuted font-medium text-sm italic">Provision a new automated communication node triggered by high-fidelity neural events.</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-slate-900 transition-colors p-4 hover:bg-slate-50 rounded-[1.5rem]"><X size={36} /></button>
               </div>
               <div className="space-y-12 relative z-10">
                  <div className="p-10 bg-slate-50 border-2 border-slate-50 rounded-[3.5rem] group hover:bg-white hover:border-primary/20 hover:shadow-2xl transition-all duration-500">
                     <div className="flex items-center gap-5 mb-6">
                        <div className="size-16 bg-white rounded-3xl flex items-center justify-center text-primary shadow-xl border border-primary/5 group-hover:rotate-12 transition-transform duration-500"><Zap size={32} fill="currentColor" /></div>
                        <div>
                           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-1 block">Trigger Protocol</span>
                           <h4 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Event-Driven Dispach</h4>
                        </div>
                     </div>
                     <p className="text-xs text-slate-500 font-medium leading-relaxed italic">"Relay streams are dispatched in sub-50ms following a neural event (e.g., lead qualification or support resolution)."</p>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-4">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3">Event Signature</label>
                        <select className="w-full bg-slate-100 border-none rounded-2xl px-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none shadow-inner">
                           <option>lead.qualified</option>
                           <option>call.completed</option>
                           <option>billing.failed</option>
                        </select>
                     </div>
                     <div className="space-y-4">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3">Relay Profile</label>
                        <select className="w-full bg-slate-100 border-none rounded-2xl px-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none shadow-inner">
                           <option>Marketing Core</option>
                           <option>Transactional</option>
                        </select>
                     </div>
                  </div>

                  <div className="flex gap-6 pt-6">
                     <Button variant="secondary" className="flex-1 h-22 rounded-[3rem] bg-white border-2 border-slate-100 text-slate-400 font-[950] uppercase text-[10px] tracking-widest font-[950] h-20" onClick={() => setIsModalOpen(false)}>Abort Stream</Button>
                     <Button className="flex-1 h-22 rounded-[3rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.3em] shadow-2xl shadow-primary/20 border-none gap-4 hover:scale-[1.02] transition-transform h-20" onClick={() => setIsModalOpen(false)}>
                        <Send size={24} /> Establish Link
                     </Button>
                  </div>
               </div>
            </div>
         </Modal>
      </div>
   );
};

export default EmailAutomations;
