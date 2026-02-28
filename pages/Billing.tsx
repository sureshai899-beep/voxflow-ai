import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, ProgressBar, Modal, Select } from '../components/ui';
import { Check, Download, CreditCard, Lock, Search, ArrowRight, ArrowLeft, X, ShoppingCart, ShieldCheck, RefreshCw, Zap, TrendingUp, History, CreditCard as CardIcon, ChevronRight, Terminal, Globe } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchBillingHistory } from '../store/slices';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Billing = () => {
  const dispatch = useDispatch<AppDispatch>();
  const history = useSelector((state: RootState) => state.billing);
  const [activeTab, setActiveTab] = useState('Fiscal Ledger');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchBillingHistory());
  }, [dispatch]);

  const [historyDateRange, setHistoryDateRange] = useState('Last 90 days');
  const [upgradeRequest, setUpgradeRequest] = useState<{ plan: string, price: string, cycle: string } | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  useEffect(() => {
    if (location.state && location.state.upgradeRequest) {
      setUpgradeRequest(location.state.upgradeRequest);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleConfirmUpgrade = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setUpgradeRequest(null);
      setActiveTab('Substrate Tier');
    }, 2000);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Fiscal Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Billing <br />& Quota.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Manage your organizational subscription tier, financial handshakes, and computational unit consumption.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
            onClick={() => navigate('/app/upgrade')}
          >
            <Zap size={20} fill="currentColor" /> Upgrade Substrate
          </Button>
        </div>
      </header>

      <div className="flex gap-1.5 p-1.5 bg-slate-100 rounded-[2.5rem] border border-slate-200 shadow-inner w-fit">
        {['Fiscal Ledger', 'Substrate Tier', 'Financial Links'].map(t => (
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
        {activeTab === 'Substrate Tier' ? (
          <motion.div
            key="tier"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 p-12 bg-slate-950 border-none rounded-[4rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-16">
                    <div>
                      <div className="flex items-center gap-4 mb-4">
                        <h2 className="text-5xl font-[950] tracking-tighter uppercase leading-none">Pro <br />Node Tier</h2>
                        <Badge variant="success" className="animate-pulse border-none px-4 py-2 font-[950] uppercase tracking-widest text-[10px] shadow-[0_0_15px_rgba(16,185,129,0.5)]">Currently Active</Badge>
                      </div>
                      <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.4em]">Renewal Identification: <span className="text-white">Oct 25, 2024</span></p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-baseline justify-end gap-2">
                        <span className="text-6xl font-[950] tracking-tighter">$199</span>
                        <span className="text-slate-400 font-black uppercase text-xs tracking-widest">/ mo</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                    {[
                      '10,000 Neural Invocations / mo',
                      'Advanced Predictive Analytics',
                      '24/7 Priority Neural Support',
                      'Custom Intent Mapping Clusters',
                      'Infinite API Keys & Webhooks',
                      'Bi-directional Voice Synthesis'
                    ].map((feat, i) => (
                      <div key={i} className="flex items-center gap-5 group/feat">
                        <div className="size-8 rounded-xl bg-primary/20 flex items-center justify-center group-hover/feat:bg-primary transition-colors duration-500 shadow-lg">
                          <Check size={18} className="text-primary group-hover/feat:text-white" />
                        </div>
                        <span className="text-slate-300 font-black uppercase tracking-tight text-[11px] group-hover/feat:text-white transition-colors">{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-4">
                    <Button
                      className="h-16 px-12 rounded-[2rem] bg-white text-slate-950 font-[950] uppercase text-xs tracking-widest border-none hover:scale-105 transition-transform shadow-2xl"
                      onClick={() => setUpgradeRequest({ plan: 'Pro Node Tier', price: '$199', cycle: 'monthly' })}
                    >
                      Modify Subscription
                    </Button>
                    <Button variant="secondary" className="h-16 px-12 rounded-[2rem] bg-white/5 border-white/10 text-white hover:bg-white/10 font-bold">
                      View Feature Matrix
                    </Button>
                  </div>
                </div>
              </Card>

              <div className="space-y-8">
                <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm flex flex-col items-center justify-center text-center group">
                  <div className="size-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 mb-8 shadow-inner border border-slate-50 group-hover:scale-110 transition-transform">
                    <TrendingUp size={32} />
                  </div>
                  <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-2 leading-none">Usage <br />Metrics.</h4>
                  <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-6">"You are currently utilizing 42% of your neural invocation quota for this cycle."</p>
                  <div className="w-full space-y-3">
                    <ProgressBar value={42} className="h-4 rounded-full bg-slate-100" />
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <span>4.2k Used</span>
                      <span className="text-primary">10k Limit</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-10 bg-slate-50 border-2 border-slate-50 rounded-[3.5rem] flex flex-col items-center justify-center text-center group cursor-help hover:bg-white hover:border-slate-100 transition-all">
                  <div className="p-4 bg-white rounded-2xl text-slate-300 mb-6 shadow-xl border border-slate-50"><ShieldCheck size={32} /></div>
                  <h4 className="font-[950] text-slate-900 uppercase tracking-tighter mb-2">Enterprise Lock</h4>
                  <p className="text-xs text-textMuted font-medium italic mb-8 leading-relaxed px-6">"Organizational data is siloed and hardware-encrypted under your current Pro tier."</p>
                  <button className="text-primary font-[950] uppercase text-[9px] tracking-widest hover:underline">Compliance Docs</button>
                </Card>
              </div>
            </div>
          </motion.div>
        ) : activeTab === 'Fiscal Ledger' ? (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row gap-6 justify-between items-center px-4">
              <div className="relative flex-1 group w-full">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Query invoice ledger..."
                  className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
                />
              </div>
              <div className="w-full md:w-64">
                <Select
                  options={['Last 30 days', 'Last 90 days', 'Fiscal Year 2024']}
                  value={historyDateRange}
                  onChange={setHistoryDateRange}
                />
              </div>
            </div>

            <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative group">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-400 text-[9px] font-black uppercase tracking-[0.3em] border-b border-slate-100">
                    <tr>
                      <th className="px-12 py-6">Invoice Node</th>
                      <th className="px-6 py-6">Temporal Stamp</th>
                      <th className="px-6 py-6">Description Matrix</th>
                      <th className="px-6 py-6">Fiscal Amount</th>
                      <th className="px-6 py-6">Protocol State</th>
                      <th className="px-12 py-6 text-right">Download</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {history.map((item, i) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors group/row">
                        <td className="px-12 py-8 font-mono text-[11px] text-slate-400 font-bold group-hover/row:text-primary transition-colors">{item.id}</td>
                        <td className="px-6 py-8">
                          <div className="flex flex-col">
                            <span className="text-slate-900 font-black text-xs uppercase tracking-tight">{item.date}</span>
                            <span className="text-slate-400 font-bold text-[9px] uppercase tracking-widest mt-1">Synchronized</span>
                          </div>
                        </td>
                        <td className="px-6 py-8 font-[950] text-slate-700 uppercase text-[11px] tracking-widest leading-none">{item.description}</td>
                        <td className="px-6 py-8 text-slate-900 font-[950] text-lg tracking-tighter">{item.amount}</td>
                        <td className="px-6 py-8">
                          <Badge variant={item.status === 'Paid' ? 'success' : item.status === 'Pending' ? 'neutral' : 'error'} className="border-none font-[950] text-[9px] uppercase tracking-widest px-4 py-1.5 shadow-sm">
                            {item.status}
                          </Badge>
                        </td>
                        <td className="px-12 py-8 text-right">
                          <button className="p-4 hover:bg-white rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-100 hover:shadow-xl group-hover/row:scale-110">
                            <Download size={20} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-12 py-8 bg-slate-50/50 border-t border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <History size={16} /> Total Ledger Depth: {history.length} Dispatches
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-slate-300">|</span>
                  <button className="text-primary hover:underline">Fiscal Integrity Report</button>
                </div>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="payment"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10"
          >
            <Card className="lg:col-span-7 p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
              <div className="flex items-center gap-4 mb-16">
                <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner"><Lock size={20} /></div>
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Financial Link Identification</h3>
              </div>

              <div className="space-y-10">
                <div className="space-y-4">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cardholder Entity (Authorized Identity)</label>
                  <input type="text" placeholder="Identity Name" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-6 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner placeholder:text-slate-200" />
                </div>

                <div className="space-y-4">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Protocol Identifier (Pan)</label>
                  <div className="relative">
                    <CardIcon className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                    <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] pl-20 pr-8 py-6 text-sm font-mono tracking-[0.3em] font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner placeholder:text-slate-200" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Expiry</label>
                    <input type="text" placeholder="MM / YY" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-8 py-6 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner placeholder:text-slate-200" />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Security CVC</label>
                    <div className="relative">
                      <input type="password" placeholder="***" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-8 py-6 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner placeholder:text-slate-200" />
                      <Lock className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-300 opacity-50" size={18} />
                    </div>
                  </div>
                </div>

                <div className="pt-10 flex justify-end gap-4 border-t border-slate-50">
                  <Button variant="secondary" className="px-10 h-16 rounded-[2.5rem] bg-white border-2 border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest">Abort</Button>
                  <Button className="px-12 h-16 bg-primary hover:bg-primaryHover text-white font-[950] uppercase text-[10px] tracking-[0.2em] shadow-2xl shadow-primary/20 rounded-[2.5rem] border-none">Commit Financial Link</Button>
                </div>
              </div>
            </Card>

            <div className="lg:col-span-5 space-y-8">
              <Card className="p-12 bg-slate-950 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="size-24 bg-white/5 rounded-[2.5rem] border border-white/10 flex items-center justify-center text-primary mb-10 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-2xl">
                    <ShieldCheck size={40} />
                  </div>
                  <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-4 leading-none text-white">Encrypted <br />Vault-0.</h3>
                  <p className="text-slate-400 text-sm font-medium italic mb-10 leading-relaxed px-4">"Financial tokens are hardware-isolated and never stored within the application substrate. Transmissions occur via redundant proxy nodes."</p>
                  <div className="w-full space-y-4">
                    <div className="flex items-center gap-4 bg-white/5 p-5 rounded-2xl border border-white/10">
                      <Globe size={18} className="text-slate-500" />
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Global PCI-DSS Level 1</span>
                    </div>
                    <div className="flex items-center gap-4 bg-white/5 p-5 rounded-2xl border border-white/10">
                      <Terminal size={18} className="text-slate-500" />
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">AES-GCM Authenticated</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal isOpen={!!upgradeRequest} onClose={() => setUpgradeRequest(null)} className="p-0 border-none bg-transparent w-full max-w-xl">
        {upgradeRequest && (
          <div className="bg-slate-950 border-none p-12 rounded-[4.5rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,1)] text-white relative overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />

            <div className="flex justify-between items-start mb-16 relative z-10">
              <div className="flex items-center gap-6">
                <div className="bg-primary/20 p-5 rounded-[2rem] text-primary shadow-2xl shadow-primary/20 border border-primary/10">
                  <ShoppingCart size={32} strokeWidth={3} />
                </div>
                <div>
                  <h2 className="text-4xl font-[950] tracking-tighter uppercase leading-[0.8] mb-3">Authorize <br />Upgrade.</h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">Provisioning Tier-0x</p>
                </div>
              </div>
              <button onClick={() => setUpgradeRequest(null)} className="text-slate-500 hover:text-white transition-colors p-3 hover:bg-white/5 rounded-2xl"><X size={28} /></button>
            </div>

            <div className="bg-white/5 rounded-[3rem] p-10 border border-white/10 mb-12 relative z-10 group hover:bg-white/[0.07] transition-all">
              <div className="flex justify-between items-center mb-6">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocol Tier</span>
                <span className="font-[950] text-primary text-2xl tracking-tighter uppercase">{upgradeRequest.plan}</span>
              </div>
              <div className="flex justify-between items-center mb-10">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Temporal Cycle</span>
                <span className="text-white font-[950] uppercase tracking-widest text-[11px] px-4 py-1.5 bg-white/5 rounded-xl">{upgradeRequest.cycle}</span>
              </div>
              <div className="h-px bg-white/10 mb-10"></div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Fiscal Liability</span>
                <div className="text-right">
                  <span className="font-[950] text-white text-5xl tracking-tighter leading-none">{upgradeRequest.price}</span>
                  <span className="text-xs text-slate-500 font-black uppercase tracking-widest ml-2">/ {upgradeRequest.cycle === 'monthly' ? 'mo' : 'yr'}</span>
                </div>
              </div>
            </div>

            <div className="mb-16 relative z-10">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6 ml-1">Financial Link</h4>
              <div className="flex items-center justify-between p-8 border-2 border-white/5 rounded-[2.5rem] bg-white/5 group hover:border-primary/20 transition-all cursor-pointer">
                <div className="flex items-center gap-6">
                  <CardIcon size={32} className="text-slate-400 group-hover:text-primary transition-colors" />
                  <div>
                    <p className="text-white font-[950] text-lg uppercase tracking-tight">Visa Node .... 4242</p>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Expiry 12/25 • Priority Protocol</p>
                  </div>
                </div>
                <ChevronRight size={24} className="text-slate-500" />
              </div>
            </div>

            <div className="flex gap-6 relative z-10">
              <Button variant="secondary" className="flex-1 h-20 rounded-[2.5rem] bg-white/5 border-none text-white hover:bg-white/10 font-[950] uppercase text-[10px] tracking-widest" onClick={() => setUpgradeRequest(null)}>Abort</Button>
              <Button
                className="flex-1 h-20 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-[0_20px_50px_rgba(99,102,241,0.3)] border-none hover:scale-[1.02] transition-transform"
                onClick={handleConfirmUpgrade}
                isLoading={isProcessingPayment}
              >
                {isProcessingPayment ? 'Syncing...' : 'Authorize Dispatch'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Billing;