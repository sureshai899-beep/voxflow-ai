import React, { useState, useEffect, useCallback } from 'react';
import { Card, Badge } from '../components/ui';
import {
    AreaChart, Area, BarChart, Bar, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
    Activity, AlertTriangle, Zap, Phone, TrendingDown, Radio, Wifi, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { connectDashboardWS } from '../services/asr';
import ComponentErrorBoundary from '../components/ComponentErrorBoundary';

// ─── Mock/sample data generator ──────────────────────────────────────────────
function generateHourlyData(points = 12) {
    const now = new Date();
    return Array.from({ length: points }, (_, i) => {
        const h = new Date(now);
        h.setHours(now.getHours() - (points - 1 - i));
        return {
            time: `${h.getHours()}:00`,
            handoff_rate: parseFloat((Math.random() * 40 + 5).toFixed(1)),
            confidence: parseFloat((Math.random() * 0.3 + 0.65).toFixed(2)),
            latency_ms: Math.floor(Math.random() * 300 + 80),
            sip_jitter: Math.floor(Math.random() * 120 + 10),
            calls: Math.floor(Math.random() * 80 + 20),
        };
    });
}

interface AlertBanner {
    id: string;
    type: 'latency' | 'confidence' | 'handoff';
    message: string;
    sessionId?: string;
    value?: number;
    ts: number;
}

// ─── Alert Banner Component ───────────────────────────────────────────────────
const AlertBannerItem = ({ alert, onDismiss }: { alert: AlertBanner; onDismiss: (id: string) => void }) => {
    const colors = {
        latency: 'border-yellow-500/30 bg-yellow-500/5 text-yellow-400',
        confidence: 'border-orange-500/30 bg-orange-500/5 text-orange-400',
        handoff: 'border-red-500/30 bg-red-500/5 text-red-400',
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className={`flex items-center justify-between gap-4 px-5 py-3 rounded-xl border text-sm ${colors[alert.type]}`}
        >
            <div className="flex items-center gap-3">
                <AlertTriangle size={16} />
                <span className="font-semibold">{alert.message}</span>
            </div>
            <button onClick={() => onDismiss(alert.id)} className="opacity-50 hover:opacity-100 text-xs font-bold tracking-widest uppercase">
                Dismiss
            </button>
        </motion.div>
    );
};

// ─── Stat Card Component ──────────────────────────────────────────────────────
const StatCard = ({ label, value, unit, icon: Icon, color, sub }: any) => (
    <Card className="bg-white border-slate-100 p-6 rounded-[2rem] shadow-sm">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-2.5 rounded-xl ${color}`}>
                <Icon size={20} />
            </div>
        </div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-[950] text-slate-900 tracking-tighter">
            {value}<span className="text-base text-slate-400 ml-1 font-bold">{unit}</span>
        </p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </Card>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const ObservabilityDashboard = () => {
    const [data, setData] = useState(generateHourlyData(12));
    const [alerts, setAlerts] = useState<AlertBanner[]>([]);
    const [activeCalls, setActiveCalls] = useState(2);
    const [liveEvents, setLiveEvents] = useState<string[]>([]);

    // Average calculations
    const avgHandoff = (data.reduce((s, d) => s + d.handoff_rate, 0) / data.length).toFixed(1);
    const avgConf = (data.reduce((s, d) => s + d.confidence, 0) / data.length).toFixed(2);
    const avgLatency = Math.round(data.reduce((s, d) => s + d.latency_ms, 0) / data.length);
    const avgJitter = Math.round(data.reduce((s, d) => s + d.sip_jitter, 0) / data.length);

    const pushAlert = useCallback((alert: Omit<AlertBanner, 'id' | 'ts'>) => {
        const id = Math.random().toString(36).slice(2);
        setAlerts(prev => [{ ...alert, id, ts: Date.now() }, ...prev].slice(0, 5));
    }, []);

    const dismissAlert = useCallback((id: string) => {
        setAlerts(prev => prev.filter(a => a.id !== id));
    }, []);

    // Connect to live WebSocket events
    useEffect(() => {
        const disconnect = connectDashboardWS((event, eventData) => {
            setLiveEvents(prev => [`${event}: ${JSON.stringify(eventData)}`, ...prev].slice(0, 10));

            if (event === 'call.started') setActiveCalls(c => c + 1);
            if (event === 'call.ended' || event === 'call.handoff') setActiveCalls(c => Math.max(0, c - 1));

            if (event === 'alert.latency_spike') {
                pushAlert({ type: 'latency', message: `SIP jitter spike: ${eventData.sip_jitter}ms on session ${eventData.sessionId?.slice(0, 8)}`, value: eventData.sip_jitter });
            }
            if (event === 'alert.low_confidence') {
                pushAlert({ type: 'confidence', message: `Low intent confidence ${eventData.confidence_score} — intent: "${eventData.intent_label}"`, value: eventData.confidence_score });
            }
            if (event === 'call.handoff') {
                pushAlert({ type: 'handoff', message: `Warm handoff triggered for ${eventData.phoneNumber}`, sessionId: eventData.sessionId });
            }
        });

        // Check thresholds from static data and push alerts
        if (parseFloat(avgHandoff) > 30) {
            pushAlert({ type: 'handoff', message: `High handoff rate detected: ${avgHandoff}% (threshold: 30%)`, value: parseFloat(avgHandoff) });
        }
        if (parseFloat(avgConf) < 0.65) {
            pushAlert({ type: 'confidence', message: `Low avg confidence pattern: ${avgConf} (threshold: 0.65)` });
        }
        if (avgLatency > 400) {
            pushAlert({ type: 'latency', message: `Avg latency elevated: ${avgLatency}ms (threshold: 400ms)`, value: avgLatency });
        }

        return () => disconnect();
    }, []);

    // Refresh chart data every 30s
    useEffect(() => {
        const interval = setInterval(() => setData(generateHourlyData(12)), 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-2">Neural Observability</p>
                    <h1 className="text-3xl font-[950] text-slate-900 tracking-tight uppercase">Call Intelligence</h1>
                    <p className="text-sm text-slate-400 mt-1 font-medium">Live monitoring of ASR, handoffs, confidence, and SIP quality</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-success/10 text-success px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest">
                        <span className="size-2 rounded-full bg-success animate-pulse" />
                        {activeCalls} Active
                    </div>
                    <Badge variant="neutral" className="text-[9px] font-black tracking-widest uppercase bg-slate-50 border-slate-100">
                        Auto-refresh 30s
                    </Badge>
                </div>
            </div>

            {/* Alert Banners */}
            <AnimatePresence>
                {alerts.length > 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
                        {alerts.map(alert => (
                            <AlertBannerItem key={alert.id} alert={alert} onDismiss={dismissAlert} />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Handoff Rate" value={avgHandoff} unit="%" icon={TrendingDown} color="bg-red-50 text-red-400" sub="Avg this session" />
                <StatCard label="Avg Confidence" value={avgConf} unit="" icon={CheckCircle} color="bg-green-50 text-green-500" sub="Intent scoring" />
                <StatCard label="Avg Latency" value={avgLatency} unit="ms" icon={Zap} color="bg-indigo-50 text-indigo-500" sub="End-to-end" />
                <StatCard label="SIP Jitter" value={avgJitter} unit="ms" icon={Wifi} color="bg-orange-50 text-orange-400" sub="Avg jitter" />
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Handoff Rate */}
                <ComponentErrorBoundary fallbackMessage="Handoff rate chart failed to load.">
                    <Card className="bg-white border-slate-100 p-8 rounded-[2.5rem] shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 bg-red-50 text-red-400 rounded-xl"><TrendingDown size={18} /></div>
                            <div>
                                <h3 className="font-black text-sm text-slate-900 uppercase tracking-tight">Handoff Rate</h3>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">% of calls transferred to human</p>
                            </div>
                        </div>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 800 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 9 }} unit="%" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}
                                        formatter={(v: any) => [`${v}%`, 'Handoff Rate']}
                                    />
                                    <Bar dataKey="handoff_rate" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={20}
                                        label={parseFloat(avgHandoff) > 30 ? { position: 'top', fontSize: 8, fill: '#f43f5e' } : false}
                                    />
                                    {/* 30% threshold line rendered via reference */}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        {parseFloat(avgHandoff) > 30 && (
                            <div className="mt-3 flex items-center gap-2 text-xs text-red-500 font-bold">
                                <AlertTriangle size={12} /> Handoff rate above 30% threshold
                            </div>
                        )}
                    </Card>
                </ComponentErrorBoundary>

                {/* Confidence Score Trend */}
                <ComponentErrorBoundary fallbackMessage="Confidence chart failed to load.">
                    <Card className="bg-white border-slate-100 p-8 rounded-[2.5rem] shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 bg-indigo-50 text-indigo-500 rounded-xl"><Activity size={18} /></div>
                            <div>
                                <h3 className="font-black text-sm text-slate-900 uppercase tracking-tight">Confidence Trend</h3>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Avg intent confidence per hour</p>
                            </div>
                        </div>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 800 }} />
                                    <YAxis domain={[0.5, 1]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}
                                        formatter={(v: any) => [v, 'Confidence']}
                                    />
                                    <Line type="monotone" dataKey="confidence" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 3 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                        {parseFloat(avgConf) < 0.65 && (
                            <div className="mt-3 flex items-center gap-2 text-xs text-orange-500 font-bold">
                                <AlertTriangle size={12} /> Confidence below 0.65 threshold — review intent mappings
                            </div>
                        )}
                    </Card>
                </ComponentErrorBoundary>
            </div>

            {/* Charts Row 2 */}
            <ComponentErrorBoundary fallbackMessage="Latency chart failed to load.">
                <Card className="bg-white border-slate-100 p-8 rounded-[2.5rem] shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-yellow-50 text-yellow-500 rounded-xl"><Zap size={18} /></div>
                        <div>
                            <h3 className="font-black text-sm text-slate-900 uppercase tracking-tight">Latency & SIP Jitter</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">End-to-end response time vs. SIP jitter (ms)</p>
                        </div>
                    </div>
                    <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="gradLatency" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.12} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="gradJitter" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.12} />
                                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 800 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 9 }} unit="ms" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}
                                />
                                <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                                <Area type="monotone" dataKey="latency_ms" name="Latency" stroke="#6366f1" strokeWidth={3} fill="url(#gradLatency)" />
                                <Area type="monotone" dataKey="sip_jitter" name="SIP Jitter" stroke="#f59e0b" strokeWidth={2} fill="url(#gradJitter)" strokeDasharray="4 2" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    {avgLatency > 400 && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-yellow-600 font-bold">
                            <AlertTriangle size={12} /> Latency above 400ms — check SIP provider
                        </div>
                    )}
                </Card>
            </ComponentErrorBoundary>

            {/* Live Event Log */}
            <Card className="bg-slate-900 border-none p-8 rounded-[2.5rem] shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-white/10 text-primary rounded-xl"><Radio size={18} /></div>
                    <h3 className="font-black text-sm text-white uppercase tracking-tight">Live Event Stream</h3>
                    <span className="size-2 bg-success rounded-full animate-pulse ml-auto" />
                </div>
                <div className="space-y-2 font-mono text-xs max-h-48 overflow-y-auto custom-scrollbar">
                    {liveEvents.length > 0 ? (
                        liveEvents.map((ev, i) => (
                            <div key={i} className="text-slate-400 border-b border-white/5 pb-1.5">
                                <span className="text-primary mr-2">&gt;</span>{ev}
                            </div>
                        ))
                    ) : (
                        <div className="text-slate-600 italic">Waiting for live events from backend WebSocket...</div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default ObservabilityDashboard;
