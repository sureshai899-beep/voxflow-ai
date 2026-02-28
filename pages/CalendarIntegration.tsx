import React, { useState, useEffect } from 'react';
import { Card, Button, Toggle, Badge, PageLoader } from '../components/ui';
import { CheckCircle2, Calendar, Clock, AlertCircle, XCircle, Plus, ChevronRight, Globe, ShieldCheck, Mail, Grid, Settings, RefreshCw, Layers, Zap, ArrowUpRight, UserCheck, Command, X } from 'lucide-react';
import { calendarService } from '../services/calendar';
import { motion, AnimatePresence } from 'framer-motion';

const CalendarIntegration = () => {
    const [autoSchedule, setAutoSchedule] = useState(true);
    const [isConnected, setIsConnected] = useState(calendarService.isConnected());
    const [duration, setDuration] = useState('30 Minutes');
    const [isLoading, setIsLoading] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        const token = calendarService.extractTokenFromHash();
        if (token) {
            setIsConnected(true);
        }
    }, []);

    const handleDisconnect = () => {
        calendarService.disconnect();
        setIsConnected(false);
    };

    const handleConnect = () => {
        calendarService.initiateGoogleOAuth();
    };

    const handleSync = () => {
        setIsSyncing(true);
        setTimeout(() => setIsSyncing(false), 2000);
    };

    if (isLoading) return <PageLoader />;

    return (
        <div className="space-y-12 animate-in fade-in duration-500 pb-32">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Neural Scheduling Substrate</p>
                    <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Calendar <br />Integration.</h1>
                    <p className="text-lg text-textMuted max-w-xl font-medium">Synchronize your cognitive agents with global scheduling hubs to automate high-fidelity meeting orchestration.</p>
                </div>
                <div className="flex gap-4">
                    <Button
                        className="px-10 h-16 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
                        onClick={handleSync}
                        isLoading={isSyncing}
                    >
                        <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} /> Sync Protocol
                    </Button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-10">
                    <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-12 px-4">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner"><Layers size={21} /></div>
                                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Connection Protocol State</h3>
                            </div>
                            <div className="flex items-center gap-3 bg-slate-50 px-5 py-2 rounded-xl border border-slate-50">
                                <div className={`size-2 rounded-full ${isConnected ? 'bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]' : 'bg-slate-300'}`} />
                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">SUBSTRATE: <span className={isConnected ? "text-success" : "text-slate-400"}>{isConnected ? 'LIVE' : 'IDLE'}</span></span>
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {isConnected ? (
                                <motion.div
                                    key="connected"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    className="bg-slate-50 border-2 border-slate-50 rounded-[3.5rem] p-12 flex flex-col md:flex-row items-center justify-between gap-10 group-hover:bg-white group-hover:shadow-2xl transition-all duration-500"
                                >
                                    <div className="flex items-center gap-10">
                                        <div className="relative">
                                            <div className="size-28 rounded-[2.5rem] border-4 border-white shadow-2xl overflow-hidden group-hover:scale-105 transition-transform duration-500">
                                                <img src="https://ui-avatars.com/api/?name=Sundar+Pichai&background=6366f1&color=fff&bold=true" className="size-full object-cover" alt="User" />
                                            </div>
                                            <div className="absolute -bottom-3 -right-3 bg-success rounded-[1.25rem] p-3 border-4 border-white shadow-2xl">
                                                <UserCheck size={20} className="text-white" />
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-3xl font-[950] text-slate-900 uppercase tracking-tighter leading-none mb-3">Sundar Pichai</h4>
                                            <p className="text-xs text-textMuted font-bold uppercase tracking-widest flex items-center gap-3">
                                                <Mail size={14} className="text-primary" /> sundar.pichai@google.com
                                            </p>
                                            <div className="flex gap-2 mt-6">
                                                <Badge variant="success" className="border-none font-black text-[8px] uppercase tracking-[0.2em] px-4 py-2 shadow-sm rounded-lg">Primary Node</Badge>
                                                <Badge variant="neutral" className="bg-white border-slate-100 text-slate-400 font-black text-[8px] uppercase tracking-[0.2em] px-4 py-2 shadow-sm rounded-lg">G-Suite API v4.2</Badge>
                                            </div>
                                        </div>
                                    </div>
                                    <Button variant="secondary" className="px-10 h-16 bg-white border-2 border-slate-100 text-slate-400 hover:text-error hover:border-error/20 hover:bg-error/5 rounded-[1.75rem] font-black uppercase text-[10px] tracking-[0.2em] transition-all shadow-sm" onClick={handleDisconnect}>Terminate Bridge</Button>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="disconnected"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="bg-slate-50 border-4 border-slate-50 border-dashed rounded-[4rem] p-24 flex flex-col items-center justify-center text-center group-hover:bg-white group-hover:shadow-2xl transition-all duration-700 relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="size-24 rounded-[2rem] bg-white flex items-center justify-center mb-10 shadow-2xl text-slate-200 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 relative z-10">
                                        <Calendar size={48} strokeWidth={1.5} />
                                    </div>
                                    <h3 className="text-4xl font-[950] text-slate-900 uppercase tracking-tighter leading-none mb-6 relative z-10">Zero Account <br />Persistence.</h3>
                                    <p className="text-base text-textMuted font-medium italic mb-12 max-w-sm px-6 relative z-10">"Synchronize a Google Enterprise hub to enable autonomous scheduling sub-routines and temporal collision avoidance."</p>
                                    <Button className="h-18 px-16 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-[0_20px_50px_rgba(99,102,241,0.3)] border-none gap-4 hover:scale-105 transition-transform relative z-10" onClick={handleConnect}>
                                        <Plus size={24} /> Provision Google Node
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Card>

                    <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
                        <div className="flex items-center gap-4 mb-14 px-4">
                            <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner"><Settings size={21} /></div>
                            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Autonomous Configuration Matrix</h3>
                        </div>

                        <div className="space-y-12">
                            <div className="flex items-center justify-between p-10 bg-slate-50 border-2 border-slate-50 rounded-[3rem] hover:bg-white hover:border-primary/20 hover:shadow-2xl transition-all duration-500 group/row">
                                <div className="flex-1">
                                    <h4 className="text-xl font-[950] text-slate-900 uppercase tracking-tighter mb-2 group-hover/row:text-primary transition-colors">Automatic Orchestration</h4>
                                    <p className="text-sm text-textMuted font-medium italic">"Allow the neural agent to commit temporal events directly to the substrate without manual parity cycles."</p>
                                </div>
                                <Toggle enabled={autoSchedule} onChange={setAutoSchedule} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-5">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Default Node Identity (Title)</label>
                                    <div className="relative">
                                        <Command size={18} className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-300" />
                                        <input type="text" defaultValue="VoxFlow Intelligence Demo with {{Lead}}" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] pl-16 pr-8 py-6 text-slate-900 font-black text-sm focus:border-primary/20 outline-none transition-all shadow-inner focus:bg-white" />
                                    </div>
                                </div>
                                <div className="space-y-5">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Temporal Quota (Duration)</label>
                                    <div className="relative">
                                        <select
                                            className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-8 py-6 text-slate-900 font-black uppercase text-[10px] tracking-[0.2em] focus:border-primary/20 outline-none appearance-none cursor-pointer shadow-inner focus:bg-white"
                                            value={duration}
                                            onChange={(e) => setDuration(e.target.value)}
                                        >
                                            <option>15 Minutes</option>
                                            <option>30 Minutes</option>
                                            <option>60 Minutes</option>
                                            <option>90 Minutes</option>
                                        </select>
                                        <div className="absolute right-8 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
                                            <ChevronRight size={20} className="rotate-90" />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-5">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Substrate Padding: Ingress (Pre)</label>
                                    <div className="relative">
                                        <Clock className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input type="number" defaultValue="15" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] pl-16 pr-8 py-6 text-slate-900 font-black text-sm focus:border-primary/20 outline-none transition-all shadow-inner focus:bg-white" />
                                        <span className="absolute right-8 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-300 uppercase">Minutes</span>
                                    </div>
                                </div>
                                <div className="space-y-5">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Substrate Padding: Egress (Post)</label>
                                    <div className="relative">
                                        <Clock className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input type="number" defaultValue="15" className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] pl-16 pr-8 py-6 text-slate-900 font-black text-sm focus:border-primary/20 outline-none transition-all shadow-inner focus:bg-white" />
                                        <span className="absolute right-8 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-300 uppercase">Minutes</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-16 pt-10 border-t border-slate-50 flex justify-end">
                            <Button className="h-20 px-16 rounded-[2.5rem] font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary/20 bg-primary hover:bg-primaryHover text-white gap-4 border-none hover:scale-105 transition-transform">
                                <RefreshCw size={24} /> Commit Schedule Node
                            </Button>
                        </div>
                    </Card>
                </div>

                <div className="lg:col-span-4 space-y-10">
                    <Card className="p-12 bg-slate-950 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                        <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 pointer-events-none">
                            <Grid size={200} className="text-primary" />
                        </div>
                        <div className="relative z-10 flex flex-col items-center text-center">
                            <div className="size-24 bg-primary/20 rounded-[2.5rem] flex items-center justify-center text-primary mb-10 shadow-2xl shadow-primary/20 border border-primary/10 group-hover:scale-110 transition-transform duration-500 animate-pulse">
                                <Zap size={40} fill="currentColor" />
                            </div>
                            <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-6 leading-none text-white whitespace-nowrap">Neural Sync <br />Substrate.</h3>
                            <p className="text-slate-400 text-xs font-medium italic mb-12 leading-relaxed px-6">"Direct-to-chip synchronization performs bidirectional state verification every 120 seconds to guarantee zero temporal collision."</p>

                            <div className="w-full space-y-4">
                                {[
                                    { label: 'Signal Priority', value: 'High', color: 'text-primary' },
                                    { label: 'Conflict Delta', value: '0.0ms', color: 'text-success' },
                                    { label: 'Encryption PKI', value: 'AES-256', color: 'text-slate-400' }
                                ].map((item, i) => (
                                    <div key={i} className="flex justify-between items-center px-6 py-5 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                                        <span className={`text-xs font-black uppercase tracking-widest ${item.color}`}>{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>

                    <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm group">
                        <div className="flex items-center justify-between mb-10">
                            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Active Sub-Nodes</h3>
                            <Badge variant="primary" className="border-none font-[950] uppercase text-[9px] tracking-widest px-4 py-1.5 shadow-sm">2 Synchronized</Badge>
                        </div>
                        <div className="space-y-4">
                            {[
                                { name: 'Primary Core (Sundar)', active: true, primary: true },
                                { name: 'Team Strategy B1', active: true, primary: false },
                                { name: 'Personal Buffer', active: false, primary: false }
                            ].map((cal, i) => (
                                <div key={i} className={`flex items-center justify-between p-6 rounded-[2.5rem] border-2 transition-all duration-500 ${cal.active ? 'bg-slate-50 border-slate-50 hover:bg-white hover:border-primary/20 hover:shadow-xl' : 'bg-white border-slate-50 opacity-40 hover:opacity-100'}`}>
                                    <div className="flex items-center gap-5">
                                        <div className={`size-6 rounded-lg border-2 flex items-center justify-center transition-all ${cal.active ? 'bg-primary border-primary text-white shadow-lg' : 'border-slate-200 bg-white shadow-inner'}`}>
                                            {cal.active && <Check size={14} strokeWidth={3} />}
                                        </div>
                                        <span className={`text-[11px] font-[950] uppercase tracking-tighter ${cal.active ? 'text-slate-900' : 'text-slate-400'}`}>{cal.name}</span>
                                    </div>
                                    {cal.primary && <Badge variant="neutral" className="bg-slate-950 border-none text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-md">MASTER</Badge>}
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-8 py-4 text-[10px] font-black text-primary uppercase tracking-widest hover:underline flex items-center justify-center gap-2">
                            Provision External Node <ArrowUpRight size={14} />
                        </button>
                    </Card>

                    <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm flex flex-col items-center justify-center text-center group overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-45 pointer-events-none text-slate-900">
                            <ShieldCheck size={100} />
                        </div>
                        <div className="size-20 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-200 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform">
                            <ShieldCheck size={36} />
                        </div>
                        <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-4">Security Vault</h4>
                        <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-6">"Calendar tokens are hardware-encrypted and never traverse the application substrate beyond the master Node context."</p>
                        <div className="flex items-center gap-3">
                            <div className="size-2 rounded-full bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,.5)]" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">OAuth 2.0 Hardened</span>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

const Check = ({ size, className, strokeWidth }: any) => <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth || 3} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>;

export default CalendarIntegration;
