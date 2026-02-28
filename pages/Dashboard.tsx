
import React, { useState, useEffect } from 'react';
import { Card, Button, PageLoader, Modal } from '../components/ui.tsx';
import { Phone, Bot, Activity, Server, Zap, Mic, Radio, Headphones } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import LiveVoiceAgent from '../components/LiveVoiceAgent.tsx';
import Protect from '../components/RBACWrapper.tsx';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store.ts';
import { useGetLeadsQuery, useGetTicketsQuery, useGetCallsQuery } from '../store/apiSlice.ts';
import { OnboardingTour } from '../components/OnboardingTour.tsx';
import { motion } from 'framer-motion';
import ComponentErrorBoundary from '../components/ComponentErrorBoundary.tsx';
const MetricCard = React.memo(({ metric }: { metric: any }) => (
  <Card className="p-8 bg-white border-slate-100 rounded-[2.5rem] hover:shadow-xl transition-all duration-500 group shadow-sm">
    <div className="flex justify-between items-start mb-6">
      <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 group-hover:text-primary group-hover:bg-primary/5 transition-all">
        <metric.icon size={24} />
      </div>
      <div className={`text-[10px] font-black px-2.5 py-1 rounded-lg ${metric.trend === 'up' ? 'text-success bg-success/5' : 'text-primary bg-primary/5'}`}>
        {metric.trend === 'up' ? '↑' : '↓'} {metric.change}%
      </div>
    </div>
    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{metric.label}</p>
    <h3 className="text-4xl font-[950] text-slate-900 tracking-tighter">{metric.value}</h3>
  </Card>
));

const Dashboard = () => {
  const [isVoiceAgentOpen, setIsVoiceAgentOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [isScalingModalOpen, setIsScalingModalOpen] = useState(false);
  const [scaleProgress, setScaleProgress] = useState(0);
  const [isScaling, setIsScaling] = useState(false);

  // Replaced manual thunk dispatch with RTK Query auto-fetching hooks
  const { isLoading: leadsLoading } = useGetLeadsQuery({});
  const { isLoading: ticketsLoading } = useGetTicketsQuery();
  const { isLoading: callsLoading } = useGetCallsQuery();

  const usage = useSelector((state: RootState) => state.usage);
  const dispatch = useDispatch();

  const isLoading = leadsLoading || ticketsLoading || callsLoading;

  useEffect(() => {
    const tourSeen = localStorage.getItem('voxassist_tour_seen');
    if (!tourSeen && !isLoading) setShowTour(true);
  }, [isLoading]);

  // Memoize identical metric array recalculations
  const dashboardMetrics = React.useMemo(() => [
    { label: 'Active Channels', value: usage.callsCount.toLocaleString(), icon: Phone, trend: 'up', change: 12.4 },
    { label: 'Avg. Latency', value: '142ms', icon: Zap, trend: 'down', change: -8.2 },
    { label: 'Neural Uptime', value: '99.9%', icon: Activity, trend: 'up', change: 0 },
    { label: 'Intent Success', value: '88.5%', icon: Bot, trend: 'up', change: 2.1 },
  ], [usage.callsCount]);

  const handleTourComplete = () => {
    setShowTour(false);
    localStorage.setItem('voxassist_tour_seen', 'true');
  };

  const handleScale = () => {
    setIsScaling(true);
    setScaleProgress(0);
    const interval = setInterval(() => {
      setScaleProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScaling(false);
          dispatch({ type: 'usage/setQuota', payload: usage.limit + 500 }); // Direct dispatch for simulation
          setTimeout(() => setIsScalingModalOpen(false), 1000);
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {showTour && <OnboardingTour onComplete={handleTourComplete} />}

      <LiveVoiceAgent
        isOpen={isVoiceAgentOpen}
        onClose={() => setIsVoiceAgentOpen(false)}
        systemInstruction="You are VoxFlow's automated dashboard assistant. Help the user monitor their voice infrastructure."
      />

      <Modal isOpen={isScalingModalOpen} onClose={() => !isScaling && setIsScalingModalOpen(false)} className="bg-white border-none p-12 rounded-[4rem] w-full max-w-lg shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)]">
        <div className="text-center">
          <div className="size-20 bg-primary/10 rounded-[2rem] flex items-center justify-center text-primary mx-auto mb-8 animate-pulse">
            <Server size={32} />
          </div>
          <h2 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase mb-4">Scale Core Infrastructure</h2>
          <p className="text-slate-500 font-medium mb-12">Expanding neural substrate capacity to handle increased invocation volume.</p>

          <div className="space-y-4 mb-12">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
              <span>{isScaling ? 'Provisioning New Nodes...' : 'Ready to scale'}</span>
              <span>{scaleProgress}%</span>
            </div>
            <div className="h-4 bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-1 shadow-inner">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${scaleProgress}%` }}
                className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(99,102,241,0.4)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-left">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Limit</p>
              <p className="text-xl font-[950] text-slate-900 tracking-tighter">{usage.limit}</p>
            </div>
            <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10 text-left">
              <p className="text-[9px] font-black text-primary uppercase tracking-widest mb-1">Target Limit</p>
              <p className="text-xl font-[950] text-primary tracking-tighter">{usage.limit + 500}</p>
            </div>
          </div>

          <div className="mt-12 flex gap-4">
            <Button variant="secondary" className="flex-1 h-18 rounded-3xl" onClick={() => setIsScalingModalOpen(false)} disabled={isScaling}>Abort</Button>
            <Button className="flex-1 h-18 rounded-3xl" onClick={handleScale} isLoading={isScaling}>Initialize Scale</Button>
          </div>
        </div>
      </Modal>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-[900] text-slate-900 tracking-tight uppercase">Infrastructure Core</h1>
          <p className="text-textMuted text-sm font-medium">Monitoring {usage.limit} provisioned neural vocal nodes.</p>
        </div>
        <div className="flex gap-3">
          <Protect permission="agent_manage">
            <Button
              id="tour-voice-agent"
              variant="primary"
              className="bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-widest gap-3 shadow-xl shadow-primary/20 px-8 h-12 rounded-xl"
              onClick={() => setIsVoiceAgentOpen(true)}
            >
              <Mic size={16} /> Deploy Test Node
            </Button>
          </Protect>
        </div>
      </div>

      <div id="tour-metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {dashboardMetrics.map((metric, i) => (
          <MetricCard key={i} metric={metric} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ComponentErrorBoundary fallbackMessage="Chart data could not be rendered.">
          <Card className="lg:col-span-2 bg-white border-slate-100 p-10 rounded-[3rem] shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Radio size={120} />
            </div>
            <div className="flex items-center justify-between mb-12 relative z-10">
              <h3 className="font-black text-xl text-slate-900 tracking-tight uppercase">Interaction Pulse</h3>
              <div className="flex items-center gap-2 text-primary font-black text-[9px] uppercase tracking-widest bg-primary/5 px-4 py-1.5 rounded-full">
                <span className="size-2 bg-primary rounded-full animate-ping"></span> Live Spectrum Analysis
              </div>
            </div>
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[...Array(12)].map((_, i) => ({ name: i, load: Math.floor(Math.random() * 500) + 100 }))}>
                  <defs>
                    <linearGradient id="colorPulse" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" hide />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} dx={-10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', border: 'none', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="load" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorPulse)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </ComponentErrorBoundary>

        <Card className="bg-slate-900 border-none p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
          <h3 className="font-black text-[10px] uppercase tracking-[0.4em] text-primary mb-12 relative z-10">Provisioned Capacity</h3>
          <div className="space-y-12 relative z-10">
            <div>
              <div className="flex justify-between text-white text-[10px] font-black uppercase tracking-widest mb-4">
                <span>AI Minutes Consumed</span>
                <span className="text-primary">{usage.callsCount} / {usage.limit}</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-primary shadow-[0_0_15px_rgba(99,102,241,0.6)] transition-all duration-1000" style={{ width: `${(usage.callsCount / usage.limit) * 100}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-white text-[10px] font-black uppercase tracking-widest mb-4">
                <span>Active Concurrent Calls</span>
                <span className="text-cyan-400">2 / 15</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)] transition-all duration-1000" style={{ width: `13%` }}></div>
              </div>
            </div>

            <div className="bg-white/5 rounded-[2rem] p-8 border border-white/5 group-hover:bg-white/10 transition-all">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">Primary Node</p>
              <p className="text-white font-black uppercase tracking-tighter text-xl">US-EAST-CORE-01</p>
              <div className="mt-4 flex items-center gap-2">
                <div className="size-2 rounded-full bg-success animate-pulse" />
                <span className="text-[9px] font-black text-success uppercase">Optimized Latency</span>
              </div>
            </div>

            <Button
              variant="secondary"
              className="w-full h-16 rounded-2xl bg-white text-slate-900 border-none font-black uppercase text-[10px] tracking-[0.2em] shadow-2xl active:scale-95 transition-all"
              onClick={() => setIsScalingModalOpen(true)}
            >
              Scale Infrastructure
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
