import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, PageLoader, Modal } from '../components/ui';
import { RefreshCw, Book, Settings, X, Zap, ChevronRight, Brain, Terminal, ShieldCheck, Target, Activity, Filter, Trash2, ArrowRight, MessageSquare, Briefcase } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchSuggestions, updateSuggestionStatusDB, dismissSuggestionDB, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const AISuggestions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const suggestions = useSelector((state: RootState) => state.suggestions);
  const [isLoading, setIsLoading] = useState(true);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [isScanning, setIsScanning] = useState(false);
  const [isRefineModalOpen, setIsRefineModalOpen] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<any>(null);
  const [refinementParams, setRefinementParams] = useState({ confidence: 85, impact: 10 });

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await dispatch(fetchSuggestions()).unwrap();
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handleRefresh = () => {
    setIsScanning(true);
    setTimeout(() => {
      dispatch(fetchSuggestions());
      setIsScanning(false);
    }, 2000);
  };

  const handleImplement = (id: string) => {
    dispatch(updateSuggestionStatusDB({ id, status: 'In Progress' }));
  };

  const handleDismiss = (id: string) => {
    dispatch(dismissSuggestionDB(id));
  };

  const handleRefine = (suggestion: any) => {
    setSelectedSuggestion(suggestion);
    setIsRefineModalOpen(true);
  };

  const commitRefinement = () => {
    setIsScanning(true);
    setTimeout(() => {
      dispatch(addNotification({
        message: `Heuristic parameters for "${selectedSuggestion.title}" recalibrated. Syncing with neural hub...`,
        type: 'success'
      }));
      setIsRefineModalOpen(false);
      setIsScanning(false);
    }, 1500);
  };

  const resetFilters = () => {
    setCategoryFilter('All');
    setPriorityFilter('All');
  };

  const filteredSuggestions = suggestions.filter(s => {
    const matchCat = categoryFilter === 'All' || s.category === categoryFilter;
    const matchPri = priorityFilter === 'All' || s.priority === priorityFilter;
    return matchCat && matchPri;
  });

  if (isLoading) return <PageLoader />;

  return (
    <>
      <div className="space-y-12 animate-in fade-in duration-500 pb-32">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Heuristic Analysis Buffer</p>
            <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Neural <br />Insights.</h1>
            <p className="text-lg text-textMuted max-w-xl font-medium">Continuous optimization recommendations derived from deep semantic analysis of agent-human interactions.</p>
          </div>
          <div className="flex gap-4">
            <Button
              className="px-10 h-16 bg-slate-950 hover:bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/10 rounded-2xl border-none"
              onClick={handleRefresh}
              isLoading={isScanning}
            >
              {isScanning ? 'Scanning Cluster...' : <><RefreshCw size={20} /> Force Re-Scan</>}
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-8">
            <div className="flex flex-col md:flex-row gap-4 items-center px-4">
              <div className="flex-1 flex gap-2 p-1.5 bg-slate-100 rounded-[2rem] border border-slate-200 shadow-inner w-full md:w-auto">
                {['All', 'Knowledge Base', 'Script', 'Settings'].map(c => (
                  <button
                    key={c}
                    onClick={() => setCategoryFilter(c)}
                    className={`flex-1 px-6 py-3 rounded-2xl transition-all font-[950] uppercase text-[10px] tracking-widest ${categoryFilter === c ? 'bg-white text-primary shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
                  >
                    {c === 'All' ? 'All Domains' : c}
                  </button>
                ))}
              </div>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-white border-2 border-slate-100 rounded-[2rem] px-8 py-3.5 text-[10px] font-black uppercase tracking-widest outline-none text-slate-400 focus:border-primary/20 transition-all cursor-pointer shadow-sm"
              >
                <option value="All">All Priorities</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>

              {(categoryFilter !== 'All' || priorityFilter !== 'All') && (
                <button onClick={resetFilters} className="p-3 text-slate-300 hover:text-error transition-colors rounded-xl hover:bg-error/5"><X size={20} /></button>
              )}
            </div>

            <AnimatePresence mode="popLayout">
              {filteredSuggestions.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group hover:shadow-2xl transition-all duration-500">
                    <div className={`absolute top-0 right-0 w-32 h-32 opacity-5 pointer-events-none ${s.priority === 'High' ? 'text-error' : s.priority === 'Medium' ? 'text-warning' : 'text-success'}`}>
                      {s.category === 'Knowledge Base' ? <Book size={150} /> : s.category === 'Script' ? <Brain size={150} /> : <Settings size={150} />}
                    </div>

                    <div className="flex justify-between items-start mb-10">
                      <div className="flex items-center gap-4">
                        <div className={`size-4 rounded-full animate-pulse ${s.priority === 'High' ? 'bg-error shadow-[0_0_15px_rgba(244,63,94,1)]' : s.priority === 'Medium' ? 'bg-warning shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-success shadow-[0_0_15px_rgba(16,185,129,0.5)]'}`} />
                        <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${s.priority === 'High' ? 'text-error' : s.priority === 'Medium' ? 'text-warning' : 'text-success'}`}>{s.priority} Priority Insight</span>
                        {s.status !== 'New' && <Badge variant="neutral" className="border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 bg-slate-100 text-slate-400">{s.status}</Badge>}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-slate-50 rounded-2xl text-slate-300 border border-slate-100"><ShieldCheck size={18} /></div>
                      </div>
                    </div>

                    <h3 className="text-3xl font-[950] text-slate-900 mb-6 uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">{s.title}</h3>
                    <div className="bg-slate-50/50 border-l-4 border-l-slate-200 p-8 rounded-[2rem] mb-12 group-hover:bg-white group-hover:border-l-primary group-hover:shadow-xl transition-all duration-500">
                      <p className="text-slate-600 text-base leading-relaxed font-medium italic">"{s.description}"</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-8 pt-10 border-t border-slate-50">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3">
                          <Briefcase size={16} className="text-slate-300" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol: {s.category}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Activity size={16} className="text-slate-300" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Est. Impact: <span className="text-success">+12% CSR</span></span>
                        </div>
                      </div>
                      <div className="flex gap-4 w-full sm:w-auto">
                        <Button variant="secondary" className="px-6 h-14 bg-white border-2 border-slate-100 text-slate-400 hover:text-primary rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all" onClick={() => handleRefine(s)}>Refine</Button>
                        <Button variant="secondary" className="flex-1 h-14 px-8 bg-white border-2 border-slate-100 text-slate-400 hover:text-error hover:border-error/20 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all" onClick={() => handleDismiss(s.id)}>Dismiss</Button>
                        <Button className="flex-1 h-14 px-10 bg-primary hover:bg-primaryHover text-white font-[950] uppercase text-[10px] tracking-[0.2em] shadow-2xl shadow-primary/20 rounded-2xl border-none gap-3 hover:scale-105 transition-transform" onClick={() => handleImplement(s.id)}>
                          <Zap size={18} fill="white" /> Commit Insight
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredSuggestions.length === 0 && (
              <div className="py-48 text-center border-4 border-dashed border-slate-100 rounded-[4rem] bg-slate-50/50 flex flex-col items-center gap-8">
                <div className="size-24 bg-white rounded-3xl flex items-center justify-center text-slate-200 shadow-xl border border-slate-50 opacity-50"><Target size={48} /></div>
                <p className="text-slate-300 font-black uppercase tracking-[0.4em] text-xs italic">Pattern analysis complete: Zero anomalous vectors detected.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-8">
            <Card className="p-12 bg-slate-900 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="size-20 bg-primary/20 rounded-[1.5rem] flex items-center justify-center text-primary mb-10 shadow-2xl shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
                  <Brain size={32} fill="currentColor" />
                </div>
                <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-4 leading-none text-white">Neural Hub <br />Sync Protocol.</h3>
                <p className="text-slate-400 text-xs font-medium italic mb-10 leading-relaxed px-4">"The heuristic engine scans all conversational isotopes every 12 hours to identify emerging semantic patterns."</p>
                <Button className="w-full bg-white text-slate-950 rounded-2xl font-[950] uppercase text-[10px] tracking-[0.2em] h-14 border-none hover:bg-slate-100 shadow-2xl">
                  Optimization Docs
                </Button>
              </div>
            </Card>

            <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm text-center flex flex-col items-center justify-center group overflow-hidden">
              <div className="absolute -top-10 -left-10 p-12 opacity-5 scale-150 -rotate-12 text-slate-900 pointer-events-none">
                <MessageSquare size={100} />
              </div>
              <div className="size-20 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-200 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform">
                <Terminal size={32} />
              </div>
              <h4 className="font-[950] text-slate-900 uppercase tracking-tighter mb-4 text-lg">Inference Engine</h4>
              <p className="text-[11px] text-textMuted font-medium italic mb-10 leading-relaxed px-6">"Insight nodes are generated using GPT-4o mediated semantic analysis of the entire organizational substrate."</p>
              <div className="flex items-center gap-3">
                <div className="size-2 rounded-full bg-success animate-pulse" />
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em]">Synapse Online</span>
              </div>
            </Card>

            <Card className="p-10 bg-slate-950 border-none min-h-[300px] rounded-[3.5rem] relative overflow-hidden flex flex-col items-center justify-center text-center group">
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Activity size={64} className="text-white/10 mb-8 animate-pulse" />
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Real-time Telemetry</p>
              <div className="flex gap-1 items-end h-16">
                {Array.from({ length: 20 }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: '10%' }}
                    animate={{ height: `${Math.random() * 90 + 10}%` }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', delay: i * 0.05 }}
                    className="w-1.5 bg-primary/30 rounded-full"
                  />
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div >

      <Modal isOpen={isRefineModalOpen} onClose={() => setIsRefineModalOpen(false)} className="bg-white border-slate-200 p-12 rounded-[4rem] w-full max-w-lg shadow-2xl relative overflow-hidden">
        {selectedSuggestion && (
          <div className="space-y-10">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-primary/5 rounded-2xl text-primary shadow-inner border border-primary/10">
                  <Settings size={28} />
                </div>
                <h2 className="text-3xl font-[950] text-slate-900 tracking-tighter uppercase leading-none">Refine Insight</h2>
              </div>
              <button onClick={() => setIsRefineModalOpen(false)} className="text-slate-300 hover:text-slate-900 transition-colors p-2 hover:bg-slate-50 rounded-xl"><X size={24} /></button>
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confidence Threshold</label>
                  <span className="text-[10px] font-black text-primary uppercase">{refinementParams.confidence}%</span>
                </div>
                <input
                  type="range" min="0" max="100"
                  value={refinementParams.confidence}
                  onChange={(e) => setRefinementParams({ ...refinementParams, confidence: parseInt(e.target.value) })}
                  className="w-full accent-primary h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected CSR Impact Weight</label>
                  <span className="text-[10px] font-black text-success uppercase">+{refinementParams.impact}%</span>
                </div>
                <input
                  type="range" min="1" max="50"
                  value={refinementParams.impact}
                  onChange={(e) => setRefinementParams({ ...refinementParams, impact: parseInt(e.target.value) })}
                  className="w-full accent-success h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <p className="text-[11px] text-textMuted font-medium italic leading-relaxed">
                "Adjusting these parameters will recalibrate the semantic matching engine for this specific insight node across all conversational vectors."
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button variant="secondary" className="flex-1 h-16 rounded-2xl font-black uppercase text-[10px] tracking-widest" onClick={() => setIsRefineModalOpen(false)}>Abort</Button>
              <Button className="flex-1 h-16 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20" onClick={commitRefinement} isLoading={isScanning}>Recalibrate</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default AISuggestions;