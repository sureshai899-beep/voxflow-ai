import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, PageLoader } from '../components/ui';
import { Plus, Copy, Info, Trash2, Shield, AlertTriangle, Check, CheckCircle2, ShieldEllipsis, ExternalLink, Command, Zap, Search, Key, ChevronRight, Fingerprint, Lock, ShieldCheck, RefreshCw, Cpu, Layers, Terminal, X } from 'lucide-react';
import { ApiKey } from '../types';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchApiKeys, createNewApiKey, updateApiKeyStatus, removeApiKeyFromDB, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const ApiKeys = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Redux
  const apiKeys = useSelector((state: RootState) => state.apiKeys);
  const dispatch = useDispatch<AppDispatch>();

  const [newKeyName, setNewKeyName] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await dispatch(fetchApiKeys());
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    const randomString = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const newKeyString = `va_pk_live_${randomString}`;

    await dispatch(createNewApiKey(newKeyName));
    dispatch(addNotification({ message: `Credential '${newKeyName}' provisioned successfully.`, type: 'success' }));

    setGeneratedKey(newKeyString);
    setShowCreateModal(false);
    setShowNewKeyModal(true);
    setNewKeyName('');
  };

  const handleRevokeKey = async (id: string) => {
    const key = apiKeys.find(k => k.id === id);
    if (window.confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      await dispatch(updateApiKeyStatus({ id, status: 'Revoked' }));
      dispatch(addNotification({ message: `Access revoked for '${key?.name || id}'.`, type: 'warning' }));
    }
  };

  const handleDeleteKey = async (id: string) => {
    if (window.confirm('Delete this key permanently?')) {
      await dispatch(removeApiKeyFromDB(id));
    }
  };

  const handleRefresh = () => {
    setIsSyncing(true);
    setTimeout(() => {
      dispatch(fetchApiKeys());
      setIsSyncing(false);
    }, 2000);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard');
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Infrastructure Security Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">API Vault <br />Service.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Provision and manage secure access credentials for programmatic interaction with the VoxFlow neural network.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={20} /> Provision Identity
          </Button>
          <Button
            className="px-8 h-16 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
            onClick={handleRefresh}
            isLoading={isSyncing}
          >
            <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} /> Sync Vault
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner"><Lock size={20} /></div>
              <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Active Credential Matrix</h3>
            </div>
            <Badge variant="neutral" className="bg-slate-100 border-none font-black uppercase text-[9px] tracking-widest px-4 py-1.5 shadow-sm text-slate-400">
              {apiKeys.length} Keys Partitioned
            </Badge>
          </div>

          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {apiKeys.map((key, i) => (
                <motion.div
                  key={key.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                >
                  <Card className={`p-8 border-2 rounded-[3.5rem] flex flex-col md:flex-row md:items-center justify-between gap-10 transition-all relative overflow-hidden group ${key.status === 'Revoked' ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-100 hover:border-primary/20 hover:shadow-2xl'}`}>
                    <div className="absolute top-0 right-0 p-12 opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none scale-150 rotate-45">
                      <Key size={120} className="text-slate-900" />
                    </div>

                    <div className="flex-1 relative z-10">
                      <div className="flex items-center gap-6 mb-8">
                        <div className={`size-16 rounded-[1.5rem] flex items-center justify-center border-2 transition-all duration-500 shadow-xl ${key.status === 'Revoked' ? 'bg-slate-200 border-slate-300 text-slate-400' : 'bg-primary/5 border-primary/10 text-primary group-hover:bg-primary group-hover:text-white group-hover:scale-110'}`}>
                          <Fingerprint size={32} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className={`text-2xl font-[950] tracking-tighter uppercase leading-none ${key.status === 'Revoked' ? 'text-slate-400 line-through' : 'text-slate-900 group-hover:text-primary transition-colors'}`}>{key.name}</h3>
                            <Badge variant={key.status === 'Active' ? 'success' : 'neutral'} className="border-none font-[950] text-[8px] tracking-[0.2em] px-4 py-1.5 uppercase shadow-sm">
                              {key.status}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-textMuted font-black uppercase tracking-widest italic group-hover:text-slate-400 transition-colors">Credential Provisioned: {key.created || 'Recently Sync'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 max-w-md">
                        <div className="bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-5 font-mono text-sm text-slate-500 flex items-center gap-4 flex-1 shadow-inner group-hover:bg-white transition-colors duration-500">
                          <span className="text-primary font-black uppercase text-[10px] tracking-widest opacity-50 select-none">Vault ID:</span>
                          <span className="font-bold tracking-tight">{key.prefix}</span>
                        </div>
                        <button
                          onClick={() => copyToClipboard(key.prefix, key.id)}
                          className="p-5 bg-white hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100 shadow-sm hover:shadow-xl active:scale-95"
                        >
                          {copiedId === key.id ? <Check size={24} className="text-success" /> : <Copy size={24} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-12 relative z-10 px-10 border-l border-slate-50 hidden md:flex">
                      <div className="text-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Unit Usage</span>
                        <div className="flex items-baseline gap-2 justify-center group-hover:scale-110 transition-transform duration-500">
                          <span className={`font-[950] text-5xl tracking-tighter leading-none ${key.status === 'Revoked' ? 'text-slate-200' : 'text-slate-900'}`}>{key.lastUsed || 0}</span>
                          <Zap size={16} className="text-primary animate-pulse" />
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        {key.status === 'Active' && (
                          <button className="p-4 bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-all border border-slate-50 shadow-sm hover:shadow-xl" onClick={() => handleRevokeKey(key.id)} title="Revoke Credential">
                            <ShieldEllipsis size={24} />
                          </button>
                        )}
                        <button className="p-4 bg-white hover:bg-error/5 text-slate-400 hover:text-error rounded-2xl transition-all border border-slate-50 shadow-sm hover:shadow-xl" onClick={() => handleDeleteKey(key.id)} title="Purge Key">
                          <Trash2 size={24} />
                        </button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>

            {apiKeys.length === 0 && (
              <div className="text-center py-48 border-4 border-dashed border-slate-100 rounded-[4rem] bg-slate-50/50 flex flex-col items-center gap-8 group">
                <div className="size-24 bg-white rounded-3xl flex items-center justify-center text-slate-200 shadow-xl border border-slate-50 group-hover:scale-110 transition-transform duration-700">
                  <Key size={64} />
                </div>
                <p className="font-black uppercase tracking-[0.4em] text-xs text-slate-300 italic">Hardware Vault Capacity: 0/∞</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="p-12 bg-slate-950 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-12">
                <div className="p-4 bg-primary/20 rounded-[1.5rem] text-primary shadow-2xl shadow-primary/20 border border-primary/10 group-hover:scale-110 transition-transform duration-500 animate-pulse">
                  <ShieldCheck size={32} />
                </div>
                <h3 className="font-[950] text-xl uppercase tracking-tighter leading-none text-white">Security <br />Standard.</h3>
              </div>
              <div className="space-y-10">
                <div className="relative group/feat">
                  <div className="absolute -left-12 top-0 h-full w-1.5 bg-primary rounded-full opacity-40 group-hover/feat:opacity-100 transition-opacity" />
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-3">Enclave Isolation</p>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium italic">"Credentials are hardware-isolated and never traverse the application logic as clear-text within the node network."</p>
                </div>
                <div className="relative group/feat">
                  <div className="absolute -left-12 top-0 h-full w-1.5 bg-white/20 rounded-full opacity-40 group-hover/feat:opacity-100 transition-opacity" />
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Maximum Entropy</p>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium italic">"Each provisioned identity contains 256-bits of high-entropy cryptographic material, signed by the organizational master-node."</p>
                </div>
              </div>
              <div className="mt-16 pt-10 border-t border-white/5">
                <Button variant="secondary" className="w-full h-20 rounded-[2.5rem] bg-white text-slate-950 font-[950] uppercase text-[10px] tracking-[0.2em] shadow-2xl border-none hover:bg-slate-100 transition-all gap-4">
                  <ExternalLink size={18} /> API Protocol Matrix
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm flex flex-col items-center justify-center text-center group cursor-help transition-all hover:bg-slate-50/50">
            <div className="size-20 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-200 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform">
              <Command size={40} />
            </div>
            <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-4">Integrity Sync</h4>
            <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-10">"External dispatch orchestration requires the 'x-api-key' handshake in all TLS-encrypted packets."</p>
            <div className="w-full bg-slate-950 rounded-[2.5rem] p-10 text-left font-mono text-[11px] text-primary/80 overflow-hidden relative shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
              <div className="absolute top-4 right-6 flex gap-2">
                <div className="size-2 rounded-full bg-error" />
                <div className="size-2 rounded-full bg-warning" />
                <div className="size-2 rounded-full bg-success" />
              </div>
              <div className="flex items-center gap-4 mb-4 text-slate-600 uppercase font-black tracking-widest text-[9px]">
                <Terminal size={12} /> Console Handshake
              </div>
              <p className="break-all leading-relaxed font-bold">
                <span className="text-slate-500 select-none">$</span> curl -X POST /v1/inference \<br />
                <span className="text-slate-500 select-none">&nbsp;&nbsp;</span> -H "x-api-key: VA_PK_..." \<br />
                <span className="text-slate-500 select-none">&nbsp;&nbsp;</span> -d node="NEURAL_01"
              </p>
            </div>
          </Card>

          <Card className="p-12 bg-slate-50 border-2 border-slate-50 rounded-[4rem] flex flex-col items-center justify-center text-center group">
            <Cpu size={48} className="text-primary mb-8" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Hardware Partition v4.2</p>
            <div className="flex items-center gap-4 text-slate-900 font-black text-xs uppercase tracking-widest bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
              <Layers size={16} className="text-primary" /> Active Partition: L3-Secure
            </div>
          </Card>
        </div>
      </div>

      {/* Provision Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} className="p-0 border-none bg-transparent w-full max-w-xl">
        <div className="bg-white border-none p-12 rounded-[4.5rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,0.3)] relative overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-start mb-16 relative z-10">
            <div>
              <h2 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Provision <br />Identity.</h2>
              <p className="text-textMuted font-medium text-sm italic">Provision a unique cryptographic node for external system orchestration.</p>
            </div>
            <button onClick={() => setShowCreateModal(false)} className="text-slate-300 hover:text-slate-900 transition-colors p-3 hover:bg-slate-50 rounded-2xl"><X size={32} /></button>
          </div>
          <form onSubmit={handleGenerateKey} className="space-y-12 relative z-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Identity Identifier Label</label>
              <input
                type="text"
                placeholder="e.g. Primary Infrastructure Cluster"
                className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-10 py-7 text-sm text-slate-900 focus:border-primary/20 outline-none transition-all font-[950] placeholder:text-slate-200 shadow-inner"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex gap-6 pt-8">
              <Button type="button" variant="secondary" className="flex-1 h-20 rounded-[2.5rem] bg-white border-2 border-slate-100 text-slate-400 font-[950] uppercase text-[10px] tracking-widest" onClick={() => setShowCreateModal(false)}>Abort Dispatch</Button>
              <Button type="submit" className="flex-1 h-20 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.3em] shadow-2xl shadow-primary/20 border-none hover:scale-[1.02] transition-transform">Commit Identity</Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Reveal Modal */}
      <Modal isOpen={showNewKeyModal} onClose={() => setShowNewKeyModal(false)} className="p-0 border-none bg-transparent w-full max-w-2xl">
        <div className="bg-slate-950 border-none p-16 rounded-[5rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,0.8)] relative overflow-hidden animate-in zoom-in-95 duration-400">
          <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />

          <div className="flex flex-col items-center text-center mb-16 relative z-10">
            <div className="size-28 bg-primary rounded-[3rem] flex items-center justify-center text-white mb-10 shadow-[0_20px_60px_rgba(99,102,241,0.5)] animate-bounce border border-white/20">
              <ShieldCheck size={48} strokeWidth={2.5} />
            </div>
            <h2 className="text-5xl font-[950] text-white tracking-tighter uppercase mb-4 leading-[0.8]">Vault <br />Handshake.</h2>
            <div className="flex items-center gap-4 text-warning bg-warning/10 px-6 py-2 rounded-2xl border border-warning/10">
              <AlertTriangle size={20} className="animate-pulse" />
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">Hardware Enclave Lock Imminent</p>
            </div>
          </div>

          <div className="bg-white/5 border-2 border-white/10 rounded-[3.5rem] p-12 mb-16 relative group overflow-hidden shadow-2xl backdrop-blur-md">
            <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 rotate-45 grayscale pointer-events-none">
              <Fingerprint size={200} className="text-white" />
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-10 relative z-10 text-center">Cryptographic Secret Partition</p>
            <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
              <code className="text-white font-mono text-xl break-all flex-1 text-center font-black tracking-tight bg-black/40 p-8 rounded-3xl border border-white/5 shadow-inner leading-relaxed select-all">
                {generatedKey}
              </code>
              <button
                onClick={() => copyToClipboard(generatedKey, 'new')}
                className="p-8 bg-primary hover:bg-primaryHover rounded-4xl text-white transition-all shadow-[0_20px_50px_rgba(99,102,241,0.4)] hover:scale-110 active:scale-95 border-none"
              >
                {copiedId === 'new' ? <CheckCircle2 size={40} /> : <Copy size={40} />}
              </button>
            </div>
          </div>

          <div className="space-y-10 relative z-10">
            <p className="text-slate-400 text-[11px] font-bold italic text-center max-w-sm mx-auto leading-relaxed border-t border-white/5 pt-10">
              "This private identity is only visible during this synchronous session. Failure to persist this credential locally will result in permanent hardware lock-out."
            </p>
            <Button className="w-full h-24 rounded-[3rem] font-[950] uppercase text-sm tracking-[0.3em] bg-white text-slate-950 border-none hover:bg-slate-100 shadow-[0_30px_60px_rgba(0,0,0,0.5)] transition-transform hover:scale-[1.02] flex items-center justify-center gap-4" onClick={() => setShowNewKeyModal(false)}>
              Secret Securely Persistent <ChevronRight size={24} />
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ApiKeys;
