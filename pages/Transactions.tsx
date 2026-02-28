import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal } from '../components/ui';
import { DollarSign, TrendingUp, History, Search, Calendar, Download, RefreshCw, ArrowUpRight, ArrowDownLeft, MoreVertical, ShieldCheck, Globe, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Transactions = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [refillAmount, setRefillAmount] = useState(100);
    const [isSavingSettings, setIsSavingSettings] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const transactions = [
        { id: 'TX_001', date: '2023-11-20', description: 'Neural Usage Quota - Tier 2', amount: '-$149.00', status: 'Settled', type: 'debit' },
        { id: 'TX_002', date: '2023-11-18', description: 'Credit Buffer Refill', amount: '+$500.00', status: 'Settled', type: 'credit' },
        { id: 'TX_003', date: '2023-11-15', description: 'Provisioning Fee: +1 (415) Node', amount: '-$12.50', status: 'Settled', type: 'debit' },
        { id: 'TX_004', date: '2023-11-12', description: 'SLA Integrity Rebate', amount: '+$45.00', status: 'Pending', type: 'credit' },
        { id: 'TX_005', date: '2023-11-10', description: 'Advanced Analysis Export', amount: '-$5.00', status: 'Settled', type: 'debit' },
        { id: 'TX_006', date: '2023-11-08', description: 'Compute Cluster Scale', amount: '-$25.00', status: 'Settled', type: 'debit' },
        { id: 'TX_007', date: '2023-11-05', description: 'API Ingress Fee', amount: '-$0.50', status: 'Settled', type: 'debit' },
    ];

    const handleSync = () => {
        setIsSyncing(true);
        setTimeout(() => setIsSyncing(false), 2000);
    };

    const handleSaveSettings = () => {
        setIsSavingSettings(true);
        setTimeout(() => {
            setIsSavingSettings(false);
            setIsSettingsOpen(false);
        }, 1500);
    };

    const filteredTransactions = transactions.filter(tx =>
        tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    const paginatedTransactions = filteredTransactions.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    return (
        <div className="space-y-12 animate-in fade-in duration-500 pb-32">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Organizational Fiscal Archive</p>
                    <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Financial <br />Ledger.</h1>
                    <p className="text-lg text-textMuted max-w-xl font-medium">Historical record of all financial handshakes, resource allocations, and computational unit settlements.</p>
                </div>
                <div className="flex gap-4">
                    <Button
                        className="px-10 h-16 bg-slate-950 hover:bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-900/10 rounded-2xl border-none"
                        onClick={handleSync}
                        isLoading={isSyncing}
                    >
                        {isSyncing ? 'Synchronizing Archive...' : <><RefreshCw size={20} /> Sync Ledger</>}
                    </Button>
                </div>
            </header>

            <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} className="bg-white border-none p-12 rounded-[4rem] w-full max-w-lg shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)]">
                <div className="text-center">
                    <div className="size-20 bg-primary/10 rounded-[2rem] flex items-center justify-center text-primary mx-auto mb-8">
                        <DollarSign size={32} />
                    </div>
                    <h2 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase mb-4">Refill Protocol</h2>
                    <p className="text-slate-500 font-medium mb-12 italic">"Configure hardware-level automated credit buffer injection thresholds."</p>

                    <div className="space-y-6 mb-12 text-left">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Injection Threshold ($)</label>
                        <input
                            type="number"
                            value={refillAmount}
                            onChange={(e) => setRefillAmount(Number(e.target.value))}
                            className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-5 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner"
                        />
                    </div>

                    <div className="flex gap-4">
                        <Button variant="secondary" className="flex-1 h-18 rounded-3xl" onClick={() => setIsSettingsOpen(false)}>Cancel</Button>
                        <Button className="flex-1 h-18 rounded-3xl" onClick={handleSaveSettings} isLoading={isSavingSettings}>Update Matrix</Button>
                    </div>
                </div>
            </Modal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { label: 'Total Fiscal Burn', value: '$2,482.50', icon: DollarSign, color: 'text-error', trend: '+12% from last cycle' },
                    { label: 'Credit Buffer Balance', value: '$845.00', icon: TrendingUp, color: 'text-success', trend: 'Auto-refill enabled' },
                    { label: 'Pending Settlements', value: '$45.00', icon: History, color: 'text-warning', trend: 'Processing in Node cluster' }
                ].map((stat, i) => (
                    <Card key={i} className="p-10 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-8">
                            <div className={`p-4 rounded-2xl bg-slate-50 border border-slate-50 group-hover:bg-white group-hover:shadow-xl transition-all ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <Badge variant="neutral" className="bg-slate-50 border-none px-3 py-1 font-black uppercase text-[8px] tracking-widest text-slate-400">Live Telemetry</Badge>
                        </div>
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">{stat.label}</h3>
                        <p className="text-4xl font-[950] text-slate-900 tracking-tighter mb-4">{stat.value}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{stat.trend}</p>
                    </Card>
                ))}
            </div>

            <div className="space-y-8">
                <div className="flex flex-col md:flex-row gap-6 justify-between items-center px-4">
                    <div className="relative flex-1 group w-full">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Query financial archive ID or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
                        />
                    </div>
                    <div className="flex gap-4 w-full md:w-auto">
                        <button className="flex items-center gap-3 px-8 py-5 rounded-[2rem] bg-white border-2 border-slate-100 text-[10px] font-black uppercase text-slate-400 hover:text-slate-900 transition-all shadow-sm">
                            <Calendar size={18} /> Temporal Range
                        </button>
                        <button className="flex items-center gap-3 px-8 py-5 rounded-[2rem] bg-slate-900 text-white border-none text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-2xl shadow-slate-900/10">
                            <Download size={18} /> Export Protocol
                        </button>
                    </div>
                </div>

                <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative group">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-slate-400 text-[9px] font-black uppercase tracking-[0.3em] border-b border-slate-100">
                                <tr>
                                    <th className="px-12 py-6">Transaction ID</th>
                                    <th className="px-6 py-6 font-mono">Temporal stamp</th>
                                    <th className="px-6 py-6">Description Node</th>
                                    <th className="px-6 py-6">Fiscal Amount</th>
                                    <th className="px-6 py-6">Protocol State</th>
                                    <th className="px-12 py-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                <AnimatePresence initial={false} mode="wait">
                                    {paginatedTransactions.map((tx) => (
                                        <motion.tr
                                            key={tx.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="hover:bg-slate-50 transition-colors group/row"
                                        >
                                            <td className="px-12 py-8 font-mono text-xs font-bold text-slate-400 group-hover/row:text-primary transition-colors">{tx.id}</td>
                                            <td className="px-6 py-8">
                                                <div className="flex flex-col">
                                                    <span className="text-slate-900 font-[950] text-xs uppercase tracking-tight">{tx.date}</span>
                                                    <span className="text-[9px] text-slate-400 font-black uppercase tracking-[0.1em] mt-1">UTC-0 Synchronization</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-8">
                                                <div className="flex items-center gap-3">
                                                    <div className={`size-8 rounded-lg flex items-center justify-center ${tx.type === 'credit' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                                                        {tx.type === 'credit' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                                                    </div>
                                                    <span className="font-bold text-slate-700 text-xs uppercase tracking-tight">{tx.description}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-8">
                                                <span className={`text-lg font-[950] tracking-tighter ${tx.type === 'credit' ? 'text-success' : 'text-slate-900'}`}>{tx.amount}</span>
                                            </td>
                                            <td className="px-6 py-8">
                                                <Badge variant={tx.status === 'Settled' ? 'success' : 'warning'} className="border-none font-[950] text-[9px] uppercase tracking-widest px-4 py-1.5 shadow-sm">
                                                    {tx.status}
                                                </Badge>
                                            </td>
                                            <td className="px-12 py-8 text-right">
                                                <button className="p-3 text-slate-300 hover:text-slate-900 transition-all p-3 hover:bg-white hover:shadow-lg rounded-2xl"><MoreVertical size={20} /></button>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                                {paginatedTransactions.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="py-24 text-center text-slate-300 font-black uppercase tracking-widest text-xs opacity-40">Mutation buffer empty for current query vector.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <ShieldCheck size={14} className="text-success" /> End-to-End Financial Encryption Protocol Active
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-2 rounded-xl border border-slate-200 bg-white disabled:opacity-30 hover:bg-slate-50 transition-colors"
                            >
                                <ArrowDownLeft size={16} className="rotate-45" />
                            </button>
                            <div className="flex items-center gap-1">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`size-8 rounded-xl text-[10px] font-black transition-all ${currentPage === i + 1 ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-slate-100 text-slate-400'}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-2 rounded-xl border border-slate-200 bg-white disabled:opacity-30 hover:bg-slate-50 transition-colors"
                            >
                                <ArrowUpRight size={16} className="rotate-45" />
                            </button>
                        </div>

                        <div className="flex items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <div className="flex items-center gap-2">
                                <Globe size={14} />
                                Master Node: <span className="text-slate-900 uppercase">Frankfurt (fra-01)</span>
                            </div>
                            <span className="text-slate-300">|</span>
                            <div className="flex items-center gap-2 text-primary">
                                <Terminal size={14} />
                                State: Synchronized
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="p-12 bg-slate-950 border-none rounded-[4rem] text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                    <div className="relative z-10">
                        <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-12">Fiscal Sovereignty</h3>
                        <p className="text-3xl font-[950] tracking-tighter uppercase mb-8 leading-tight">Automated <br />Refill Protocol.</p>
                        <p className="text-slate-400 text-sm font-medium italic mb-12 leading-relaxed italic max-w-sm">"Automatically authorize a credit buffer injection when the organization balance drops below ${refillAmount}.00."</p>
                        <div className="flex items-center justify-between p-8 bg-white/5 border border-white/10 rounded-[2.5rem] group-hover:bg-white/10 transition-all">
                            <div className="flex items-center gap-4">
                                <div className="size-3 rounded-full bg-success animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Protocol Enabled</span>
                            </div>
                            <Button variant="secondary" className="bg-white text-slate-950 rounded-2xl font-[950] uppercase text-[10px] tracking-widest h-14 border-none hover:bg-slate-100 shadow-2xl px-8" onClick={() => setIsSettingsOpen(true)}>Modify Settings</Button>
                        </div>
                    </div>
                </Card>
                <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm flex flex-col items-center justify-center text-center group">
                    <div className="size-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform">
                        <History size={40} />
                    </div>
                    <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-2">Immutable Ledger</h4>
                    <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-12">"Each transaction record is signed with a unique SHA-256 fingerprint to ensure ledger integrity and SAR-compliance."</p>
                    <button className="text-[10px] font-black text-primary uppercase tracking-[0.3em] hover:underline">Download Integrity Report</button>
                </Card>
            </div>
        </div>
    );
};

export default Transactions;
