import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, PageLoader } from '../components/ui';
import { Phone, MoreVertical, Plus, Search, X, ShieldCheck, Globe, ChevronRight, Hash, Terminal, Zap, Signal, RefreshCw, Smartphone, ArrowUpRight, Shield, Layers, Filter, XCircle, Settings } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchPhoneNumbers, provisionPhoneNumber, releasePhoneNumber, selectAllPhoneNumbers, addNotification } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const PhoneNumbers = () => {
  const dispatch = useDispatch<AppDispatch>();
  const numbers = useSelector(selectAllPhoneNumbers);
  const loading = useSelector((state: RootState) => state.phoneNumbers.loading);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [newNumber, setNewNumber] = useState({ country: 'US', areaCode: '' });
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    dispatch(fetchPhoneNumbers());
  }, [dispatch]);

  const handleAddNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNumber.areaCode) return;

    setIsProvisioning(true);
    try {
      await dispatch(provisionPhoneNumber({ areaCode: newNumber.areaCode, label: 'New Infrastructure Node' })).unwrap();
      dispatch(addNotification({ message: 'Telecom node successfully provisioned.', type: 'success' }));
      setIsAddModalOpen(false);
      setNewNumber({ country: 'US', areaCode: '' });
    } catch (err: any) {
      dispatch(addNotification({ message: 'Provisioning failed: ' + (err.message || 'Unknown error'), type: 'error' }));
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleReleaseNumber = async (id: string, number: string) => {
    if (window.confirm(`Permanently release ${number} from your perimeter? This cannot be undone.`)) {
      try {
        await dispatch(releasePhoneNumber(id)).unwrap();
        dispatch(addNotification({ message: 'Number released from signal matrix.', type: 'warning' }));
      } catch (err) {
        dispatch(addNotification({ message: 'Release sequence failed.', type: 'error' }));
      }
    }
  };

  const handleSync = () => {
    setIsSyncing(true);
    dispatch(fetchPhoneNumbers()).finally(() => {
      setTimeout(() => setIsSyncing(false), 800);
    });
  };

  const filteredNumbers = numbers.filter(item => {
    const matchesSearch = item.number.includes(searchQuery) || (item.label && item.label.toLowerCase().includes(searchQuery.toLowerCase())) || (item.assigned_agent_id && item.assigned_agent_id.toLowerCase().includes(searchQuery.toLowerCase()));

    if (filter === 'All') return matchesSearch;
    if (filter === 'Active') return matchesSearch && item.status === 'active';
    if (filter === 'Unassigned') return matchesSearch && !item.assigned_agent_id;

    return matchesSearch;
  });

  if (loading && numbers.length === 0) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Telecom Infrastructure Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Telecom <br />Nodes.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Provision and orchestrate programmatic phone identifiers across global carrier networks with sub-30ms signaling latency.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus size={20} /> Provision Identifier
          </Button>
          <Button
            className="px-8 h-16 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
            onClick={handleSync}
            isLoading={isSyncing}
          >
            <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} /> Sync Matrix
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <div className="flex flex-col md:flex-row gap-6 items-center px-4">
            <div className="flex-1 relative group w-full">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
              <input
                type="text"
                placeholder="Query provisioned telecom nodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
              />
            </div>
            <div className="flex gap-2 p-1.5 bg-slate-100 rounded-[2.5rem] border border-slate-200 shadow-inner w-full md:w-auto">
              {['All', 'Active', 'Unassigned'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-8 py-3.5 rounded-[2rem] transition-all font-[950] uppercase text-[10px] tracking-widest ${filter === f ? 'bg-white text-primary shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative group">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-slate-400 text-[9px] font-black uppercase tracking-[0.4em] border-b border-slate-100">
                  <tr>
                    <th className="px-12 py-6">Node Identifier</th>
                    <th className="px-6 py-6">Substrate Label</th>
                    <th className="px-6 py-6">Neural Mapping</th>
                    <th className="px-6 py-6 text-center">Protocol Integrity</th>
                    <th className="px-12 py-6 text-right">Encoded Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  <AnimatePresence mode="popLayout">
                    {filteredNumbers.map((item, i) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="hover:bg-slate-50/80 transition-colors group/row"
                      >
                        <td className="px-12 py-8">
                          <div className="flex items-center gap-5">
                            <div className="size-14 rounded-[1.25rem] bg-white border-2 border-slate-100 flex items-center justify-center text-slate-300 group-hover/row:text-primary group-hover/row:border-primary/20 transition-all shadow-sm group-hover/row:scale-105">
                              <Smartphone size={22} />
                            </div>
                            <div>
                              <span className="font-mono text-lg font-black text-slate-900 tracking-tighter group-hover/row:text-primary transition-colors">{item.number}</span>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">E.164 FORMATED</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-8">
                          <Badge variant="primary" className="font-black border-none uppercase text-[8px] px-4 py-2 tracking-[0.2em] shadow-sm bg-slate-950 text-white rounded-lg">{item.label}</Badge>
                        </td>
                        <td className="px-6 py-8">
                          {/* Map agent status logic */}
                          {!item.assigned_agent_id ? (
                            <div className="flex items-center gap-3 text-slate-300">
                              <XCircle size={14} />
                              <span className="text-[10px] font-black uppercase italic tracking-widest">Unassigned Node</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-4 bg-primary/5 border-2 border-primary/5 rounded-2xl px-5 py-2.5 w-fit group-hover/row:bg-primary group-hover/row:text-white transition-all cursor-pointer">
                              <div className={`size-2 rounded-full bg-primary animate-pulse group-hover/row:bg-white`} />
                              <span className="font-black text-primary group-hover/row:text-white text-[10px] uppercase tracking-widest leading-none">Agent-{item.assigned_agent_id.substring(0, 4)}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-8 text-center">
                          <div className="flex flex-col items-center gap-2">
                            <Badge variant={item.status === 'active' ? 'success' : 'warning'} className="font-black border-none uppercase text-[8px] px-4 py-1.5 tracking-[0.2em] shadow-sm rounded-lg">
                              {item.status}
                            </Badge>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map(b => <div key={b} className={`h-1 w-2.5 rounded-full ${item.status === 'active' ? 'bg-success/40' : 'bg-warning/40'}`} />)}
                            </div>
                          </div>
                        </td>
                        <td className="px-12 py-8 text-right">
                          <div className="flex justify-end gap-3 opacity-0 group-hover/row:opacity-100 transition-all translate-x-4 group-hover/row:translate-x-0">
                            <button className="p-3 bg-white border-2 border-slate-100 rounded-xl text-slate-400 hover:text-slate-900 hover:shadow-xl transition-all"><Settings size={18} /></button>
                            <button
                              onClick={() => handleReleaseNumber(item.id, item.number)}
                              className="p-3 bg-white border-2 border-slate-100 rounded-xl text-slate-400 hover:text-error hover:border-error/20 hover:shadow-xl transition-all"
                            >
                              <MoreVertical size={18} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {filteredNumbers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-64 text-center">
                        <div className="flex flex-col items-center gap-10 opacity-20">
                          <Smartphone size={100} className="text-slate-900 animate-pulse" />
                          <p className="text-slate-300 font-[950] uppercase tracking-[0.5em] text-sm italic">Telecom Ledger Empty: Awaiting Identifier Provisioning.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-12 py-10 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <div className="flex items-center gap-10">
                <div className="flex items-center gap-3"><ShieldCheck size={18} className="text-success" /> FCC/ROHS Regulatory Integrity Verified</div>
                <span className="text-slate-200">|</span>
                <div className="flex items-center gap-3"><Signal size={18} /> Direct-to-Carrier Handshake Active</div>
              </div>
              <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
                <div className="size-2.5 rounded-full bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,.5)]" />
                Provisioning Capacity: High
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <Card className="p-12 bg-slate-950 border-none rounded-[5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 pointer-events-none">
              <Signal size={250} className="text-primary" />
            </div>
            <div className="relative z-10 text-center flex flex-col items-center">
              <div className="size-24 bg-primary/20 rounded-[2.5rem] flex items-center justify-center text-primary mb-10 shadow-2xl shadow-primary/20 border border-primary/10 group-hover:scale-110 transition-transform duration-500 animate-pulse">
                <Zap size={40} fill="currentColor" />
              </div>
              <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-6 leading-none text-white whitespace-nowrap">Instant <br />Sync Core.</h3>
              <p className="text-slate-400 text-xs font-medium italic mb-12 leading-relaxed px-6">"Direct-to-carrier phone identifiers provisioned in &lt;30s across 40+ countries via the global signaling substrate."</p>

              <div className="w-full space-y-4">
                {[
                  { label: 'Carrier Latency', value: '12ms', color: 'text-success' },
                  { label: 'Signaling Buffer', value: 'High', color: 'text-primary' },
                  { label: 'PKI Encryption', value: 'STIR/SHAKEN', color: 'text-slate-400' }
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between items-center px-6 py-5 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</span>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-14 w-full pt-10 border-t border-white/5">
                <Button variant="secondary" className="w-full h-20 rounded-[2.5rem] bg-white text-slate-950 font-[950] uppercase text-[10px] tracking-[0.2em] border-none hover:bg-slate-100 transition-transform hover:scale-105 shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
                  Global Coverage Matrix
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm flex flex-col items-center justify-center text-center group overflow-hidden relative transition-all hover:bg-slate-50/50">
            <div className="absolute -top-10 -left-10 p-12 opacity-5 scale-150 -rotate-12 pointer-events-none text-slate-900">
              <Terminal size={100} />
            </div>
            <div className="p-5 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-200 mb-8 border border-slate-100 shadow-inner group-hover:scale-110 transition-transform relative z-10">
              <Terminal size={36} />
            </div>
            <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-4 relative z-10">Carrier Ledger</h4>
            <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-8 relative z-10">"Provisioning history and regulatory documentation are archived for high-fidelity compliance audits across regional domains."</p>
            <div className="flex items-center gap-3 relative z-10 bg-slate-100 px-6 py-2 rounded-xl border border-slate-100">
              <Globe size={16} className="text-primary" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Global Regulatory Verified</span>
            </div>
          </Card>

          <Card className="p-12 bg-primary/5 border-2 border-primary/10 rounded-[4rem] flex flex-col items-center justify-center text-center group">
            <Layers size={48} className="text-primary mb-8" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Telecom Partition v4.2</p>
            <div className="flex items-center gap-4 text-slate-900 font-black text-xs uppercase tracking-widest bg-white px-8 py-4 rounded-[1.5rem] shadow-xl border border-primary/10">
              <Signal size={20} className="text-primary" /> Active Hub: Region-01
            </div>
          </Card>
        </div>
      </div>

      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} className="p-0 border-none bg-transparent w-full max-w-xl">
        <div className="bg-white border-none p-16 rounded-[5rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,0.3)] relative overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-start mb-16 relative z-10">
            <div>
              <h2 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-6">Initialize <br />Telecom Node.</h2>
              <p className="text-textMuted font-medium text-sm italic">Provision a global carrier identifier and map it to your neural network.</p>
            </div>
            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-300 hover:text-slate-900 transition-colors p-4 hover:bg-slate-50 rounded-[1.5rem]"><X size={36} /></button>
          </div>
          <form onSubmit={handleAddNumber} className="space-y-12 relative z-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Regulatory Regional Domain</label>
              <div className="relative group/input">
                <select
                  disabled={isProvisioning}
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-10 py-7 text-sm font-black text-slate-900 focus:border-primary/20 focus:bg-white outline-none appearance-none cursor-pointer shadow-inner pr-20 transition-all"
                  value={newNumber.country}
                  onChange={(e) => setNewNumber({ ...newNumber, country: e.target.value })}
                >
                  <option value="US">North America Domain (+1)</option>
                  <option value="UK">United Kingdom Domain (+44)</option>
                  <option value="CA">Canada Mainland (+1)</option>
                  <option value="AU">Australia Domain (+61)</option>
                </select>
                <div className="absolute right-10 top-1/2 -translate-y-1/2 pointer-events-none text-primary flex items-center gap-3">
                  <div className="w-[1px] h-8 bg-slate-200 mr-2" />
                  <Globe size={28} />
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Local Area Vector (Prefix)</label>
              <div className="relative group/input">
                <Hash className="absolute left-10 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/input:text-primary transition-colors" size={24} />
                <input
                  disabled={isProvisioning}
                  type="text"
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] pl-20 pr-10 py-7 text-sm font-black text-slate-900 focus:border-primary/20 focus:bg-white outline-none transition-all shadow-inner placeholder:text-slate-200"
                  placeholder="e.g. 415 (San Francisco)"
                  value={newNumber.areaCode}
                  onChange={(e) => setNewNumber({ ...newNumber, areaCode: e.target.value })}
                  autoFocus
                />
              </div>
            </div>
            <div className="flex gap-6 pt-10">
              <Button type="button" variant="secondary" className="flex-1 h-20 rounded-[2.5rem] bg-white border-2 border-slate-100 text-slate-400 font-[950] uppercase text-[10px] tracking-widest hover:bg-slate-50" onClick={() => setIsAddModalOpen(false)} disabled={isProvisioning}>Abort</Button>
              <Button
                type="submit"
                isLoading={isProvisioning}
                className="flex-1 h-20 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.3em] shadow-2xl shadow-primary/20 border-none gap-4 hover:scale-[1.02] transition-transform"
              >
                {isProvisioning ? 'PROVISIONING...' : <><Zap size={24} fill="currentColor" /> Request Node</>}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

// Removed unused XCircle constant since we imported it from lucide-react (or need to ensure it's imported if not standard)
// Note: XCircle is not in Lucide by default, usually XCircle is what we want. Checking imports.
// Ah, the original code defined it inline. Let's keep using XCircle from Lucide if available or redefine.
// Since I added XCircle to imports in the first chunk, I should remove this definition to avoid conflict or keep if I didn't import.
// I imported XCircle in the first chunk. So I should delete this.

export default PhoneNumbers;