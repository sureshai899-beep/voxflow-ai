import React, { useEffect, useState } from 'react';
import { Card, Button, Toggle, Badge, PageLoader } from '../components/ui';
import { CheckCircle2, Eye, EyeOff, Search, Terminal, MessageSquare, Zap, Clock, ShieldCheck, Mail, Send, ChevronRight, Settings, History, Plus, RefreshCw, Smartphone, Globe, Signal, ArrowUpRight, Shield, Layers, X, Lock } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchSMSHistory, sendSMS, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const SMSIntegration = () => {
   const dispatch = useDispatch<AppDispatch>();
   const { sms } = useSelector((state: RootState) => state.messaging);
   const [activeTab, setActiveTab] = useState('Gateway Settings');
   const [isLoading, setIsLoading] = useState(false);
   const [showToken, setShowToken] = useState(false);
   const [isSyncing, setIsSyncing] = useState(false);

   useEffect(() => {
      if (activeTab === 'Delivery Matrix') {
         setIsLoading(true);
         dispatch(fetchSMSHistory()).finally(() => setIsLoading(false));
      }
   }, [activeTab, dispatch]);

   const handleSync = () => {
      setIsSyncing(true);
      setTimeout(() => {
         if (activeTab === 'Delivery Matrix') dispatch(fetchSMSHistory());
         setIsSyncing(false);
      }, 2000);
   };

   return (
      <div className="space-y-12 animate-in fade-in duration-500 pb-32">
         <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Proprietary Messaging Substrate</p>
               <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">SMS Matrix <br />Gateway.</h1>
               <p className="text-lg text-textMuted max-w-xl font-medium">Configure high-throughput cellular gateways and track autonomous outbound messaging streams across global networks.</p>
            </div>
            <div className="flex gap-4">
               <Button
                  className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
               >
                  <Plus size={20} /> Provision Node
               </Button>
               <Button
                  className="px-8 h-16 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
                  onClick={handleSync}
                  isLoading={isSyncing}
               >
                  <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} /> Sync Matrix
               </Button>
            </div>
         </header>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-3 space-y-4">
               {[
                  { id: 'Gateway Settings', icon: Smartphone, label: 'Substrate Config' },
                  { id: 'Automated Rules', icon: MessageSquare, label: 'Inbound Logic' },
                  { id: 'Delivery Matrix', icon: History, label: 'Signal Logs' }
               ].map(t => (
                  <button
                     key={t.id}
                     onClick={() => setActiveTab(t.id)}
                     className={`w-full flex items-center justify-between px-8 py-6 rounded-[2.5rem] border-2 transition-all group ${activeTab === t.id ? 'bg-white border-primary/20 text-primary shadow-2xl translate-x-2' : 'bg-slate-50 border-slate-50 text-slate-400 hover:border-slate-200 hover:bg-white hover:translate-x-1'}`}
                  >
                     <div className="flex items-center gap-5">
                        <div className={`p-3 rounded-2xl transition-all ${activeTab === t.id ? 'bg-primary text-white' : 'bg-white shadow-sm'}`}>
                           <t.icon size={20} />
                        </div>
                        <div className="text-left">
                           <p className="font-[950] uppercase text-[10px] tracking-widest leading-none mb-1.5">{t.id}</p>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic leading-none">{t.label}</p>
                        </div>
                     </div>
                     <ChevronRight size={18} className={`transition-transform duration-500 ${activeTab === t.id ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0'}`} />
                  </button>
               ))}

               <Card className="mt-12 p-8 bg-slate-950 border-none rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                  <div className="relative z-10 flex flex-col items-center text-center">
                     <div className="size-20 bg-white rounded-[2rem] flex items-center justify-center shadow-2xl group hover:scale-110 transition-all duration-700 mb-8 p-4">
                        <img src="https://cdn.worldvectorlogo.com/logos/twilio.svg" alt="Twilio" className="w-full h-auto grayscale-0" />
                     </div>
                     <p className="text-primary text-[11px] font-[950] uppercase tracking-[0.4em] mb-4">Core Bridge</p>
                     <div className="flex items-center gap-3 mb-8">
                        <div className="size-2.5 rounded-full bg-success animate-pulse shadow-[0_0_15px_rgba(16,185,129,1)]" />
                        <h2 className="text-2xl font-[950] text-white uppercase tracking-tighter leading-none whitespace-nowrap">Twilio Active</h2>
                     </div>
                     <div className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-500">
                        <span>Latency Delta</span>
                        <span className="text-white">42ms</span>
                     </div>
                  </div>
               </Card>
            </div>

            <div className="lg:col-span-9">
               <AnimatePresence mode="wait">
                  {activeTab === 'Gateway Settings' && (
                     <motion.div
                        key="settings"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-10"
                     >
                        <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4.5rem] shadow-sm relative overflow-hidden group">
                           <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 pointer-events-none text-slate-900">
                              <Shield size={180} />
                           </div>
                           <div className="flex items-center gap-5 mb-14 px-4">
                              <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner border border-slate-50"><ShieldCheck size={22} /></div>
                              <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">API Credential Ledger</h3>
                           </div>

                           <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                              <div className="space-y-6">
                                 <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3">Account Security Identifier (SID)</label>
                                 <div className="relative group/input">
                                    <input type="text" defaultValue="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-10 py-7 text-slate-900 font-[950] focus:border-primary/20 outline-none transition-all shadow-inner focus:bg-white" />
                                    <Lock className="absolute right-8 top-1/2 -translate-y-1/2 text-success opacity-40 group-focus-within/input:opacity-100 transition-opacity" size={20} />
                                 </div>
                              </div>
                              <div className="space-y-6">
                                 <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3">Cryptographic Auth Secret</label>
                                 <div className="relative group/input">
                                    <input type={showToken ? "text" : "password"} defaultValue="dummytoken1234567890123456" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-10 py-7 text-slate-900 font-mono font-black focus:border-primary/20 outline-none transition-all shadow-inner focus:bg-white" />
                                    <button
                                       onClick={() => setShowToken(!showToken)}
                                       className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors cursor-pointer p-2"
                                    >
                                       {showToken ? <EyeOff size={22} /> : <Eye size={22} />}
                                    </button>
                                 </div>
                              </div>
                           </div>
                        </Card>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                           <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
                              <div className="flex items-center gap-5 mb-12 px-4">
                                 <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner border border-slate-50"><Smartphone size={22} /></div>
                                 <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Provisioned Endpoint</h3>
                              </div>
                              <div className="space-y-6">
                                 <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3">Primary Node Cellular Number</label>
                                 <div className="relative">
                                    <Signal className="absolute left-8 top-1/2 -translate-y-1/2 text-primary" size={20} />
                                    <input type="text" defaultValue="+15017122661" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] pl-20 pr-8 py-7 text-slate-900 font-mono font-[950] text-xl tracking-tighter focus:border-primary/20 outline-none transition-all shadow-inner focus:bg-white" />
                                 </div>
                                 <div className="flex items-center gap-4 px-6 py-4 bg-success/5 border border-success/10 rounded-2xl">
                                    <div className="size-2 rounded-full bg-success animate-pulse" />
                                    <p className="text-[9px] font-black text-success uppercase tracking-widest">Global Roaming Matrix Active</p>
                                 </div>
                              </div>
                           </Card>

                           <Card className="p-12 bg-slate-950 border-none rounded-[4rem] text-white shadow-2xl relative overflow-hidden group flex flex-col justify-center">
                              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                              <div className="flex items-center justify-between relative z-10 mb-8">
                                 <div className="p-4 bg-white/5 rounded-[1.5rem] border border-white/5 text-primary"><RefreshCw size={28} /></div>
                                 <Toggle enabled={true} onChange={() => { }} />
                              </div>
                              <h4 className="text-2xl font-[950] text-white uppercase tracking-tighter leading-none mb-4 relative z-10">Bidirectional <br />Signal Stream.</h4>
                              <p className="text-xs text-slate-500 font-medium italic leading-relaxed relative z-10">"Enable the ingress logic bridge to process incoming cellular packets through the neural inference engine."</p>
                           </Card>
                        </div>

                        <div className="flex justify-end pt-4 gap-4">
                           <Button
                              variant='secondary'
                              className="h-22 px-10 border-2 border-slate-100 rounded-[3rem] font-[950] uppercase text-sm tracking-[0.3em] bg-white hover:bg-slate-50 text-slate-400 hover:text-primary gap-4"
                              onClick={() => {
                                 dispatch(sendSMS({ to: '+15550009999', body: 'Test Signal: Latency Check' }));
                                 dispatch(addNotification({ message: 'Test signal dispatched to grid.', type: 'success' }));
                              }}
                           >
                              <Send size={20} /> Test Signal
                           </Button>
                           <Button
                              className="h-22 px-20 border-none rounded-[3rem] font-[950] uppercase text-sm tracking-[0.3em] shadow-[0_25px_60px_-15px_rgba(99,102,241,0.5)] bg-primary hover:bg-primaryHover text-white gap-4 hover:scale-[1.02] transition-transform"
                              onClick={() => {
                                 dispatch(addNotification({ message: 'Provisioning request initiated...', type: 'info' }));
                              }}
                           >
                              <RefreshCw size={24} /> Commit Matrix Hub
                           </Button>
                        </div>
                     </motion.div>
                  )}

                  {activeTab === 'Delivery Matrix' && (
                     <motion.div
                        key="logs"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-8"
                     >
                        {isLoading ? <PageLoader /> : (
                           <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4.5rem] shadow-sm relative group">
                              <div className="px-12 py-10 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row items-center justify-between gap-10">
                                 <div className="flex items-center gap-5">
                                    <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner border border-slate-50"><History size={20} /></div>
                                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Cellular Transmission Ledger</h3>
                                 </div>
                                 <div className="relative w-full md:w-80 group/search">
                                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/search:text-primary transition-colors" size={18} />
                                    <input type="text" placeholder="Query signal packets..." className="w-full bg-white border-2 border-slate-100 rounded-2xl pl-16 pr-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:border-primary/20 shadow-sm" />
                                 </div>
                              </div>

                              <div className="overflow-x-auto">
                                 <table className="w-full text-left">
                                    <thead className="bg-white text-slate-400 text-[9px] font-black uppercase tracking-[0.4em] border-b border-slate-50">
                                       <tr>
                                          <th className="px-12 py-6">Signal Vector Time</th>
                                          <th className="px-6 py-6">Target Identity</th>
                                          <th className="px-6 py-6">Signal Payload Isotope</th>
                                          <th className="px-12 py-6 text-right">Integrity</th>
                                       </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                       {sms.map((log, i) => (
                                          <motion.tr
                                             key={log.id}
                                             initial={{ opacity: 0, x: -10 }}
                                             animate={{ opacity: 1, x: 0 }}
                                             transition={{ delay: i * 0.05 }}
                                             className="hover:bg-slate-50/80 transition-colors group/row"
                                          >
                                             <td className="px-12 py-8 text-[11px] text-slate-400 font-black uppercase tracking-tighter">
                                                <div className="flex items-center gap-4">
                                                   <div className="size-10 bg-white border-2 border-slate-50 rounded-xl flex items-center justify-center text-slate-200 group-hover/row:text-primary group-hover/row:border-primary/20 transition-all shadow-sm">
                                                      <Clock size={16} />
                                                   </div>
                                                   <div>
                                                      <span className="text-slate-900 block">{new Date(log.created_at).toLocaleString().split(',')[0]}</span>
                                                      <span className="text-[9px] text-slate-400 italic">{new Date(log.created_at).toLocaleString().split(',')[1]}</span>
                                                   </div>
                                                </div>
                                             </td>
                                             <td className="px-6 py-8 text-base font-mono font-black text-primary tracking-tighter italic">{log.to_number}</td>
                                             <td className="px-6 py-8">
                                                <div className="max-w-md group-hover/row:translate-x-2 transition-transform duration-500">
                                                   <p className="font-bold italic text-sm text-slate-600 truncate leading-relaxed">"{log.body}"</p>
                                                </div>
                                             </td>
                                             <td className="px-12 py-8 text-right">
                                                <Badge variant={log.status === 'delivered' ? 'success' : 'warning'} className="border-none font-[950] text-[9px] uppercase tracking-[0.2em] px-6 py-2 shadow-2xl rounded-xl">
                                                   {log.status}
                                                </Badge>
                                             </td>
                                          </motion.tr>
                                       ))}
                                       {sms.length === 0 && (
                                          <tr>
                                             <td colSpan={4} className="py-64 text-center">
                                                <div className="flex flex-col items-center gap-10 opacity-20">
                                                   <Signal size={120} className="text-slate-900" />
                                                   <p className="font-[950] uppercase tracking-[0.5em] text-sm italic">Zero Active Cellular Packets Detected in Substrate.</p>
                                                </div>
                                             </td>
                                          </tr>
                                       )}
                                    </tbody>
                                 </table>
                              </div>
                              <div className="px-12 py-10 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                 <div className="flex items-center gap-10">
                                    <div className="flex items-center gap-3"><ShieldCheck size={18} className="text-success" /> End-to-End Encryption Protcols Active</div>
                                    <div className="flex items-center gap-3"><Globe size={18} className="text-primary" /> Global Ingress Hubs Online</div>
                                 </div>
                                 <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
                                    <div className="size-2.5 rounded-full bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,.5)]" />
                                    Substrate: Optimal Flow
                                 </div>
                              </div>
                           </Card>
                        )}
                     </motion.div>
                  )}

                  {activeTab === 'Automated Rules' && (
                     <motion.div
                        key="rules"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-32 bg-white border-4 border-dashed border-slate-100 rounded-[5rem] text-center flex flex-col items-center justify-center shadow-inner group"
                     >
                        <div className="size-32 bg-slate-50 rounded-[3rem] flex items-center justify-center text-slate-200 mb-12 shadow-2xl border-4 border-white group-hover:scale-110 transition-transform duration-700">
                           <Layers size={80} strokeWidth={1} />
                        </div>
                        <h3 className="font-[950] text-4xl text-slate-900 uppercase tracking-tighter mb-6 leading-none whitespace-nowrap">Logic Matrix <br />Unprovisioned.</h3>
                        <p className="text-textMuted text-xl max-w-sm font-medium italic leading-relaxed px-8 mb-16">"Auto-response heuristics require a provisioned cellular node to enable inbound signal parsing."</p>
                        <Button className="h-20 px-16 rounded-[2.5rem] bg-slate-950 text-white font-[950] uppercase text-xs tracking-[0.3em] border-none hover:scale-105 transition-transform shadow-2xl shadow-slate-950/20 gap-4">
                           Provision Logic Node <ArrowUpRight size={24} />
                        </Button>
                     </motion.div>
                  )}
               </AnimatePresence>
            </div>
         </div>
      </div>
   );
};

export default SMSIntegration;
