import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Badge, PageLoader } from '../components/ui';
import { Download, Filter, TrendingUp, Users, Target, ChevronRight, Zap, ArrowDown, Activity, Layers } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchCalls } from '../store/slices';
import { exportToCSV } from '../utils/export';
import { motion, AnimatePresence } from 'framer-motion';

const FunnelAnalytics = () => {
   const dispatch = useDispatch<AppDispatch>();
   const { ids, entities } = useSelector((state: RootState) => state.calls);
   const [isLoading, setIsLoading] = useState(true);
   const [filters, setFilters] = useState({
      date: 'Last 30 Days',
      source: 'All Sources',
      agent: 'All Agents'
   });

   useEffect(() => {
      const init = async () => {
         setIsLoading(true);
         try {
            await dispatch(fetchCalls()).unwrap();
         } finally {
            setIsLoading(false);
         }
      };
      init();
   }, [dispatch]);

   const calls = useMemo(() => ids.map(id => entities[id]), [ids, entities]);

   const stats = useMemo(() => {
      const total = calls.length || 0;
      const completed = calls.filter(c => c?.status === 'Completed').length;
      const positive = calls.filter(c => c?.sentiment === 'Positive').length;
      const conversionRate = total > 0 ? ((completed / total) * 100).toFixed(1) : '0';

      return { total, completed, positive, conversionRate };
   }, [calls]);

   const handleExport = () => {
      exportToCSV(calls, 'voxassist_funnel_analytics');
   };

   if (isLoading) return <PageLoader />;

   return (
      <div className="space-y-12 animate-in fade-in duration-500 pb-32">
         <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Conversion Telemetry</p>
               <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Inference <br />Funnel.</h1>
               <p className="text-lg text-textMuted max-w-xl font-medium">Quantify the cognitive efficiency and neural conversion rates of your autonomous agent stack.</p>
            </div>
            <div className="flex gap-4">
               <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 shadow-inner w-fit">
                  <select
                     className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest outline-none text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors"
                     value={filters.date}
                     onChange={(e) => setFilters(prev => ({ ...prev, date: e.target.value }))}
                  >
                     <option>Last 30 Days</option>
                     <option>Last 90 Days</option>
                     <option>This Year</option>
                  </select>
                  <Button variant="secondary" className="bg-white border-slate-200 rounded-xl font-black uppercase text-[10px] tracking-widest px-6 shadow-sm">Apply Sync</Button>
               </div>
               <Button
                  className="gap-3 font-black uppercase text-[10px] tracking-widest px-10 h-14 rounded-2xl bg-slate-900 border-none hover:bg-black text-white shadow-xl shadow-slate-900/10"
                  onClick={handleExport}
               >
                  <Download size={18} /> Export Protocol
               </Button>
            </div>
         </header>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 p-8 opacity-0 group-hover:opacity-5 transition-opacity rotate-12">
                     <Users size={120} className="text-primary" />
                  </div>
                  <div className="flex justify-between items-start mb-10 relative z-10">
                     <div className="p-4 bg-primary/5 rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500"><Users size={28} /></div>
                     <Badge variant="success" className="bg-success/10 border-none font-black text-[9px] px-3 py-1.5 tracking-widest">+5.1% Flow</Badge>
                  </div>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2 relative z-10">Substrate Ingress</p>
                  <h3 className="text-5xl font-[950] text-slate-900 tracking-tighter relative z-10">{stats.total.toLocaleString()}</h3>
               </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 p-8 opacity-0 group-hover:opacity-5 transition-opacity rotate-12">
                     <Target size={120} className="text-warning" />
                  </div>
                  <div className="flex justify-between items-start mb-10 relative z-10">
                     <div className="p-4 bg-warning/5 rounded-2xl text-warning group-hover:bg-warning group-hover:text-white transition-all duration-500"><Target size={28} /></div>
                     <Badge variant="warning" className="bg-warning/10 border-none font-black text-[9px] px-3 py-1.5 tracking-widest">-1.2% Drift</Badge>
                  </div>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2 relative z-10">Resolution Yield</p>
                  <h3 className="text-5xl font-[950] text-slate-900 tracking-tighter relative z-10">{stats.conversionRate}%</h3>
               </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 p-8 opacity-0 group-hover:opacity-5 transition-opacity rotate-12">
                     <TrendingUp size={120} className="text-success" />
                  </div>
                  <div className="flex justify-between items-start mb-10 relative z-10">
                     <div className="p-4 bg-success/5 rounded-2xl text-success group-hover:bg-success group-hover:text-white transition-all duration-500"><TrendingUp size={28} /></div>
                     <Badge variant="neutral" className="bg-slate-50 border-none font-black text-[9px] px-4 py-1.5 tracking-widest text-slate-400 uppercase">Stable Buffer</Badge>
                  </div>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2 relative z-10">Positive Sentiment</p>
                  <h3 className="text-5xl font-[950] text-slate-900 tracking-tighter relative z-10">{stats.positive.toLocaleString()}</h3>
               </Card>
            </motion.div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <Card className="lg:col-span-3 p-16 bg-slate-950 border-none rounded-[4rem] shadow-2xl relative overflow-hidden group min-h-[600px] flex flex-col justify-center">
               <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
               <div className="absolute top-0 right-0 p-16 opacity-5 rotate-12 scale-150">
                  <Layers size={300} className="text-primary" />
               </div>

               <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.5em] mb-20 text-center relative z-10">Cognitive Handshake Stream</h3>

               <div className="space-y-4 max-w-xl mx-auto relative z-10 w-full">
                  {/* Stage 1: Ingress */}
                  <motion.div
                     initial={{ x: -50, opacity: 0 }}
                     whileInView={{ x: 0, opacity: 1 }}
                     viewport={{ once: true }}
                     transition={{ duration: 0.6 }}
                     className="h-24 bg-primary rounded-3xl relative flex items-center justify-between px-12 shadow-[0_20px_40px_rgba(99,102,241,0.3)] w-full border border-white/10"
                  >
                     <div className="flex items-center gap-6">
                        <div className="size-12 bg-white/20 rounded-2xl flex items-center justify-center text-white"><ArrowDown size={24} /></div>
                        <div>
                           <h4 className="font-black text-white text-xl uppercase tracking-tight leading-none">Substrate Ingress</h4>
                           <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">{stats.total} Active Nodes</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <span className="font-black text-white text-3xl tracking-tighter leading-none">100%</span>
                        <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Base Ledger</p>
                     </div>
                  </motion.div>

                  <div className="flex justify-center -my-2 opacity-20">
                     <ChevronRight size={24} className="rotate-90 text-primary" />
                  </div>

                  {/* Stage 2: Processing */}
                  <motion.div
                     initial={{ x: -50, opacity: 0 }}
                     whileInView={{ x: 0, opacity: 1 }}
                     viewport={{ once: true }}
                     transition={{ duration: 0.6, delay: 0.2 }}
                     className="h-24 bg-primary/80 rounded-3xl relative flex items-center justify-between px-12 shadow-xl border border-white/5 w-[92%] mx-auto"
                  >
                     <div className="flex items-center gap-6">
                        <div className="size-12 bg-white/10 rounded-2xl flex items-center justify-center text-white"><Activity size={24} className="animate-pulse" /></div>
                        <div>
                           <h4 className="font-black text-white text-xl uppercase tracking-tight leading-none">Neural Processing</h4>
                           <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">{Math.round(stats.total * 0.82)} Inference States</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <span className="font-black text-white text-3xl tracking-tighter leading-none">82%</span>
                        <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Active Inference</p>
                     </div>
                  </motion.div>

                  <div className="flex justify-center -my-2 opacity-20">
                     <ChevronRight size={24} className="rotate-90 text-primary" />
                  </div>

                  {/* Stage 3: Sink */}
                  <motion.div
                     initial={{ x: -50, opacity: 0 }}
                     whileInView={{ x: 0, opacity: 1 }}
                     viewport={{ once: true }}
                     transition={{ duration: 0.6, delay: 0.4 }}
                     className="h-24 bg-primary/60 rounded-3xl relative flex items-center justify-between px-12 shadow-lg border border-white/5 w-[84%] mx-auto"
                  >
                     <div className="flex items-center gap-6">
                        <div className="size-12 bg-white/10 rounded-2xl flex items-center justify-center text-white"><Zap size={24} fill="white" /></div>
                        <div>
                           <h4 className="font-black text-white text-xl uppercase tracking-tight leading-none">Resolute Sinks</h4>
                           <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-1">{stats.completed} Persistent Nodes</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <span className="font-black text-white text-3xl tracking-tighter leading-none">{stats.conversionRate}%</span>
                        <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Final Commit</p>
                     </div>
                  </motion.div>
               </div>

               <div className="mt-20 pt-12 border-t border-white/5 flex items-center justify-center gap-12 relative z-10">
                  <div className="text-center">
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Compute Latency</p>
                     <p className="text-xl font-black text-white">142ms</p>
                  </div>
                  <div className="text-center">
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Node Integrity</p>
                     <p className="text-xl font-black text-white">99.9%</p>
                  </div>
                  <div className="text-center">
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Fiscal Drift</p>
                     <p className="text-xl font-black text-success">-0.04%</p>
                  </div>
               </div>
            </Card>

            <div className="lg:col-span-2 space-y-8">
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm relative overflow-hidden group">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10">Real-time Inference Ledger</h3>
                  <div className="space-y-6">
                     {calls.slice(0, 5).map((call) => (
                        <div key={call?.id} className="flex items-center justify-between p-5 rounded-[2rem] bg-slate-50 border border-slate-100 hover:border-primary/20 hover:bg-white hover:shadow-xl transition-all group/item">
                           <div className="flex items-center gap-4">
                              <div className="p-3 bg-white rounded-2xl text-slate-300 group-hover/item:text-primary transition-colors shadow-inner">
                                 <Activity size={18} />
                              </div>
                              <div>
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">#{call?.id.slice(0, 8)}</p>
                                 <p className="text-xs font-black text-slate-900 uppercase mt-0.5">{call?.agent}</p>
                              </div>
                           </div>
                           <Badge variant={call?.sentiment === 'Positive' ? 'success' : call?.sentiment === 'Negative' ? 'error' : 'neutral'} className="font-black text-[9px] border-none px-4 py-1.5 uppercase">
                              {call?.sentiment}
                           </Badge>
                        </div>
                     ))}
                     {calls.length === 0 && (
                        <div className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-xs italic">Awaiting cognitive signals...</div>
                     )}
                  </div>
                  <Button variant="secondary" className="w-full mt-10 h-14 rounded-2xl bg-slate-50 border-slate-100 font-black uppercase text-[10px] tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
                     View Complete Ledger
                  </Button>
               </Card>

               <Card className="p-10 bg-slate-900 border-none rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group text-center">
                  <div className="absolute top-0 left-0 p-8 opacity-5">
                     <Target size={100} fill="currentColor" />
                  </div>
                  <h4 className="text-2xl font-[950] tracking-tighter uppercase mb-2 leading-none">Target <br />Resolution.</h4>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-10">Neural accuracy threshold: 94.2%</p>
                  <div className="flex items-center justify-center gap-3">
                     {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className={`size-3 rounded-full ${i <= 4 ? 'bg-primary shadow-[0_0_10px_rgba(99,102,241,0.6)]' : 'bg-white/10'}`} />
                     ))}
                  </div>
               </Card>
            </div>
         </div>
      </div>
   );
};

export default FunnelAnalytics;
