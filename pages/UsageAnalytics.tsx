import React, { useMemo, useEffect } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { Calendar, Zap, Activity, Clock, Shield, Globe, Cpu, ArrowUp, ArrowDown } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchUsageHistory } from '../store/slices';
import { motion } from 'framer-motion';

const UsageAnalytics = () => {
   const navigate = useNavigate();
   const dispatch = useDispatch<AppDispatch>();
   const usage = useSelector((state: RootState) => state.usage) as any; // Cast to any to access history if typescript definitions lag
   const history = usage.history || [];

   useEffect(() => {
      dispatch(fetchUsageHistory());
   }, [dispatch]);

   const usageData = useMemo(() => {
      if (history.length > 0) {
         return history.map((h: any) => ({
            name: new Date(h.date).toLocaleDateString('en-US', { weekday: 'short' }),
            value: h.count,
            latency: h.latency
         }));
      }
      // Fallback if empty (should not happen with service generation)
      return [
         { name: 'Mon', value: 400, latency: 145 },
         { name: 'Tue', value: 300, latency: 138 },
         { name: 'Wed', value: 550, latency: 152 },
         { name: 'Thu', value: 450, latency: 168 },
         { name: 'Fri', value: 600, latency: 155 },
         { name: 'Sat', value: 200, latency: 142 },
         { name: 'Sun', value: 150, latency: 142 },
      ];
   }, [history]);

   const percentageUsed = Math.round((usage.callsCount / usage.limit) * 100);

   return (
      <div className="space-y-8 animate-in fade-in duration-500 pb-32">
         <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Resource Consumption Ledger</p>
               <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Inference <br />Analytics.</h1>
               <p className="text-lg text-textMuted max-w-xl font-medium">Real-time monitoring of your neural vocalization substrate and cognitive compute load.</p>
            </div>
            <div className="flex gap-4">
               <Button variant="secondary" className="px-6 h-14 bg-white border-2 border-slate-100 rounded-2xl font-black uppercase text-[10px] tracking-widest text-slate-400 hover:text-slate-900 transition-all">
                  <Calendar size={16} className="mr-2" /> Temporal Filter
               </Button>
               <Button
                  className="px-10 h-14 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl"
                  onClick={() => navigate('/app/upgrade')}
               >
                  <Zap size={16} fill="currentColor" /> Scale Infrastructure
               </Button>
            </div>
         </header>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm hover:border-primary/20 transition-all group overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity">
                     <Activity size={100} className="text-primary" />
                  </div>
                  <div className="flex justify-between items-start mb-10 relative z-10">
                     <div className="size-16 bg-primary/5 rounded-[1.5rem] flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                        <Activity size={28} />
                     </div>
                     <Badge variant="success" className="bg-success/10 border-none text-success font-black text-[9px] uppercase tracking-widest px-3 py-1">+12.4%</Badge>
                  </div>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2 relative z-10">Total Invocations</p>
                  <h3 className="text-5xl font-[950] text-slate-900 tracking-tighter relative z-10">{usage.callsCount.toLocaleString()}</h3>
               </Card>
            </motion.div>

            <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm hover:border-success/20 transition-all group overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity">
                     <Clock size={100} className="text-success" />
                  </div>
                  <div className="flex justify-between items-start mb-10 relative z-10">
                     <div className="size-16 bg-success/5 rounded-[2rem] flex items-center justify-center text-success group-hover:bg-success group-hover:text-white transition-all duration-500 shadow-inner">
                        <Clock size={28} />
                     </div>
                     <Badge variant="success" className="bg-success/10 border-none text-success font-black text-[9px] uppercase tracking-widest px-3 py-1">-15ms</Badge>
                  </div>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2 relative z-10">Avg. Latency</p>
                  <h3 className="text-5xl font-[950] text-slate-900 tracking-tighter relative z-10">142ms</h3>
               </Card>
            </motion.div>

            <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }} className="md:col-span-2">
               <Card className="p-12 bg-slate-900 border-none rounded-[4rem] text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center gap-12 group">
                  <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
                  <div className="relative z-10 flex-1 w-full">
                     <div className="flex items-center gap-3 mb-10">
                        <div className="size-2 rounded-full bg-primary animate-pulse" />
                        <p className="text-primary text-[10px] font-black uppercase tracking-[0.4em]">Active Substrate Capacity</p>
                     </div>
                     <div className="flex justify-between items-end mb-6">
                        <h3 className="text-6xl font-[950] tracking-tighter">{percentageUsed}%</h3>
                        <div className="text-right">
                           <span className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Inference Budget</span>
                           <span className="text-xl font-black text-white tracking-widest font-mono">{usage.callsCount} / {usage.limit}</span>
                        </div>
                     </div>
                     <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-1">
                        <motion.div
                           initial={{ width: 0 }}
                           animate={{ width: `${percentageUsed}%` }}
                           transition={{ duration: 1.5, ease: "easeOut" }}
                           className="h-full bg-primary shadow-[0_0_20px_rgba(99,102,241,0.8)] rounded-full relative"
                        >
                           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                        </motion.div>
                     </div>
                  </div>
                  <div className="relative z-10 hidden lg:block">
                     <div className="size-32 rounded-full border-8 border-white/5 flex items-center justify-center p-4 relative">
                        <svg className="absolute inset-0 size-full -rotate-90">
                           <circle cx="64" cy="64" r="56" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-white/5" />
                           <motion.circle
                              cx="64" cy="64" r="56"
                              fill="transparent"
                              stroke="var(--primary)"
                              strokeWidth="8"
                              strokeDasharray={351.8}
                              initial={{ strokeDashoffset: 351.8 }}
                              animate={{ strokeDashoffset: 351.8 - (351.8 * percentageUsed / 100) }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                              strokeLinecap="round"
                           />
                        </svg>
                        <Cpu size={32} className="text-primary opacity-50" />
                     </div>
                  </div>
               </Card>
            </motion.div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12">
                  <Globe size={180} className="text-slate-900" />
               </div>
               <div className="flex items-center justify-between mb-16 relative z-10">
                  <div>
                     <h3 className="font-[950] text-2xl text-slate-900 tracking-tighter uppercase leading-none">Inference Load <br />Pulse.</h3>
                     <p className="text-xs text-textMuted font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary animate-ping" /> Real-time Cognitive Telemetry
                     </p>
                  </div>
                  <div className="flex gap-2">
                     {['Count', 'Latency'].map(label => (
                        <button key={label} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${label === 'Count' ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-900/10' : 'bg-white border-slate-100 text-slate-400 hover:text-slate-900'}`}>{label}</button>
                     ))}
                  </div>
               </div>

               <div className="h-[450px] w-full relative z-10">
                  <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={usageData}>
                        <defs>
                           <linearGradient id="usagePulse" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                           </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                           dataKey="name"
                           stroke="#94a3b8"
                           fontSize={10}
                           tickLine={false}
                           axisLine={false}
                           dy={15}
                           fontWeight="900"
                           style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}
                        />
                        <YAxis
                           stroke="#94a3b8"
                           fontSize={10}
                           tickLine={false}
                           axisLine={false}
                           dx={-15}
                           fontWeight="900"
                        />
                        <Tooltip
                           contentStyle={{
                              backgroundColor: '#ffffff',
                              border: 'none',
                              borderRadius: '24px',
                              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
                              padding: '16px'
                           }}
                           itemStyle={{ color: '#0f172a', fontWeight: '900', fontSize: '12px' }}
                           labelStyle={{ color: '#6366f1', fontWeight: '900', fontSize: '10px', textTransform: 'uppercase', marginBottom: '4px' }}
                        />
                        <Area
                           type="monotone"
                           dataKey="value"
                           stroke="#6366f1"
                           strokeWidth={5}
                           fillOpacity={1}
                           fill="url(#usagePulse)"
                           dot={{ stroke: '#6366f1', strokeWidth: 3, fill: '#ffffff', r: 5 }}
                           activeDot={{ r: 8, strokeWidth: 0, fill: '#6366f1' }}
                           animationDuration={2000}
                        />
                     </AreaChart>
                  </ResponsiveContainer>
               </div>
            </Card>

            <div className="space-y-8">
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10">Compliance Integrity</h4>
                  <div className="space-y-10">
                     <div className="flex items-start gap-4">
                        <div className="p-2.5 bg-success/10 rounded-xl text-success"><Shield size={20} /></div>
                        <div>
                           <p className="text-xs font-black text-slate-900 uppercase tracking-tight">Zero-Knowledge Vault</p>
                           <p className="text-[10px] text-textMuted font-medium uppercase tracking-widest mt-1">AES-256 Symmetric Encryption</p>
                        </div>
                     </div>
                     <div className="flex items-start gap-4">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary"><Shield size={20} /></div>
                        <div>
                           <p className="text-xs font-black text-slate-900 uppercase tracking-tight">GDPR Substrate</p>
                           <p className="text-[10px] text-textMuted font-medium uppercase tracking-widest mt-1">E8 Compliance Protocols Verified</p>
                        </div>
                     </div>
                  </div>
                  <div className="mt-12 pt-8 border-t border-slate-50 flex items-center justify-between">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trust Index</span>
                     <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(i => <div key={i} className="size-1.5 rounded-full bg-success" />)}
                     </div>
                  </div>
               </Card>

               <Card className="p-12 bg-slate-900 border-none rounded-[4rem] text-white shadow-2xl relative overflow-hidden flex-1 flex flex-col justify-center text-center">
                  <div className="absolute top-0 left-0 p-8 opacity-5">
                     <Zap size={100} fill="currentColor" />
                  </div>
                  <h3 className="text-2xl font-[950] tracking-tighter uppercase mb-2 relative z-10 leading-none">Optimal <br />Performance.</h3>
                  <p className="text-slate-400 text-xs font-medium mb-10 relative z-10">Infrastructure is operating at peak neural efficiency.</p>
                  <Button className="w-full h-16 rounded-2xl bg-white text-slate-900 font-black uppercase text-[10px] tracking-widest border-none hover:scale-105 transition-transform relative z-10 shadow-2xl">
                     Inspect Clusters <ArrowUp size={16} className="ml-2 rotate-45" />
                  </Button>
               </Card>
            </div>
         </div>
      </div>
   );
};

export default UsageAnalytics;
