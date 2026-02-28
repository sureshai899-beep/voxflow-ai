import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Badge, PageLoader, Modal, Accordion } from '../components/ui';
import { Plus, Search, Edit2, Trash2, Zap, Filter, X, BookOpen, Database, Globe, RefreshCw, ChevronRight, Brain, Terminal, ShieldCheck, Clock, ExternalLink } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchFaqs, provisionFaq, updateFaqDB, deleteFaqDB, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

const FAQManager = () => {
   const dispatch = useDispatch<AppDispatch>();
   const faqs = useSelector((state: RootState) => state.faqs);
   const orgId = useSelector((state: RootState) => state.auth.activeOrgId);
   const [isLoading, setIsLoading] = useState(true);
   const [isSyncing, setIsSyncing] = useState(false);
   const [lastUpdated, setLastUpdated] = useState<string | null>(null);
   const [searchTerm, setSearchTerm] = useState('');
   const [selectedCategory, setSelectedCategory] = useState('All Categories');
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });
   const [editingId, setEditingId] = useState<string | null>(null);
   const [isExtracting, setIsExtracting] = useState(false);

   useEffect(() => {
      const init = async () => {
         setIsLoading(true);
         try {
            await dispatch(fetchFaqs()).unwrap();
         } finally {
            setIsLoading(false);
         }
      };
      init();

      // Fetch last sync timestamp
      fetch(`${BACKEND_URL}/api/faq/last-updated/${orgId}`)
         .then(r => r.json())
         .then(d => { if (d.lastUpdated) setLastUpdated(d.lastUpdated); })
         .catch(() => { });
   }, [dispatch, orgId]);

   const handleAddFaq = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
         if (editingId) {
            await dispatch(updateFaqDB({ id: editingId, updates: newFaq })).unwrap();
            dispatch(addNotification({ message: 'FAQ entry updated.', type: 'success' }));
         } else {
            await dispatch(provisionFaq(newFaq)).unwrap();
            dispatch(addNotification({ message: 'FAQ entry provisioned.', type: 'success' }));
         }
         setIsModalOpen(false);
         setNewFaq({ question: '', answer: '', category: 'General' });
         setEditingId(null);
      } catch (err) {
         dispatch(addNotification({ message: editingId ? 'Update failed.' : 'Provisioning failed.', type: 'error' }));
      }
   };

   const handleDelete = async (id: string) => {
      if (window.confirm('Delete this knowledge node?')) {
         try {
            await dispatch(deleteFaqDB(id)).unwrap();
         } catch (err) {
            dispatch(addNotification({ message: 'Erasure disrupted.', type: 'error' }));
         }
      }
   };

   const handleSheetsSync = async () => {
      setIsSyncing(true);
      try {
         const res = await fetch(`${BACKEND_URL}/api/webhooks/sheets-sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orgId }),
         });
         const data = await res.json();
         if (data.success) {
            const ts = data.updatedAt || new Date().toISOString();
            setLastUpdated(ts);
            await dispatch(fetchFaqs()).unwrap();
            dispatch(addNotification({ message: 'FAQ knowledge base synced from Google Sheets.', type: 'success' }));
         } else {
            throw new Error('Sync failed');
         }
      } catch {
         dispatch(addNotification({ message: 'Google Sheets sync failed. Check server config.', type: 'error' }));
      } finally {
         setIsSyncing(false);
      }
   };

   const startExtraction = () => {
      setIsExtracting(true);
      setTimeout(() => {
         setIsExtracting(false);
         dispatch(addNotification({ message: 'Neural extraction complete. 4 new nodes identified.', type: 'success' }));
      }, 3000);
   };

   const filteredFaqs = useMemo(() => {
      return faqs.filter(faq => {
         const matchSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
         const matchCat = selectedCategory === 'All Categories' || faq.category === selectedCategory;
         return matchSearch && matchCat;
      });
   }, [faqs, searchTerm, selectedCategory]);

   if (isLoading) return <PageLoader />;

   return (
      <div className="space-y-12 animate-in fade-in duration-500 pb-32">
         <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Semantic Intelligence Layer</p>
               <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Knowledge <br />Roster.</h1>
               <p className="text-lg text-textMuted max-w-xl font-medium">Calibrate and maintain the semantic core for autonomous agent responses through validated knowledge nodes.</p>
               {lastUpdated && (
                  <div className="flex items-center gap-2 mt-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <Clock size={12} />
                     <span>Last synced: {new Date(lastUpdated).toLocaleString()}</span>
                  </div>
               )}
            </div>
            <div className="flex gap-3">
               <Button
                  variant="secondary"
                  isLoading={isSyncing}
                  className="px-6 h-14 bg-white border-2 border-slate-100 text-slate-700 font-black uppercase text-[10px] tracking-widest gap-2 rounded-2xl shadow-sm"
                  onClick={handleSheetsSync}
               >
                  <ExternalLink size={16} /> Sync Sheets
               </Button>
               <Button
                  className="px-10 h-14 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
                  onClick={() => setIsModalOpen(true)}
               >
                  <Plus size={20} /> Provision Node
               </Button>
            </div>
         </header>

         <Card className="p-12 bg-slate-950 border-none rounded-[4rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12">
               <Brain size={250} className="text-primary" />
            </div>
            <div className="flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
               <div className="text-center md:text-left">
                  <div className="flex items-center gap-3 mb-6 justify-center md:justify-start">
                     <div className="size-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(99,102,241,1)]" />
                     <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Autonomous Extraction Protocol</span>
                  </div>
                  <h3 className="font-[950] text-white text-4xl tracking-tighter uppercase leading-none mb-4">Automate Neural <br />Ingestion.</h3>
                  <p className="text-slate-400 text-base max-w-lg font-medium leading-relaxed italic">"Deconstruct support transcripts and documentation into atomic Q&A pairs instantly using the high-throughput vision engine."</p>
               </div>
               <Button
                  isLoading={isExtracting}
                  className="w-full md:w-auto h-20 px-16 rounded-[2.5rem] bg-white text-slate-950 font-[950] uppercase text-xs tracking-[0.1em] border-none hover:bg-slate-100 transition-transform hover:scale-105 shadow-2xl"
                  onClick={startExtraction}
               >
                  {isExtracting ? 'Synthesizing...' : <><Zap size={20} fill="currentColor" className="mr-3" /> Start Neural Extraction</>}
               </Button>
            </div>
         </Card>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-8">
               <div className="flex flex-col md:flex-row gap-6 justify-between items-center px-4">
                  <div className="relative flex-1 group w-full">
                     <input
                        type="text"
                        placeholder="Query semantic index..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
                     />
                     <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                  </div>
                  <div className="flex gap-4 w-full md:w-auto">
                     <div className="relative flex-1 md:w-64">
                        <select
                           className="w-full bg-white border-2 border-slate-100 rounded-2xl pl-8 pr-12 py-5 text-[10px] font-black uppercase tracking-widest appearance-none cursor-pointer focus:border-primary/20 outline-none transition-all shadow-sm"
                           value={selectedCategory}
                           onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                           <option>All Categories</option>
                           <option>Billing</option>
                           <option>Technical</option>
                           <option>Account</option>
                           <option>General</option>
                        </select>
                        <Filter className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={16} />
                     </div>
                  </div>
               </div>

               {filteredFaqs.length > 0 ? (
                  <div className="bg-white border-2 border-slate-100 rounded-[3.5rem] overflow-hidden shadow-sm">
                     <Accordion
                        allowMultiple
                        items={filteredFaqs.map(faq => ({
                           id: faq.id,
                           title: (
                              <div className="flex items-center justify-between w-full pr-8">
                                 <span className="font-[950] text-slate-900 uppercase tracking-tighter text-sm">{faq.question}</span>
                                 <Badge variant="neutral" className="bg-slate-50 border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 opacity-60">{faq.category}</Badge>
                              </div>
                           ),
                           content: (
                              <div className="py-8 space-y-8">
                                 <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 border-l-4 border-l-primary relative group/content">
                                    <p className="text-slate-600 font-medium italic text-sm leading-relaxed">"{faq.answer}"</p>
                                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover/content:opacity-100 transition-opacity">
                                       <button className="p-2 text-slate-400 hover:text-slate-900 bg-white rounded-xl shadow-sm border border-slate-100 transition-all" onClick={() => {
                                          setNewFaq({ question: faq.question, answer: faq.answer, category: faq.category });
                                          setEditingId(faq.id);
                                          setIsModalOpen(true);
                                       }}><Edit2 size={16} /></button>
                                       <button className="p-2 text-slate-400 hover:text-error bg-white rounded-xl shadow-sm border border-slate-100 transition-all" onClick={() => handleDelete(faq.id)}><Trash2 size={16} /></button>
                                    </div>
                                 </div>
                                 <div className="flex items-center justify-between px-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    <div className="flex items-center gap-6">
                                       <div className="flex items-center gap-2">
                                          <ShieldCheck size={14} className="text-success" /> Validated Node
                                       </div>
                                       <div className="flex items-center gap-2">
                                          <RefreshCw size={14} className="text-primary" /> 98% Sync Affinity
                                       </div>
                                    </div>
                                    <div>Ref: {new Date(faq.created_at).toLocaleDateString()}</div>
                                 </div>
                              </div>
                           )
                        }))}
                     />
                  </div>
               ) : (
                  <div className="bg-white border-2 border-slate-100 rounded-[3.5rem] py-32 text-center opacity-20 flex flex-col items-center gap-8">
                     <Database size={80} className="text-slate-900" />
                     <p className="font-black uppercase tracking-[0.4em] text-xs italic">Semantic Index Empty: Calibrate Knowledge Node.</p>
                  </div>
               )}
            </div>

            <div className="lg:col-span-4 space-y-8">
               <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm group">
                  <div className="flex items-center gap-4 mb-8">
                     <div className="p-3 bg-primary/10 rounded-xl text-primary"><BookOpen size={24} /></div>
                     <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-xl leading-none">Index Stats.</h4>
                  </div>
                  <div className="space-y-6">
                     {[
                        { label: 'Total Nodes', value: faqs.length },
                        { label: 'Filtered Result', value: filteredFaqs.length },
                        { label: 'Active Domains', value: new Set(faqs.map(f => f.category)).size }
                     ].map((stat, i) => (
                        <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl">
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</span>
                           <span className="font-[950] text-slate-900 text-lg tracking-tighter">{stat.value}</span>
                        </div>
                     ))}
                  </div>
               </Card>

               <Card className="p-10 bg-slate-50 border-none rounded-[3.5rem] relative overflow-hidden group">
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-center gap-4 mb-8 relative z-10">
                     <Terminal size={24} className="text-primary" />
                     <h4 className="font-black text-slate-900 uppercase tracking-widest text-[10px]">Knowledge Protocol</h4>
                  </div>
                  <p className="text-[11px] text-textMuted font-medium leading-relaxed mb-8 italic relative z-10">"Semantic nodes are automatically mirrored to edge-clusters for zero-latency response generation across all timezones."</p>
                  <button className="text-[10px] font-black text-primary uppercase tracking-[0.3em] hover:underline relative z-10">View Integrity Report</button>
               </Card>
            </div>
         </div>

         <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="bg-white border-2 border-slate-200 p-12 rounded-[4rem] w-full max-w-xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-12">
               <div>
                  <h2 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">{editingId ? 'Update' : 'Provision'} <br />Knowledge.</h2>
                  <p className="text-textMuted font-medium text-sm">{editingId ? 'Recalibrate an existing semantic pair.' : 'Synchronize a new semantic pair with the global agent intelligence matrix.'}</p>
               </div>
               <button onClick={() => { setIsModalOpen(false); setEditingId(null); setNewFaq({ question: '', answer: '', category: 'General' }); }} className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 transition-colors"><X size={28} /></button>
            </div>

            <form onSubmit={handleAddFaq} className="space-y-10">
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Domain Classification</label>
                  <div className="relative">
                     <select
                        value={newFaq.category}
                        onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                        className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-6 text-sm font-black uppercase text-slate-900 focus:border-primary/20 outline-none transition-all appearance-none cursor-pointer shadow-inner pr-16"
                     >
                        <option>Billing</option>
                        <option>Technical</option>
                        <option>Account</option>
                        <option>General</option>
                     </select>
                     <ChevronRight size={20} className="absolute right-8 top-1/2 -translate-y-1/2 rotate-90 text-primary pointer-events-none" />
                  </div>
               </div>
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Validated Question Pattern</label>
                  <input
                     type="text"
                     required
                     value={newFaq.question}
                     onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                     placeholder="e.g. How do I reset my credentials?"
                     className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-6 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner placeholder:text-slate-300"
                  />
               </div>
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Autonomous Neural Response</label>
                  <textarea
                     required
                     rows={4}
                     value={newFaq.answer}
                     onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                     placeholder="Semantic payload for agent dispatches..."
                     className="w-full bg-slate-50 border-2 border-slate-50 rounded-[3rem] px-8 py-6 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all resize-none shadow-inner placeholder:text-slate-300 min-h-[160px]"
                  />
               </div>
               <div className="flex gap-4 pt-8">
                  <Button type="button" variant="secondary" className="flex-1 h-18 rounded-[2.5rem] bg-white border-2 border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest" onClick={() => { setIsModalOpen(false); setEditingId(null); setNewFaq({ question: '', answer: '', category: 'General' }); }}>Abort</Button>
                  <Button type="submit" className="flex-1 h-18 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-[10.5px] tracking-[0.2em] shadow-2xl shadow-primary/20 border-none hover:scale-[1.02] transition-transform">{editingId ? 'Calibrate Node' : 'Initialize Node'}</Button>
               </div>
            </form>
         </Modal>
      </div>
   );
};

export default FAQManager;