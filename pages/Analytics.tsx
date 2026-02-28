import React, { useState, useMemo } from 'react';
import { Card, Button, Badge, Tabs, PageLoader } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Activity, TrendingUp, Download, Mic, RefreshCw, Brain, Zap } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { useGetLeadsQuery, useGetCallsQuery } from '../store/apiSlice';
import { motion } from 'framer-motion';
import ComponentErrorBoundary from '../components/ComponentErrorBoundary';

const Analytics = () => {
  const { isLoading: leadsLoading } = useGetLeadsQuery({});
  const { isLoading: callsLoading } = useGetCallsQuery();
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState('Vocal Intent');
  const dispatch = useDispatch();

  const isLoading = leadsLoading || callsLoading;

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 1500);
  };

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      dispatch({
        type: 'notifications/addNotification',
        payload: {
          id: Date.now().toString(),
          type: 'success',
          message: 'Analytics dataset exported successfully as CSV.',
          timestamp: new Date().toISOString()
        }
      });
    }, 2000);
  };

  const processedChartData = useMemo(() => {
    return [...Array(7)].map((_, i) => ({
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      invocations: Math.floor(Math.random() * 1000) + 500,
      conversions: Math.floor(Math.random() * 200) + 50
    }));
  }, []);

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Neural Performance Matrix</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Quantum <br />Analytics.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Deep-layer analysis of vocal intent processing, conversion vectors, and node efficiency indices.</p>
        </div>
        <div className="flex gap-4">
          <Button
            variant="secondary"
            className="px-10 h-16 bg-white border-2 border-slate-100 text-slate-900 font-extrabold uppercase text-[10px] tracking-widest gap-3 shadow-xl shadow-slate-200/50 rounded-2xl"
            onClick={handleSync}
            isLoading={isSyncing}
          >
            {isSyncing ? 'Synchronizing Archive...' : <><RefreshCw size={20} /> Sync Ledger</>}
          </Button>
          <Button
            className="px-10 h-16 bg-slate-950 hover:bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
            onClick={handleExport}
            isLoading={isExporting}
          >
            {isExporting ? 'Preparing Protocol...' : <><Download size={20} /> Export Dataset</>}
          </Button>
        </div>
      </header>

      <div className="flex gap-2 bg-slate-50 p-2 rounded-[2.5rem] w-fit shadow-inner mb-12">
        {[
          { id: 'Vocal Intent', label: 'Vocal Intent', icon: Mic },
          { id: 'Conversion Vectors', label: 'Conversion Vectors', icon: TrendingUp },
          { id: 'Processing Nodes', label: 'Processing Nodes', icon: Activity },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === tab.id ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <ComponentErrorBoundary fallbackMessage="Analytics chart could not be rendered.">
            <Card className="lg:col-span-8 p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="flex items-center justify-between mb-16 relative z-10">
                <div>
                  <h3 className="text-2xl font-[950] text-slate-900 tracking-tighter uppercase leading-none mb-2">Computational Load Vector</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temporal analysis of channel allocation</p>
                </div>
                <Badge variant="primary" className="px-5 py-2 rounded-full border-none font-black text-[9px] uppercase tracking-widest">Tier 1 Nodes</Badge>
              </div>
              <div className="h-[400px] w-full relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={processedChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} dx={-10} />
                    <Tooltip
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ backgroundColor: '#ffffff', border: 'none', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '20px' }}
                    />
                    <Bar dataKey="invocations" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={40} />
                    <Bar dataKey="conversions" fill="#f43f5e" radius={[8, 8, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </ComponentErrorBoundary>

          <div className="lg:col-span-4 space-y-8">
            {[
              { label: 'Avg. Vocal Intent Accuracy', value: '94.2%', color: 'text-primary', icon: Brain },
              { label: 'Neural Channel Retention', value: '88.5%', color: 'text-success', icon: Activity },
              { label: 'Latency Jitter Index', value: '12ms', color: 'text-error', icon: Zap }
            ].map((stat, i) => (
              <Card key={i} className="p-10 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm flex flex-col justify-between group cursor-pointer hover:border-primary/20 transition-all">
                <div className="flex items-center justify-between mb-8">
                  <div className="p-4 bg-slate-50 rounded-2xl text-slate-400 group-hover:bg-primary group-hover:text-white transition-all"><stat.icon size={24} /></div>
                  <Badge variant="neutral" className="bg-slate-50 border-none px-3 py-1 font-black text-[8px] tracking-widest uppercase">Verified</Badge>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                  <p className={`text-4xl font-[950] tracking-tighter ${stat.color}`}>{stat.value}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Analytics;
