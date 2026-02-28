import React, { useState } from 'react';
import { Card, Button, Badge, Toggle } from '../components/ui';
import { Shield, Users, PhoneForwarded, Mail, MessageCircle, MoreVertical, Plus, ChevronRight, Zap, Target, Layers, ArrowDownRight, GitBranch, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const EscalationProtocol = () => {
    const [protocols, setProtocols] = useState([
        { id: '1', name: 'Critical System Failure', trigger: 'Sentiment < -0.8', target: 'Tier 3 Support', method: 'Live Transfer', status: true },
        { id: '2', name: 'Billing Authentication', trigger: 'Keyword: "Refund"', target: 'Finance HQ', method: 'SMS Notification', status: true },
        { id: '3', name: 'Identity Hijack', trigger: 'Mismatched Voice ID', target: 'Security Ops', method: 'Force Terminate', status: false }
    ]);

    return (
        <div className="space-y-12 animate-in fade-in duration-500 pb-32 focus:outline-none">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Neural Routing Substrate</p>
                    <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Escalation <br />Protocol.</h1>
                    <p className="text-lg text-textMuted max-w-xl font-medium">Define complex conditional logic for autonomous agent handshakes and multi-tier human interventions.</p>
                </div>
                <div className="flex gap-4">
                    <Button className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none">
                        <Plus size={20} /> Provision Protocol
                    </Button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-8">
                    <div className="flex items-center justify-between px-4">
                        <div className="flex items-center gap-4">
                            <div className="size-2 rounded-full bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]" />
                            <h2 className="font-black text-slate-900 text-lg uppercase tracking-tight">Active Logic Matrix</h2>
                        </div>
                        <Badge variant="neutral" className="bg-slate-50 border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest px-4 py-1.5 focus:outline-none">{protocols.length} Operational Nodes</Badge>
                    </div>

                    <AnimatePresence>
                        {protocols.map((protocol, i) => (
                            <motion.div
                                key={protocol.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm relative overflow-hidden group hover:shadow-2xl transition-all duration-500">
                                    <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none">
                                        <GitBranch size={150} className="text-slate-900" />
                                    </div>

                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 relative z-10">
                                        <div className="flex-1 space-y-8">
                                            <div className="flex items-center gap-4">
                                                <div className={`size-12 rounded-2xl flex items-center justify-center border-2 transition-all ${protocol.status ? 'bg-primary/5 border-primary/20 text-primary group-hover:bg-primary group-hover:text-white' : 'bg-slate-50 border-slate-100 text-slate-300'}`}>
                                                    <Shield size={20} />
                                                </div>
                                                <div>
                                                    <h3 className={`text-2xl font-[950] tracking-tighter uppercase leading-none ${protocol.status ? 'text-slate-900' : 'text-slate-300'}`}>{protocol.name}</h3>
                                                    <p className="text-[10px] text-textMuted font-black uppercase tracking-widest mt-2 flex items-center gap-2">
                                                        <Target size={12} className="text-primary" /> Trigger:
                                                        <span className={`${protocol.status ? 'text-slate-900' : 'text-slate-400'}`}>{protocol.trigger}</span>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-10 bg-slate-50/50 border border-slate-50 p-8 rounded-[2.5rem] group-hover:bg-white transition-colors">
                                                <div className="space-y-3">
                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Routing Target</p>
                                                    <div className="flex items-center gap-3">
                                                        <Users size={16} className="text-primary" />
                                                        <span className="font-black text-slate-900 text-xs uppercase tracking-tight">{protocol.target}</span>
                                                    </div>
                                                </div>
                                                <div className="space-y-3 border-l border-slate-100 pl-10">
                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Dispatch Method</p>
                                                    <div className="flex items-center gap-3">
                                                        <PhoneForwarded size={16} className="text-accent" />
                                                        <span className="font-black text-slate-900 text-xs uppercase tracking-tight">{protocol.method}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-center gap-6 px-10 border-l border-slate-50 hidden md:flex">
                                            <Toggle enabled={protocol.status} onChange={() => { }} />
                                            <button className="text-slate-300 hover:text-slate-900 transition-colors p-3 hover:bg-slate-50 rounded-2xl"><MoreVertical size={24} /></button>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    <div className="px-10 py-16 border-4 border-dashed border-slate-100 rounded-[4rem] flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-slate-50/50 transition-all">
                        <div className="size-20 bg-white rounded-3xl shadow-xl border border-slate-50 flex items-center justify-center text-slate-200 group-hover:scale-110 transition-transform mb-8">
                            <Plus size={40} />
                        </div>
                        <h4 className="text-xl font-[950] text-slate-400 uppercase tracking-tighter">Expand Logic Substrate</h4>
                        <p className="text-xs text-slate-300 font-medium italic mt-2">Provision a new conditional routing node to the matrix.</p>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    <Card className="p-10 bg-slate-950 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
                        <div className="relative z-10 flex flex-col items-center text-center">
                            <div className="size-24 bg-primary/20 rounded-[2.5rem] flex items-center justify-center text-primary shadow-2xl shadow-primary/20 border border-primary/10 mb-10 group-hover/btn:scale-110 transition-transform duration-500 animate-pulse">
                                <Zap size={40} fill="currentColor" />
                            </div>
                            <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-4 leading-none text-white">Dynamic <br />Egress Core.</h3>
                            <p className="text-slate-400 text-sm font-medium italic mb-12 leading-relaxed px-4">"The routing core continuously evaluates conversational sentiment and keyword vectors to trigger instant sub-tier handshakes."</p>
                            <Button variant="secondary" className="w-full bg-white text-slate-950 rounded-2xl font-[950] uppercase text-[10px] tracking-[0.2em] h-16 border-none hover:bg-slate-100 transition-all shadow-2xl">
                                Protocol Diagnostics
                            </Button>
                        </div>
                    </Card>

                    <Card className="p-12 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm space-y-10 relative overflow-hidden">
                        <div className="absolute -bottom-10 -right-10 p-12 opacity-5 scale-150 rotate-45 text-slate-900 pointer-events-none">
                            <Layers size={100} />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-10">Matrix Reliability</h3>
                            <div className="space-y-8">
                                {[
                                    { label: 'Signal Success', value: '100%', color: 'text-success' },
                                    { label: 'Handover Delta', value: '< 200ms', color: 'text-primary' },
                                    { label: 'Uptime Protocol', value: 'High', color: 'text-success' }
                                ].map((stat, i) => (
                                    <div key={i} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-none">
                                        <span className="text-[10px] font-[950] text-slate-500 uppercase tracking-widest leading-none">{stat.label}</span>
                                        <span className={`text-base font-black ${stat.color} leading-none`}>{stat.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>

                    <Card className="p-10 bg-slate-50 border-2 border-slate-50 rounded-[3.5rem] flex flex-col items-center justify-center text-center group cursor-help hover:bg-white hover:border-slate-100 transition-all">
                        <div className="p-4 bg-white rounded-2xl text-slate-300 mb-6 shadow-xl border border-slate-50 group-hover:scale-110 transition-transform">
                            <Terminal size={32} />
                        </div>
                        <h4 className="font-[950] text-slate-900 uppercase tracking-tighter mb-2">Protocol Code</h4>
                        <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-6">"Escalations are processed as high-priority asynchronous callbacks to ensure zero agent suspension."</p>
                        <div className="flex items-center gap-2">
                            <ArrowDownRight size={16} className="text-primary" />
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest italic">Callback Optimized</span>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default EscalationProtocol;
