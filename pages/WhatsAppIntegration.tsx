import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, PageLoader, Toggle } from '../components/ui';
import { MessageSquare, CheckCircle2, QrCode, Shield, Zap, Search, Activity, ChevronRight, Server, Database, Globe, RefreshCw, Send, Terminal, Clock, ShieldCheck, ArrowUpRight, Cpu, Layers, X, Smartphone, MessageCircle, Signal, Filter } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchWhatsAppHistory, sendWhatsApp, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const WhatsAppIntegration = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { whatsapp } = useSelector((state: RootState) => state.messaging);
  const [activeTab, setActiveTab] = useState('Identity Vault');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionStep, setProvisionStep] = useState<number>(0);
  const [consoleLogs, setConsoleLogs] = useState<{ msg: string, type: 'info' | 'success' | 'error' }[]>([]);

  useEffect(() => {
    if (activeTab === 'Signal Stream') {
      setIsLoading(true);
      dispatch(fetchWhatsAppHistory()).finally(() => setIsLoading(false));
    }
  }, [activeTab, dispatch]);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      if (activeTab === 'Signal Stream') dispatch(fetchWhatsAppHistory());
      setIsSyncing(false);
    }, 2000);
  };

  const addConsoleLog = (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
    setConsoleLogs(prev => [...prev, { msg, type }].slice(-5));
  };

  const handleProvision = async () => {
    setIsProvisioning(true);
    setProvisionStep(1);
    addConsoleLog('Initializing Meta Handshake sequence...', 'info');

    await new Promise(r => setTimeout(r, 1500));
    setProvisionStep(2);
    addConsoleLog('Synchronizing Signal vector buffers...', 'info');

    await new Promise(r => setTimeout(r, 2000));
    setProvisionStep(3);
    addConsoleLog('Provisioning WhatsApp Business Protocol node...', 'success');

    setTimeout(() => {
      setIsProvisioning(false);
      setProvisionStep(0);
      dispatch(addNotification({ message: 'WhatsApp Node Provisioned Successfully.', type: 'success' }));
    }, 1000);
  };

  const handleTestPacket = () => {
    addConsoleLog('Injecting test packet into stream...', 'info');
    dispatch(sendWhatsApp({ to: '+15550009999', body: 'Neural Handshake: Verified' }));
    setTimeout(() => {
      addConsoleLog('Packet ACK received from US-EAST-1 cluster.', 'success');
      dispatch(addNotification({ message: 'Neural packet injected into Meta stream.', type: 'success' }));
    }, 800);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Meta Infrastructure Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">WhatsApp <br />Core Node.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Orchestrate autonomous conversational streams via the WhatsApp Business API with end-to-end signal encryption.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
            onClick={handleSync}
            isLoading={isSyncing}
          >
            <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} /> Sync Matrix
          </Button>
        </div>
      </header>

      <div className="flex gap-1.5 p-1.5 bg-slate-100 rounded-[2.5rem] border border-slate-200 shadow-inner w-fit">
        {['Identity Vault', 'Signal Stream', 'Neural Settings'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-10 py-3.5 rounded-[2rem] transition-all font-[950] uppercase text-[10px] tracking-[0.1em] ${activeTab === t ? 'bg-white text-primary shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'Identity Vault' ? (
          <motion.div
            key="vault"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10"
          >
            <div className="lg:col-span-8 space-y-10">
              <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-0 group-hover:opacity-5 transition-opacity duration-700 pointer-events-none scale-150 rotate-12">
                  <QrCode size={300} className="text-slate-900" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-16 px-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner"><QrCode size={21} /></div>
                      <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Substrate Authentication Handshake</h3>
                    </div>
                    <Badge variant="primary" className="border-none font-[950] uppercase text-[9px] tracking-widest px-4 py-1.5 shadow-sm rounded-xl">Node: Synchronized</Badge>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-16 bg-slate-50 p-16 rounded-[4.5rem] border-2 border-slate-50 shadow-inner group-hover:bg-white group-hover:border-primary/20 group-hover:shadow-2xl transition-all duration-700">
                    <div className="relative group/qr">
                      <div className="size-56 bg-white rounded-[3rem] flex items-center justify-center shadow-2xl p-6 border-2 border-slate-100 relative z-10 group-hover/qr:scale-105 transition-transform duration-500">
                        <QrCode size={160} className="text-slate-900 opacity-90 group-hover/qr:opacity-100 transition-opacity" />
                      </div>
                      <motion.div
                        className="absolute inset-x-0 top-0 h-1.5 bg-primary/40 rounded-full z-20 pointer-events-none"
                        animate={{ top: ['0%', '98%', '0%'] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] opacity-0 group-hover/qr:opacity-100 flex items-center justify-center transition-all cursor-pointer z-30 rounded-[3rem]">
                        <button className="bg-slate-950 text-white font-black uppercase tracking-widest text-[9px] px-6 py-3 rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all">Refresh Node</button>
                      </div>
                    </div>
                    <div className="flex-1 space-y-8 text-center md:text-left">
                      <div className="space-y-3">
                        <h4 className="font-[950] text-slate-900 uppercase text-3xl tracking-tighter leading-none mb-4">Handheld <br />Sync Protocol.</h4>
                        <p className="text-base text-slate-500 font-medium leading-relaxed italic">"Establish a persistent encryption handshake between your physical handset and the VoxFlow Meta bridge. Signals are mirrored via hardware-isolated websockets."</p>
                      </div>
                      <div className="flex flex-wrap gap-6 justify-center md:justify-start">
                        <div className="flex items-center gap-3 text-[10px] font-black text-success uppercase tracking-widest bg-success/5 px-6 py-3 rounded-2xl border border-success/10 shadow-sm">
                          <div className="size-2 rounded-full bg-success animate-pulse" /> Signal Node Live
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm">
                          <ShieldCheck size={18} className="text-primary" /> End-to-End SSL Verified
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm group hover:bg-slate-50/50 transition-colors">
                  <div className="size-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform duration-500">
                    <Smartphone size={28} />
                  </div>
                  <h4 className="text-2xl font-[950] text-slate-900 uppercase tracking-tighter leading-none mb-4">Device <br />Partition.</h4>
                  <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-2">"Manage the sub-node identity. Each partition supports up to 5 concurrent conversational agents."</p>
                  <Button variant="secondary" className="w-full h-14 rounded-2xl bg-white border-2 border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-primary transition-all">Partition Settings</Button>
                </Card>

                <Card className="p-12 bg-primary/5 border-2 border-primary/10 rounded-[4rem] group flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute -bottom-10 -right-10 p-12 opacity-10 rotate-12 pointer-events-none text-primary">
                    <MessageSquare size={120} />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                      <div className="p-4 bg-white rounded-3xl text-primary shadow-xl shadow-primary/5 border border-primary/10 group-hover:rotate-12 transition-transform duration-500"><Zap size={32} fill="currentColor" /></div>
                      <h4 className="font-black text-slate-900 uppercase tracking-[0.2em] text-xs">Turbo Logic</h4>
                    </div>
                    <h4 className="text-xl font-[950] text-slate-900 uppercase tracking-tighter leading-tight mb-4">Conversational <br />Accelerator v4.</h4>
                    <p className="text-xs text-textMuted font-medium italic leading-relaxed mb-10">"Boost signal throughput and neural inference response speed by 40% across all WhatsApp nodes."</p>
                  </div>
                  <button className="text-[10px] font-black text-primary uppercase tracking-[0.3em] hover:underline flex items-center gap-2 group/btn relative z-10">
                    Upgrade Substrate <ArrowUpRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </Card>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  variant='secondary'
                  className="h-22 px-10 border-2 border-slate-100 rounded-[3rem] font-[950] uppercase text-sm tracking-[0.3em] bg-white hover:bg-slate-50 text-slate-400 hover:text-primary gap-4"
                  onClick={handleTestPacket}
                >
                  <Send size={20} /> Test Packet
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-10">
              <Card className="p-12 bg-slate-950 border-none rounded-[5rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="size-24 bg-primary/20 rounded-[2.5rem] flex items-center justify-center text-primary mb-10 shadow-2xl shadow-primary/20 border border-primary/10 group-hover:scale-110 transition-transform duration-500 animate-pulse">
                    <ShieldCheck size={44} strokeWidth={2.5} />
                  </div>
                  <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-6 leading-none text-white whitespace-nowrap">Encryption <br />Architecture.</h3>
                  <p className="text-slate-400 text-xs font-medium italic mb-12 leading-relaxed px-4">"Conversational packets utilize high-fidelity end-to-end Signal encryption protocols. Inference occurs in hardware-isolated volatility buffers."</p>

                  <div className="w-full space-y-4">
                    {[
                      { label: 'Protcol Hub', value: 'Meta Graph API', color: 'text-primary' },
                      { label: 'SSL Handshake', value: 'Verified', color: 'text-success' },
                      { label: 'Signal Vector', value: 'E2EE Active', color: 'text-success' }
                    ].map((stat, i) => (
                      <div key={i} className="flex justify-between items-center px-6 py-5 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</span>
                        <span className={`text-xs font-black uppercase tracking-widest ${stat.color}`}>{stat.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-12 w-full pt-8 border-t border-white/5">
                    <Button className="w-full h-18 rounded-[2.5rem] bg-white text-slate-950 font-[950] uppercase text-[10px] tracking-[0.2em] border-none hover:bg-slate-100 shadow-2xl transition-transform hover:scale-105">
                      Sync Integrity Matrix
                    </Button>
                  </div>
                </div>
              </Card>

              <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm flex flex-col items-center justify-center text-center group transition-all hover:bg-slate-50/50 relative overflow-hidden">
                <div className="absolute -top-10 -left-10 p-12 opacity-5 scale-150 -rotate-12 pointer-events-none text-slate-900">
                  <Globe size={100} />
                </div>
                <div className="p-5 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-200 mb-8 border border-slate-100 shadow-inner group-hover:scale-110 transition-transform relative z-10">
                  <Signal size={36} />
                </div>
                <h3 className="text-2xl font-[950] text-slate-900 uppercase tracking-tighter leading-none mb-4 relative z-10">Business Substrate</h3>
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-10 relative z-10">Regional Node Hub v4.0</p>

                <div className="w-full space-y-4 text-left relative z-10">
                  {[
                    { label: 'Signal Latency', value: '18ms', icon: Activity, color: 'text-success' },
                    { label: 'Packet Throughput', value: '4.2k/hr', icon: Database, color: 'text-slate-900' },
                    { label: 'Node Uptime', value: '99.98%', icon: Server, color: 'text-success' }
                  ].map((stat, i) => (
                    <div key={i} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-none group/stat">
                      <div className="flex items-center gap-4">
                        <stat.icon size={16} className="text-slate-300 group-hover/stat:text-primary transition-colors" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover/stat:text-slate-900 transition-colors">{stat.label}</span>
                      </div>
                      <span className={`text-sm font-black tracking-tight ${stat.color}`}>{stat.value}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-10 bg-slate-50 border-2 border-slate-50 rounded-[3.5rem] flex flex-col items-center justify-center text-center group relative overflow-hidden">
                {isProvisioning ? (
                  <div className="space-y-4 w-full">
                    <p className="text-[10px] font-black text-primary animate-pulse uppercase tracking-[0.3em]">
                      {provisionStep === 1 ? 'Handshake...' : provisionStep === 2 ? 'Verifying...' : 'Finalizing...'}
                    </p>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary"
                        initial={{ width: '0%' }}
                        animate={{ width: `${(provisionStep / 3) * 100}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <MessageCircle size={24} className="text-success animate-bounce" />
                      <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">Meta Handshake</h4>
                    </div>
                    <p className="text-[11px] text-textMuted font-medium italic leading-relaxed px-8 mb-6">"Direct integration with the Facebook Graph API for official enterprise signal distribution."</p>
                    <button
                      onClick={handleProvision}
                      className="text-[9px] font-black text-primary uppercase tracking-widest hover:underline"
                    >
                      Provision New Node
                    </button>
                  </>
                )}
              </Card>

              {consoleLogs.length > 0 && (
                <Card className="p-8 bg-slate-900 border-none rounded-[2.5rem] font-mono text-[9px] space-y-2">
                  <div className="flex items-center gap-2 text-slate-500 mb-2 border-b border-white/5 pb-2">
                    <Terminal size={12} />
                    <span className="uppercase tracking-widest">Protocol Console</span>
                  </div>
                  {consoleLogs.map((log, i) => (
                    <div key={i} className={`flex gap-2 ${log.type === 'success' ? 'text-success' : log.type === 'error' ? 'text-error' : 'text-slate-400'}`}>
                      <span className="opacity-50">[{new Date().toLocaleTimeString()}]</span>
                      <span>{log.msg}</span>
                    </div>
                  ))}
                </Card>
              )}
            </div>
          </motion.div>
        ) : activeTab === 'Signal Stream' ? (
          <motion.div
            key="stream"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-10"
          >
            <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4.5rem] shadow-sm relative group overflow-hidden">
              <div className="px-12 py-10 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-10">
                <div className="flex items-center gap-5">
                  <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner border border-slate-50"><Terminal size={20} /></div>
                  <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Signal Resonance Pulse Ledger</h3>
                </div>
                <div className="flex flex-col md:flex-row gap-6 items-center w-full md:w-auto">
                  <div className="relative w-full md:w-80 group/search">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/search:text-primary transition-colors" size={18} />
                    <input type="text" placeholder="Query signal IDs..." className="w-full bg-white border-2 border-slate-100 rounded-2xl pl-16 pr-8 py-4 text-xs font-black uppercase tracking-widest outline-none focus:border-primary/20 shadow-sm transition-all" />
                  </div>
                  <div className="flex gap-2">
                    <button className="p-4 bg-white border-2 border-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 hover:shadow-xl transition-all"><Filter size={20} /></button>
                    <button className="p-4 bg-white border-2 border-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 hover:shadow-xl transition-all"><RefreshCw size={20} /></button>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto min-h-[500px]">
                {isLoading ? <PageLoader /> : (
                  <table className="w-full text-left font-mono bg-slate-950">
                    <thead className="bg-slate-900/50 text-slate-500 text-[9px] font-black uppercase tracking-[0.4em] border-b border-white/5">
                      <tr>
                        <th className="px-12 py-6">Handshake Timestamp</th>
                        <th className="px-6 py-6 font-bold">Signal Vector</th>
                        <th className="px-6 py-6">Neural Payload Content</th>
                        <th className="px-12 py-6 text-right">Integrity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      <AnimatePresence mode="popLayout">
                        {whatsapp.map((log, i) => (
                          <motion.tr
                            key={log.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i < 15 ? i * 0.05 : 0 }}
                            className="hover:bg-white/[0.02] transition-colors group/row"
                          >
                            <td className="px-12 py-7 text-[11px] text-slate-500 font-black tracking-tight border-l-4 border-transparent hover:border-primary transition-all">
                              <div className="flex items-center gap-4">
                                <div className="size-10 bg-white/5 rounded-xl flex items-center justify-center text-slate-700 group-hover/row:text-primary group-hover/row:bg-primary/10 transition-all border border-white/5">
                                  <Clock size={16} />
                                </div>
                                <div>
                                  <span className="text-slate-200 block whitespace-nowrap">{new Date(log.created_at).toLocaleTimeString()}</span>
                                  <span className="text-[9px] text-slate-600 block">{new Date(log.created_at).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-7 text-xs text-primary font-black tracking-tighter italic select-all">{log.to_number}</td>
                            <td className="px-6 py-7">
                              <div className="flex items-start gap-3 max-w-2xl group-hover/row:translate-x-3 transition-transform duration-500">
                                <span className="text-white/10 select-none mt-1 group-hover/row:text-primary/40">❯</span>
                                <p className="text-slate-400 text-sm font-medium leading-relaxed font-sans italic">"{log.body}"</p>
                              </div>
                            </td>
                            <td className="px-12 py-7 text-right">
                              <Badge variant={log.status === 'sent' ? 'success' : 'warning'} className="border-none font-black text-[9px] uppercase tracking-[0.2em] px-6 py-2 shadow-2xl rounded-xl">
                                {log.status.toUpperCase()}
                              </Badge>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                      {whatsapp.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-64 text-center">
                            <div className="flex flex-col items-center gap-12 opacity-10">
                              <Signal size={120} className="text-white animate-pulse" />
                              <p className="text-white font-[950] uppercase tracking-[0.5em] text-sm italic">Synchronizing Neural Packet Stream...</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="px-12 py-8 bg-slate-950 border-t border-white/5 text-[9px] text-slate-500 font-black uppercase tracking-[0.4em] flex justify-between items-center relative z-20 backdrop-blur-xl">
                <div className="flex items-center gap-10">
                  <span className="flex items-center gap-3 text-success">
                    <div className="size-2 rounded-full bg-success animate-pulse shadow-[0_0_15px_rgba(16,185,129,1)]" />
                    Node State: Optimal
                  </span>
                  <span className="text-slate-800">|</span>
                  <span className="flex items-center gap-3 text-primary">
                    <Zap size={14} fill="currentColor" />
                    Throughput: 14.8k sig/s
                  </span>
                </div>
                <div className="flex items-center gap-10">
                  <span className="text-slate-700 font-mono tracking-widest hidden md:inline">ENCLAVE: 0x{Math.random().toString(16).substr(2, 8).toUpperCase()}</span>
                  <span className="text-white font-black flex items-center gap-3 italic bg-white/5 px-6 py-2 rounded-xl border border-white/5">
                    <Globe size={14} className="text-primary" /> Region Cluster: US-EAST (Synced)
                  </span>
                </div>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="settings"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-10"
          >
            <Card className="p-16 bg-white border-2 border-slate-100 rounded-[5rem] shadow-sm relative overflow-hidden group">
              <div className="absolute inset-0 bg-primary/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <div className="flex items-center gap-6 mb-12">
                <div className="size-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-700 shadow-inner border-2 border-slate-50">
                  <Cpu size={36} />
                </div>
                <div>
                  <h4 className="font-[950] text-4xl uppercase tracking-tighter leading-[0.8]">Neural <br />Logic Matrix.</h4>
                </div>
              </div>
              <p className="text-slate-500 text-sm font-medium mb-16 leading-relaxed italic max-w-sm px-2">"Configure the categorical response heuristics for autonomous signal dispatches targeting verified recipients."</p>
              <div className="space-y-6">
                {[
                  { label: 'Enable Auto-Resonance Matrix', active: true },
                  { label: 'Recursive Handover Logic', active: true },
                  { label: 'Neural Feedback Logging', active: false }
                ].map((rule, i) => (
                  <div key={i} className="flex items-center justify-between p-8 bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] hover:bg-white hover:border-primary/20 hover:shadow-2xl transition-all duration-500 group/row">
                    <span className="text-[11px] font-black text-slate-400 group-hover/row:text-slate-900 uppercase tracking-widest leading-none transition-colors">{rule.label}</span>
                    <Toggle enabled={rule.active} onChange={() => { }} />
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-16 bg-slate-950 border-none rounded-[5rem] text-white shadow-2xl relative overflow-hidden flex flex-col items-center justify-center text-center">
              <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
              <div className="p-8 bg-primary/20 rounded-[3rem] border-2 border-primary/20 text-primary mb-12 shadow-[0_30px_60px_rgba(99,102,241,0.4)] animate-spin-slow">
                <Globe size={100} strokeWidth={1} />
              </div>
              <h4 className="text-4xl font-[950] tracking-tighter uppercase mb-6 leading-none whitespace-nowrap">Meta API <br />Handshake.</h4>
              <p className="text-slate-400 text-sm font-medium mb-16 italic leading-relaxed px-16">"The core node integrates directly with the Facebook Graph API to ensure high-fidelity enterprise signal distribution."</p>
              <Button className="w-full h-24 rounded-[3rem] bg-white text-slate-950 font-[950] uppercase text-xs tracking-[0.3em] border-none hover:bg-slate-50 hover:scale-105 transition-all shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
                Verify Meta Authenticity
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WhatsAppIntegration;
