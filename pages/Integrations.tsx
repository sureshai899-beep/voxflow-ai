import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, PageLoader } from '../components/ui';
import { MessageSquare, Calendar, Cloud, MessageCircle, Zap, ChevronRight, Globe, Lock, Shield, Cpu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchIntegrations, updateIntegrationStatus } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const IntegrationCard = ({ integration, onToggle }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    whileHover={{ y: -10 }}
    transition={{ duration: 0.5 }}
  >
    <Card className="flex flex-col h-full bg-white border-2 border-slate-100 hover:border-primary/30 rounded-[2.5rem] p-10 shadow-sm transition-all group relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-opacity">
        <Cpu size={80} className="text-primary" />
      </div>

      <div className="flex justify-between items-start mb-8 relative z-10">
        <div className="size-20 bg-slate-50 rounded-[2rem] p-4 flex items-center justify-center border border-slate-100 shadow-inner group-hover:scale-110 transition-transform">
          <img src={integration.logo} alt={integration.name} className="max-w-full max-h-full grayscale group-hover:grayscale-0 transition-all duration-700" />
        </div>
        <Badge variant={integration.status === 'Connected' ? 'success' : 'neutral'} className="font-black border-none uppercase text-[9px] tracking-widest px-4 py-1.5">
          {integration.status}
        </Badge>
      </div>

      <h3 className="text-xl font-[950] text-slate-900 uppercase tracking-tighter mb-2">{integration.name}</h3>
      <p className="text-sm text-textMuted mb-10 flex-1 font-medium leading-relaxed italic">"{integration.description}"</p>

      <div className="flex gap-4 mt-auto relative z-10">
        <Button
          className={`flex-1 rounded-2xl font-black uppercase text-[10px] tracking-widest h-14 transition-all ${integration.status === 'Connected' ? 'bg-slate-900 border-none hover:bg-black text-white' : 'bg-primary shadow-xl shadow-primary/20 text-white'}`}
          onClick={() => onToggle(integration.id, integration.status)}
        >
          {integration.status === 'Connected' ? 'Revoke Node' : 'Authorize Link'}
        </Button>
      </div>
    </Card>
  </motion.div>
);

const Integrations = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(true);
  const integrations = useSelector((state: RootState) => state.org.integrations);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await dispatch(fetchIntegrations());
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const toggleConnection = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Connected' ? 'Not Connected' : 'Connected';
    await dispatch(updateIntegrationStatus({ id, status: newStatus }));
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Connectivity Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Ecosystem <br />Bridge.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Synchronize your neural voice infrastructure with global enterprise platforms via secure cloud gateways.</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-4 bg-white border border-slate-100 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="size-2 rounded-full bg-success animate-pulse" />
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Sync: <span className="text-slate-900">Optimal</span></div>
          </div>
        </div>
      </header>

      <section>
        <div className="flex items-center gap-4 mb-8">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Primary Neural Channels</h2>
          <div className="h-px bg-slate-100 flex-1" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
            <Card className="flex flex-col h-full bg-slate-950 border-none rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden group cursor-pointer" onClick={() => navigate('/app/integrations/sms')}>
              <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
              <div className="flex justify-between items-start mb-12 relative z-10">
                <div className="size-20 bg-primary rounded-[2rem] flex items-center justify-center shadow-2xl group-hover:rotate-12 transition-transform duration-500">
                  <MessageSquare size={36} className="text-white" />
                </div>
                <Badge variant="primary" className="bg-primary/20 border-primary/30 text-primary font-black uppercase text-[9px] tracking-widest px-4 py-1.5">High Volume</Badge>
              </div>
              <h3 className="font-[950] text-3xl uppercase tracking-tighter mb-4 relative z-10 leading-none">SMS <br />Gateway.</h3>
              <p className="text-slate-400 text-sm mb-12 font-medium leading-relaxed relative z-10">Provision dedicated Twilio nodes for autonomous SMS dispatches and real-time interaction logs.</p>
              <Button className="w-full mt-auto h-16 rounded-2xl bg-white text-slate-900 font-black uppercase text-[10px] tracking-widest border-none group-hover:scale-105 transition-transform">Initialize Protocol <ChevronRight size={16} className="ml-2" /></Button>
            </Card>
          </motion.div>

          <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
            <Card className="flex flex-col h-full bg-white border-2 border-slate-100 hover:border-warning/30 rounded-[3rem] p-12 shadow-sm transition-all group cursor-pointer" onClick={() => navigate('/app/integrations/calendar')}>
              <div className="flex justify-between items-start mb-12">
                <div className="size-20 bg-warning/10 rounded-[2rem] flex items-center justify-center group-hover:bg-warning group-hover:text-white transition-all duration-500">
                  <Calendar size={36} className="text-warning group-hover:text-white transition-colors" />
                </div>
                <Badge variant="neutral" className="bg-slate-50 border-none font-black uppercase text-[9px] tracking-widest px-4 py-1.5 text-slate-400">Scheduling</Badge>
              </div>
              <h3 className="font-[950] text-3xl text-slate-900 uppercase tracking-tighter mb-4 leading-none">Schedule <br />Substrate.</h3>
              <p className="text-textMuted text-sm mb-12 font-medium leading-relaxed">Direct synchronization with Google Calendar for autonomous appointment scaling and lead booking.</p>
              <Button variant="secondary" className="w-full mt-auto h-16 rounded-2xl bg-slate-50 border-slate-100 font-black uppercase text-[10px] tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors">Configure Node</Button>
            </Card>
          </motion.div>

          <div className="h-full border-4 border-dashed border-slate-100 rounded-[3rem] p-12 flex flex-col items-center justify-center text-center group hover:bg-slate-50/50 transition-all cursor-pointer">
            <div className="size-24 bg-white rounded-full flex items-center justify-center mb-8 shadow-inner border border-slate-50 group-hover:scale-110 transition-transform">
              <Cloud size={40} className="text-slate-200" />
            </div>
            <p className="font-black text-slate-300 uppercase tracking-[0.4em] text-[10px]">Add Custom Gate</p>
            <h4 className="text-slate-200 text-sm font-medium mt-2">Scale your ecosystem.</h4>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-4 mb-8">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Enterprise Ledger Connectors</h2>
          <div className="h-px bg-slate-100 flex-1" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {integrations.map((integration) => (
            <IntegrationCard key={integration.id} integration={integration} onToggle={toggleConnection} />
          ))}
        </div>
      </section>

      <section className="pt-12">
        <Card className="p-16 bg-slate-50 border-none rounded-[4rem] text-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12">
            <Shield size={200} className="text-slate-900" />
          </div>
          <div className="max-w-2xl mx-auto relative z-10">
            <div className="flex items-center justify-center gap-3 mb-8">
              <Lock size={20} className="text-primary" />
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Zero Persistence Security</span>
            </div>
            <h3 className="text-3xl font-[950] text-slate-900 uppercase tracking-tighter mb-6">Security Handshake Architecture</h3>
            <p className="text-lg text-textMuted font-medium italic leading-relaxed mb-12">"All third-party tokens are stored in hardware-isolated vaults. VoxFlow never persists raw credentials in public memory buffers."</p>
            <div className="flex flex-wrap items-center justify-center gap-8">
              <div className="flex items-center gap-2">
                <Globe size={16} className="text-slate-400" />
                <span className="text-[10px] font-black uppercase text-slate-400">Global Node Network</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-slate-400" />
                <span className="text-[10px] font-black uppercase text-slate-400">AES-256 Symmetric Encryption</span>
              </div>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
};

export default Integrations;
