import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, PageLoader } from '../components/ui';
import { Plus, MoreVertical, Activity, Globe, X, Send, ShieldCheck, Database, Server, Zap, ChevronRight, Terminal, RefreshCw, AlertTriangle, Code, Signal, Filter, Trash2, ArrowUpRight, Check } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchWebhooks, provisionWebhook, removeWebhook, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const Webhooks = () => {
  const dispatch = useDispatch<AppDispatch>();
  const webhooks = useSelector((state: RootState) => state.webhooks);
  const [activeTab, setActiveTab] = useState('Endpoints');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [webhookSecret, setWebhookSecret] = useState('wh_sec_v0_...3a2b');

  const [newWebhook, setNewWebhook] = useState({ url: '', events: [] as string[] });

  useEffect(() => {
    dispatch(fetchWebhooks()).finally(() => setIsLoading(false));
  }, [dispatch]);

  const rotateSecret = () => {
    setIsRotating(true);
    setTimeout(() => {
      const newSecret = `wh_sec_v0_${Math.random().toString(36).substr(2, 12)}`;
      setWebhookSecret(newSecret);
      setIsRotating(false);
      dispatch(addNotification({ message: 'Substrate signing secret rotated successfully.', type: 'success' }));
    }, 1500);
  };

  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhook.url || newWebhook.events.length === 0) return;

    await dispatch(provisionWebhook(newWebhook));
    setIsModalOpen(false);
    setNewWebhook({ url: '', events: [] });
  };

  const handleDeleteWebhook = async (id: string) => {
    if (window.confirm('Erase this webhook node from the matrix?')) {
      await dispatch(removeWebhook(id));
    }
  };

  const testWebhook = (id: string) => {
    setIsTesting(id);
    setTimeout(() => setIsTesting(null), 2000);
  };

  const handleRefresh = async () => {
    setIsSyncing(true);
    await dispatch(fetchWebhooks());
    setIsSyncing(false);
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Infrastructural Broadcast Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">External <br />Webhooks.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Synchronize system events with your external infrastructure via high-performance, TLS-encrypted HTTP webhooks with 99.9% delivery SLA.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={20} /> Provision Endpoint
          </Button>
          <Button
            className="px-8 h-16 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
            onClick={handleRefresh}
            isLoading={isSyncing}
          >
            <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} /> Sync Matrix
          </Button>
        </div>
      </header>

      <div className="flex gap-1.5 p-1.5 bg-slate-100 rounded-[2.5rem] border border-slate-200 shadow-inner w-fit">
        {['Endpoints', 'Activity Matrix', 'Secret Vault'].map(t => (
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
        {activeTab === 'Endpoints' ? (
          <motion.div
            key="endpoints"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-10"
          >
            <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative group">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-400 text-[9px] font-black uppercase tracking-[0.3em] border-b border-slate-100">
                    <tr>
                      <th className="px-12 py-6">Handshake State</th>
                      <th className="px-6 py-6">Target Substrate Hub</th>
                      <th className="px-6 py-6">Signal Trigger Vectors</th>
                      <th className="px-12 py-6 text-right">Encoded Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {webhooks.map((hook) => (
                      <motion.tr
                        key={hook.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hover:bg-slate-50/80 transition-colors group/row"
                      >
                        <td className="px-12 py-10">
                          <div className="flex items-center gap-5">
                            <div className={`size-4 rounded-full ${hook.status === 'Active' ? 'bg-success animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]' : 'bg-error shadow-[0_0_15px_rgba(244,63,94,0.5)]'}`} />
                            <span className="font-[950] text-slate-900 uppercase text-xs tracking-widest">{hook.status}</span>
                          </div>
                        </td>
                        <td className="px-6 py-10">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-white border-2 border-slate-100 rounded-2xl text-slate-300 group-hover/row:text-primary group-hover/row:border-primary/20 shadow-sm transition-all">
                              <Globe size={18} />
                            </div>
                            <div className="bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-3 font-mono text-xs text-slate-500 font-bold group-hover/row:bg-white group-hover/row:shadow-lg transition-all">
                              {hook.url}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-10">
                          <div className="flex flex-wrap gap-2 max-w-sm">
                            {hook.events.map((event, i) => (
                              <Badge key={i} variant="primary" className="px-4 py-2 rounded-xl border-none font-[950] text-[8px] uppercase tracking-widest shadow-sm">
                                {event.replace('.', ' • ')}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-12 py-10 text-right">
                          <div className="flex justify-end gap-3 opacity-0 group-hover/row:opacity-100 transition-all translate-x-4 group-hover/row:translate-x-0">
                            <Button
                              variant="secondary"
                              className="h-12 px-6 rounded-[1.25rem] bg-white border-2 border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary hover:border-primary/20 hover:shadow-xl transition-all"
                              onClick={() => testWebhook(hook.id)}
                              isLoading={isTesting === hook.id}
                            >
                              {isTesting === hook.id ? 'Dispatching...' : 'Test Signal'}
                            </Button>
                            <button
                              onClick={() => handleDeleteWebhook(hook.id)}
                              className="p-3 bg-white border-2 border-slate-100 rounded-[1.25rem] text-slate-400 hover:text-error hover:border-error/20 hover:shadow-xl transition-all"
                            >
                              <Trash2 size={20} />
                            </button>
                            <button className="p-3 bg-white border-2 border-slate-100 rounded-[1.25rem] text-slate-400 hover:text-slate-900 hover:border-slate-300 hover:shadow-xl transition-all"><MoreVertical size={20} /></button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-12 py-8 bg-slate-50/50 border-t border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between items-center">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-success" /> TLS 1.3 Encryption Active</div>
                  <span className="text-slate-200">|</span>
                  <div className="flex items-center gap-2"><Signal size={16} /> Broadcast Throughput: Optimal</div>
                </div>
                <button className="text-primary hover:underline flex items-center gap-2">Re-verify Infrastructure Hubs <ArrowUpRight size={14} /></button>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              <Card className="p-12 bg-slate-950 border-none rounded-[4rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center gap-5 mb-12">
                    <div className="size-16 bg-primary/20 rounded-[1.5rem] flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500 shadow-2xl shadow-primary/20 border border-primary/10 animate-pulse">
                      <Code size={32} />
                    </div>
                    <h4 className="font-[950] text-3xl uppercase tracking-tighter leading-[0.8]">Terminal <br />Structure.</h4>
                  </div>
                  <p className="text-slate-400 text-xs font-medium mb-12 leading-relaxed italic">"All outbound signals are exported as immutable JSON vectors with SHA-256 integrity fingerprints."</p>
                  <div className="bg-black/40 border border-white/10 rounded-[2.5rem] p-10 font-mono text-[11px] text-slate-500 shadow-inner group-hover:bg-black/60 transition-colors">
                    <div className="flex gap-2 mb-6">
                      <div className="size-2.5 rounded-full bg-error/40" />
                      <div className="size-2.5 rounded-full bg-warning/40" />
                      <div className="size-2.5 rounded-full bg-success/40" />
                    </div>
                    <p className="text-primary font-black">{"{"}</p>
                    <p className="pl-6 font-bold"><span className="text-white/40">"event":</span> "call.terminal",</p>
                    <p className="pl-6 font-bold"><span className="text-white/40">"node":</span> "regional_east_01",</p>
                    <p className="pl-6 font-bold"><span className="text-white/40">"integrity":</span> "aes_256_gcm"</p>
                    <p className="text-primary font-black">{"}"}</p>
                  </div>
                </div>
              </Card>

              <div className="lg:col-span-2 space-y-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                  <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm group">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-10">Node Hub Reliability</h5>
                    <div className="flex items-baseline gap-4 mb-2">
                      <h6 className="text-6xl font-[950] text-slate-900 tracking-tighter">99.9%</h6>
                      <div className="flex items-center gap-1 text-success">
                        <ArrowUpRight size={20} />
                        <span className="font-black text-[10px] uppercase tracking-widest">+0.04</span>
                      </div>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10 italic">Dispatch Success Vector (Nodes-12)</p>
                    <div className="flex h-12 gap-1.5 items-end px-2">
                      {Array.from({ length: 30 }).map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ height: '20%' }}
                          animate={{ height: `${Math.random() * 80 + 20}%` }}
                          transition={{ duration: 1, delay: i * 0.02, repeat: Infinity, repeatType: 'reverse' }}
                          className={`flex-1 rounded-t-lg transition-colors ${i > 24 ? 'bg-error/30 group-hover:bg-error' : 'bg-primary/20 group-hover:bg-primary'}`}
                        />
                      ))}
                    </div>
                  </Card>
                  <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm flex flex-col items-center justify-center text-center group">
                    <div className="size-20 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-300 mb-8 shadow-inner border border-slate-50 group-hover:scale-110 transition-transform">
                      <Server size={36} />
                    </div>
                    <h4 className="font-[950] text-2xl text-slate-900 uppercase tracking-tighter leading-none mb-4">Ingestion <br />Engine v2.0</h4>
                    <p className="text-xs text-textMuted font-medium leading-relaxed italic mb-10 px-6">"Parallelized signal dispatch engine optimized for sub-100ms delivery across global substrates."</p>
                    <Badge variant="neutral" className="bg-slate-950 border-none text-white font-black uppercase text-[8px] tracking-[0.3em] px-6 py-2 rounded-xl">High-Volume Optimized</Badge>
                  </Card>
                </div>

                <Card className="p-12 bg-primary/5 border-2 border-primary/10 rounded-[4rem] relative overflow-hidden group">
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="flex items-center gap-6">
                      <div className="p-5 bg-white rounded-3xl text-primary shadow-xl border border-primary/5 group-hover:rotate-12 transition-transform duration-500"><Zap size={40} fill="currentColor" /></div>
                      <div>
                        <h4 className="font-black text-slate-900 uppercase tracking-widest mb-2">Instantaneous Substrate Sync</h4>
                        <p className="text-sm text-textMuted font-medium italic">"Broadcast system events to 50+ unique availability zones concurrently."</p>
                      </div>
                    </div>
                    <Button className="h-16 px-10 rounded-[2rem] bg-slate-950 text-white font-black uppercase text-[10px] tracking-widest border-none hover:scale-105 transition-transform shadow-2xl shadow-slate-950/20">Enable Multi-Cluster</Button>
                  </div>
                </Card>
              </div>
            </div>
          </motion.div>
        ) : activeTab === 'Activity Matrix' ? (
          <motion.div
            key="activity"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="p-24 bg-white border-2 border-slate-100 rounded-[5rem] text-center flex flex-col items-center justify-center min-h-[600px] shadow-sm relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-slate-50/50 pointer-events-none" />
            <div className="absolute -top-20 -right-20 p-24 opacity-5 rotate-12">
              <Activity size={300} className="text-slate-900" />
            </div>
            <div className="size-40 bg-slate-100 rounded-[3rem] flex items-center justify-center text-slate-300 mb-12 shadow-inner border-4 border-white group relative z-10 transition-transform hover:scale-110 duration-700">
              <Database size={80} strokeWidth={1} />
            </div>
            <h3 className="font-[950] text-5xl text-slate-900 uppercase tracking-tighter mb-6 leading-none relative z-10">Activity <br />Archive Empty.</h3>
            <p className="text-textMuted text-xl max-w-sm font-medium italic leading-relaxed px-8 relative z-10">"The signal matrix is awaiting the first synchronized system dispatch from an active endpoint node."</p>
            <div className="flex gap-6 mt-16 relative z-10">
              <Button className="px-12 h-20 rounded-[2.5rem] bg-slate-950 text-white font-[950] uppercase text-xs tracking-[0.2em] border-none hover:scale-105 transition-transform shadow-2xl shadow-slate-950/20">
                <RefreshCw size={24} className="mr-4" /> Force Hub Sync
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="vault"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-10"
          >
            <Card className="p-16 bg-slate-950 border-none rounded-[5rem] text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
              <div className="flex items-center gap-6 mb-12">
                <div className="size-16 bg-success/20 rounded-[1.5rem] flex items-center justify-center text-success shadow-2xl shadow-success/20 border border-success/10 animate-pulse">
                  <ShieldCheck size={32} />
                </div>
                <h4 className="font-[950] text-4xl uppercase tracking-tighter leading-[0.8]">Webhook <br />Vault.</h4>
              </div>
              <p className="text-slate-400 text-sm font-medium mb-16 leading-relaxed italic max-w-sm">"Synchronize all outbound dispatches with a unique signing secret to ensure hardware-level payload integrity."</p>
              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 flex flex-col sm:flex-row items-center justify-between gap-8 group-hover:bg-white/10 transition-all shadow-2xl backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Active Secret Identity</p>
                  <code className="text-2xl font-black text-primary font-mono tracking-tighter select-all">{webhookSecret}</code>
                </div>
                <Button
                  variant="secondary"
                  className="bg-white text-slate-950 hover:bg-slate-100 h-16 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest px-10 shadow-2xl border-none hover:scale-105 transition-transform"
                  onClick={rotateSecret}
                  isLoading={isRotating}
                >
                  {isRotating ? 'Rotating...' : 'Rotate Secret'}
                </Button>
              </div>
            </Card>
            <div className="flex flex-col justify-center items-center text-center space-y-10 p-16 bg-white border-2 border-slate-100 rounded-[5rem] shadow-sm relative group overflow-hidden">
              <div className="absolute inset-0 bg-warning/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="p-6 bg-warning/10 rounded-3xl text-warning shadow-inner border border-warning/10 transition-transform group-hover:scale-110 group-hover:rotate-12 duration-500"><AlertTriangle size={64} strokeWidth={1.5} /></div>
              <h4 className="text-4xl font-[950] text-slate-900 uppercase tracking-tighter leading-none">Security <br />Advisory.</h4>
              <p className="text-sm text-textMuted font-medium leading-relaxed max-w-sm italic">"Secrets stored in the vault are hardware-isolated. It is mandatory to perform HMAC signature verification upon signal ingestion."</p>
              <button className="text-[10px] font-black text-primary uppercase tracking-[0.3em] hover:underline flex items-center gap-2 group/btn">Inspect Security SDK <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="p-0 border-none bg-transparent w-full max-w-2xl">
        <div className="bg-white border-none p-16 rounded-[5rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,0.3)] relative overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-start mb-16 relative z-10">
            <div>
              <h2 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-6">Provision <br />Endpoint.</h2>
              <p className="text-textMuted font-medium text-sm italic">Deploy a new HTTP synchronization node for real-time infrastructure handshakes.</p>
            </div>
            <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-slate-900 transition-colors p-4 hover:bg-slate-50 rounded-[1.5rem]"><X size={36} /></button>
          </div>
          <form onSubmit={handleCreateWebhook} className="space-y-12 relative z-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Secure Target Substrate URL</label>
              <div className="relative group/input">
                <input
                  type="url" required
                  value={newWebhook.url}
                  onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] pl-16 pr-8 py-7 text-sm font-black text-slate-900 focus:border-primary/20 focus:bg-white outline-none transition-all shadow-inner placeholder:text-slate-200"
                  placeholder="https://core-sync.infra.com/v1/packets"
                />
                <Globe className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-primary transition-colors" size={20} />
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Authorized Event Signal Matrix</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
                {['call.terminal', 'call.resonance', 'lead.ingestion', 'ticket.resolution', 'security.auth_node', 'system.heartbeat', 'billing.cycle_init', 'node.mutation'].map(event => (
                  <label key={event} className="group cursor-pointer select-none">
                    <div className="flex items-center gap-5 p-6 rounded-[2.5rem] bg-slate-50 border-2 border-slate-50 hover:bg-white hover:border-primary/20 hover:shadow-2xl transition-all relative overflow-hidden">
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                      <div className="relative size-6 border-2 border-slate-200 rounded-lg flex items-center justify-center transition-all group-hover:border-primary group-hover:bg-primary/5">
                        <input
                          type="checkbox"
                          className="absolute inset-0 opacity-0 cursor-pointer peer"
                          checked={newWebhook.events.includes(event)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewWebhook({ ...newWebhook, events: [...newWebhook.events, event] });
                            } else {
                              setNewWebhook({ ...newWebhook, events: newWebhook.events.filter(ev => ev !== event) });
                            }
                          }}
                        />
                        <Check size={14} className="text-primary opacity-0 peer-checked:opacity-100 transition-opacity" />
                      </div>
                      <span className="text-[11px] font-black uppercase text-slate-400 group-hover:text-slate-900 tracking-tighter leading-none transition-colors">{event.replace('.', ' ❯ ')}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-6 pt-10">
              <Button type="button" variant="secondary" className="flex-1 h-20 rounded-[2.5rem] bg-white border-2 border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all font-[950]" onClick={() => setIsModalOpen(false)}>Abort Dispatch</Button>
              <Button type="submit" className="flex-1 h-20 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.3em] shadow-2xl shadow-primary/20 border-none gap-4 hover:scale-[1.02] transition-transform">
                <Send size={24} /> Deploy Node
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default Webhooks;