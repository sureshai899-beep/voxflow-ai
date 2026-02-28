import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Badge, PageLoader } from '../components/ui';
import { Plus, Trash2, ArrowRight, Save, X, Brain, Activity, Zap, ChevronRight, Search, Terminal, MessageSquare, Target } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchIntents, updateIntentDB, deleteIntentDB, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const IntentMapping = () => {
  const dispatch = useDispatch<AppDispatch>();
  const intents = useSelector((state: RootState) => state.intents);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState('Technical Support');
  const [phraseInputs, setPhraseInputs] = useState<{ [key: string]: string }>({});
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await dispatch(fetchIntents()).unwrap();
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handleDeleteIntent = async (id: string) => {
    try {
      await dispatch(deleteIntentDB(id)).unwrap();
    } catch (err) {
      dispatch(addNotification({ message: 'Deletion sequence disrupted.', type: 'error' }));
    }
  };

  const handleUpdateIntentAction = (id: string, newAction: string) => {
    const intent = intents.find(i => i.id === id);
    if (intent) {
      dispatch(updateIntentDB({ ...intent, action: newAction }));
    }
  };

  const handleAddPhrase = (intentId: string, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const val = phraseInputs[intentId]?.trim();
      const intent = intents.find(i => i.id === intentId);
      if (val && intent && !intent.phrases.includes(val)) {
        dispatch(updateIntentDB({ ...intent, phrases: [...intent.phrases, val] }));
        setPhraseInputs({ ...phraseInputs, [intentId]: '' });
      }
    }
  };

  const handleRemovePhrase = (intentId: string, phrase: string) => {
    const intent = intents.find(i => i.id === intentId);
    if (intent) {
      dispatch(updateIntentDB({ ...intent, phrases: intent.phrases.filter(p => p !== phrase) }));
    }
  };

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      dispatch(addNotification({ message: 'Matrix synced with neural core.', type: 'success' }));
    }, 2000);
  };

  const groups = useMemo(() => {
    const g = Array.from(new Set(intents.map(i => i.group_name)));
    return g.length > 0 ? g : ['General'];
  }, [intents]);

  const filteredIntents = intents.filter(i => i.group_name === selectedGroup || (selectedGroup === 'General' && !i.group_name));

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">NLP Training Interface</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Intent <br />Matrix.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Calibrate natural language patterns to orchestrate autonomous system responses and cognitive dispatches.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
            onClick={handleSync}
            isLoading={isSyncing}
          >
            {isSyncing ? 'Synchronizing Cluster...' : <><Save size={18} /> Sync Neural Core</>}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3 space-y-8">
          <Card className="p-8 bg-slate-950 border-none rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-10">
                <div className="p-3 bg-primary rounded-2xl shadow-2xl shadow-primary/20 animate-pulse"><Brain size={20} /></div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Clusters</p>
              </div>
              <div className="space-y-3">
                {groups.map((group, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedGroup(group)}
                    className={`w-full p-6 rounded-[2rem] transition-all flex items-center justify-between border-2 ${selectedGroup === group ? 'bg-white border-white text-slate-900 shadow-2xl shadow-white/5' : 'bg-white/5 border-transparent text-slate-500 hover:bg-white/10 hover:text-white'}`}
                  >
                    <span className="font-black text-[10px] uppercase tracking-widest">{group}</span>
                    <Badge variant={selectedGroup === group ? 'primary' : 'neutral'} className="font-black border-none text-[8px] px-2 py-0.5">
                      {intents.filter(it => it.group_name === group).length}
                    </Badge>
                  </button>
                ))}
              </div>
              <Button variant="secondary" className="w-full mt-10 h-14 bg-white/5 border-white/10 text-white hover:bg-white/10 rounded-2xl font-black uppercase text-[10px] tracking-widest border-none">
                <Plus size={16} /> New Cluster
              </Button>
            </div>
          </Card>

          <Card className="p-8 bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm text-center flex flex-col items-center">
            <div className="size-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 mb-6 shadow-inner"><Target size={32} /></div>
            <h4 className="font-black text-slate-900 uppercase tracking-tighter mb-2 text-sm">Cluster Accuracy</h4>
            <p className="text-4xl font-[950] text-slate-900 tracking-tighter mb-4">98.4%</p>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: '98.4%' }} transition={{ duration: 1.5 }} className="h-full bg-success" />
            </div>
          </Card>
        </div>

        <div className="lg:col-span-9 space-y-8">
          <div className="flex justify-between items-center px-4">
            <div className="flex items-center gap-4">
              <div className="size-2 rounded-full bg-primary animate-pulse" />
              <h2 className="font-black text-slate-900 text-lg uppercase tracking-tight">Active Nodes: {selectedGroup}</h2>
            </div>
            <Button className="h-12 px-6 rounded-xl bg-slate-900 text-white font-black uppercase text-[9px] tracking-widest shadow-xl shadow-slate-900/10 gap-2" onClick={() => {
              const name = prompt('Intent Name?');
              if (name) dispatch(updateIntentDB({ id: Math.random().toString(), name, group_name: selectedGroup, phrases: [], action: 'Response: Text Only' }));
            }}>
              <Plus size={16} /> Provision Intent Node
            </Button>
          </div>

          <AnimatePresence mode="popLayout">
            {filteredIntents.map((intent) => (
              <motion.div
                key={intent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <Card className="p-12 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm relative overflow-hidden group">
                  <div className="flex justify-between items-start mb-12">
                    <div className="flex items-center gap-4">
                      <div className="size-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 group-hover:text-primary transition-all shadow-inner">
                        <Zap size={20} />
                      </div>
                      <h3 className="font-[950] text-2xl text-slate-900 tracking-tighter uppercase leading-none">{intent.name}</h3>
                    </div>
                    <button className="text-slate-300 hover:text-error transition-all p-3 hover:bg-error/5 rounded-2xl" onClick={() => handleDeleteIntent(intent.id)}><Trash2 size={24} /></button>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-11 gap-10 items-start">
                    <div className="xl:col-span-5 space-y-6">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-3">
                        <MessageSquare size={14} /> Natural Language Vectors
                      </label>
                      <div className="bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] p-8 min-h-[160px] flex flex-wrap gap-3 content-start group-hover:bg-white group-hover:shadow-2xl transition-all group-hover:border-primary/10">
                        <AnimatePresence>
                          {intent.phrases.map(phrase => (
                            <motion.span
                              key={phrase}
                              initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                              className="bg-white text-[11px] font-black uppercase tracking-tight px-4 py-2 rounded-xl flex items-center gap-3 border border-slate-100 text-slate-700 shadow-sm"
                            >
                              {phrase}
                              <button className="text-slate-300 hover:text-error transition-colors" onClick={() => handleRemovePhrase(intent.id, phrase)}><X size={12} /></button>
                            </motion.span>
                          ))}
                        </AnimatePresence>
                        <input
                          type="text"
                          placeholder="Add signal vector + [Enter]"
                          className="bg-transparent text-[11px] outline-none min-w-[200px] flex-1 text-primary font-black uppercase tracking-widest placeholder:text-slate-300 ml-2"
                          value={phraseInputs[intent.id] || ''}
                          onChange={(e) => setPhraseInputs({ ...phraseInputs, [intent.id]: e.target.value })}
                          onKeyDown={(e) => handleAddPhrase(intent.id, e)}
                        />
                      </div>
                    </div>

                    <div className="hidden xl:flex xl:col-span-1 h-full items-center justify-center text-slate-100">
                      <ArrowRight size={40} strokeWidth={3} className="group-hover:translate-x-2 transition-transform duration-500" />
                    </div>

                    <div className="xl:col-span-5 space-y-6">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-3">
                        <Terminal size={14} /> Autonomous Mutation Logic
                      </label>
                      <div className="relative group/sel">
                        <select
                          className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-10 py-8 text-sm text-slate-900 font-black uppercase tracking-tighter focus:border-primary/20 outline-none appearance-none cursor-pointer group-hover/sel:bg-white group-hover/sel:shadow-2xl transition-all"
                          value={intent.action}
                          onChange={(e) => handleUpdateIntentAction(intent.id, e.target.value)}
                        >
                          <optgroup label="System Actions">
                            <option>Action: Send Password Reset Email</option>
                            <option>Action: Provision API Token</option>
                            <option>Action: Lock Substrate Node</option>
                          </optgroup>
                          <optgroup label="Routing Logic">
                            <option>Action: Escalate to Billing Tier</option>
                            <option>Transfer: Human Operator</option>
                            <option>Transfer: Technical Level 2</option>
                          </optgroup>
                          <optgroup label="Passive Responses">
                            <option>Response: Neural Text Export</option>
                            <option>Response: Silent Handshake</option>
                          </optgroup>
                        </select>
                        <ChevronRight size={24} className="absolute right-10 top-1/2 -translate-y-1/2 rotate-90 text-primary pointer-events-none group-hover/sel:scale-110 transition-transform" />
                      </div>
                      <div className="px-10 py-5 bg-slate-950 rounded-3xl flex items-center justify-between shadow-2xl overflow-hidden relative">
                        <div className="absolute inset-0 bg-primary/10 opacity-20 pointer-events-none" />
                        <div className="flex items-center gap-3 relative z-10">
                          <Activity size={16} className="text-primary" />
                          <span className="text-[10px] font-black uppercase text-slate-400">Trigger Frequency: <span className="text-white">Low</span></span>
                        </div>
                        <div className="size-2 rounded-full bg-success relative z-10 shadow-[0_0_10px_rgba(16,185,129,1)]" />
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredIntents.length === 0 && (
            <div className="py-48 text-center border-4 border-dashed border-slate-100 rounded-[4rem] bg-slate-50/50 flex flex-col items-center gap-8">
              <div className="size-24 bg-white rounded-3xl flex items-center justify-center text-slate-200 shadow-xl border border-slate-50 opacity-50"><Brain size={48} /></div>
              <p className="text-slate-300 font-black uppercase tracking-[0.4em] text-xs italic">Memory Substrate Empty: Provision new intent node.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntentMapping;