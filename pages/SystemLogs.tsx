import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Badge, Modal, PageLoader } from '../components/ui';
import { Download, Search, Trash2, Terminal, Activity, ShieldCheck, ChevronRight, Zap, RefreshCw, Layers, Cpu, Database, Server, Filter, ArrowUpRight, Globe, Code, Signal, FileJson, FileText, Check, X } from 'lucide-react';
import { exportToCSV, exportToJSON } from '../utils/export';
import { supabase } from '../utils/supabase';
import { motion, AnimatePresence } from 'framer-motion';

const SystemLogs = () => {
  const [logList, setLogList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLive, setIsLive] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [nodeFilter, setNodeFilter] = useState('All Nodes');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'CSV' | 'JSON'>('CSV');
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchLogs = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: orgUser } = await supabase.from('users').select('organization_id').eq('id', user.id).single();
      if (!orgUser) return;

      const { data, error } = await supabase
        .from('telemetry_logs')
        .select('*')
        .eq('organization_id', orgUser.organization_id)
        .order('created_at', { ascending: false })
        .limit(100);

      if (!error && data) {
        setLogList(data);
      }
    } catch (e) {
      // Silently fail for simulation/demo
    }
  };

  useEffect(() => {
    fetchLogs().finally(() => setIsLoading(false));

    if (isLive) {
      const interval = setInterval(fetchLogs, 5000);
      return () => clearInterval(interval);
    }
  }, [isLive]);

  const handleExport = () => {
    if (exportFormat === 'CSV') {
      exportToCSV(filteredLogs, 'voxflow_telemetry_ledger');
    } else {
      exportToJSON(filteredLogs, 'voxflow_telemetry_ledger');
    }
    setIsExportModalOpen(false);
  };

  const handleClear = () => {
    setLogList([]);
  };

  const filteredLogs = logList.filter(log => {
    let matchesSearch = false;
    try {
      if (searchTerm.startsWith('/') && searchTerm.endsWith('/')) {
        const pattern = searchTerm.slice(1, -1);
        const regex = new RegExp(pattern, 'i');
        matchesSearch = regex.test(log.message) || regex.test(log.node);
      } else {
        matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.node.toLowerCase().includes(searchTerm.toLowerCase());
      }
    } catch (e) {
      matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.node.toLowerCase().includes(searchTerm.toLowerCase());
    }

    const matchesNode = nodeFilter === 'All Nodes' || log.node === nodeFilter;
    return matchesSearch && matchesNode;
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Infrastructure Observability Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Core <br />Telemetry.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Synchronous event stream from the neural substrate, monitoring packet integrity and node orchestration.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="secondary" className="px-8 h-16 bg-white border-2 border-slate-100 rounded-2xl font-black uppercase text-[10px] tracking-widest text-slate-400 hover:text-error hover:border-error/20 transition-all border-none shadow-sm" onClick={handleClear}>
            <Trash2 size={20} /> Purge Buffer
          </Button>
          <Button
            className="px-10 h-16 bg-slate-950 hover:bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/20 rounded-2xl border-none"
            onClick={() => setIsExportModalOpen(true)}
          >
            <Download size={20} /> Export Protocol
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="flex flex-col md:flex-row gap-6 items-center px-4">
            <div className="flex-1 relative group w-full">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
              <input
                type="text"
                placeholder="Query telemetry buffer ID or message isotope..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
              />
            </div>
            <div className="flex gap-2 p-1.5 bg-slate-100 rounded-[2.5rem] border border-slate-200 shadow-inner w-full md:w-auto">
              <button
                className={`px-8 py-3.5 rounded-[2rem] transition-all font-[950] uppercase text-[10px] tracking-widest flex items-center gap-3 ${isLive ? 'bg-white text-success shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
                onClick={() => setIsLive(true)}
              >
                <span className={`size-2 rounded-full bg-success ${isLive ? 'animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]' : ''}`} />
                Live Stream
              </button>
              <button
                className={`px-8 py-3.5 rounded-[2rem] transition-all font-[950] uppercase text-[10px] tracking-widest ${!isLive ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
                onClick={() => setIsLive(false)}
              >
                Paused
              </button>
            </div>
          </div>

          <Card className="p-0 overflow-hidden bg-slate-950 border-none rounded-[4rem] shadow-2xl relative group">
            <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />

            <div className="px-12 py-8 bg-white/[0.02] border-b border-white/5 flex justify-between items-center relative z-10 backdrop-blur-md">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-2xl text-primary border border-primary/20 shadow-2xl shadow-primary/20"><Terminal size={20} /></div>
                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Active Pulse Ledger</h3>
              </div>
              <div className="flex gap-4">
                <select
                  value={nodeFilter}
                  onChange={(e) => setNodeFilter(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-2xl px-6 py-3 text-[10px] font-black uppercase tracking-widest outline-none text-slate-400 focus:border-primary/50 transition-all cursor-pointer appearance-none pr-10 relative"
                >
                  <option className="bg-slate-900 text-white">All Nodes</option>
                  <option className="bg-slate-900 text-white">NEURAL_CORE</option>
                  <option className="bg-slate-900 text-white">API_GATEWAY</option>
                  <option className="bg-slate-900 text-white">FISCAL_BRIDGE</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto min-h-[500px]" ref={scrollRef}>
              <table className="w-full text-left font-mono">
                <thead className="bg-white/[0.03] text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] border-b border-white/5">
                  <tr>
                    <th className="px-12 py-5 w-16">St</th>
                    <th className="px-6 py-5 w-48">Packet Timestamp</th>
                    <th className="px-6 py-5 w-32">Integrity</th>
                    <th className="px-6 py-5 w-48">Node Origin</th>
                    <th className="px-12 py-5">Internal Signal Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.02]">
                  <AnimatePresence initial={false}>
                    {filteredLogs.map((log, i) => (
                      <motion.tr
                        key={log.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: i < 10 ? i * 0.05 : 0 }}
                        className="hover:bg-white/[0.04] transition-colors group/row"
                      >
                        <td className="px-12 py-5">
                          <div className={`size-2 rounded-full ${log.severity === 'Error' || log.severity === 'Critical' ? 'bg-error shadow-[0_0_15px_rgba(244,63,94,1)] animate-pulse' :
                            log.severity === 'Warning' ? 'bg-warning shadow-[0_0_15px_rgba(245,158,11,0.6)]' :
                              'bg-success shadow-[0_0_15px_rgba(16,185,129,0.6)]'}`}
                          />
                        </td>
                        <td className="px-6 py-5 text-[11px] text-slate-500 font-bold group-hover/row:text-slate-300 transition-colors">
                          {new Date(log.created_at).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          <span className="ml-1 opacity-30 text-[9px]">.402</span>
                        </td>
                        <td className="px-6 py-5 focus:outline-none">
                          <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-md border ${log.severity === 'Error' || log.severity === 'Critical' ? 'text-error border-error/50 bg-error/10' :
                            log.severity === 'Warning' ? 'text-warning border-warning/50 bg-warning/10' :
                              'text-success border-success/50 bg-success/10'
                            }`}>
                            {log.severity}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-[11px] text-primary/80 font-black tracking-[0.1em] group-hover/row:text-primary transition-colors">{log.node}</td>
                        <td className="px-12 py-5 text-slate-400 text-[11px] font-medium leading-relaxed font-mono">
                          <span className="text-white/10 select-none mr-3">❯</span>
                          <span className="group-hover/row:text-slate-200 transition-colors">{log.message}</span>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-48 text-center bg-transparent">
                        <div className="flex flex-col items-center gap-10 opacity-20">
                          <RefreshCw className="animate-spin text-white" size={64} />
                          <p className="text-white font-black uppercase tracking-[0.4em] text-xs">Awaiting Global Substrate Synchronization...</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-12 py-8 bg-white/[0.02] border-t border-white/5 text-[9px] text-slate-500 font-black uppercase tracking-[0.4em] flex justify-between items-center relative z-10 backdrop-blur-xl">
              <div className="flex items-center gap-8">
                <span className="flex items-center gap-3 text-success">
                  <div className="size-2 rounded-full bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]" />
                  Handshake: Optimal
                </span>
                <span className="text-slate-800">|</span>
                <span className="flex items-center gap-2">
                  <Signal size={14} className="text-primary" />
                  Inbound: 4,204 sig/s
                </span>
              </div>
              <div className="flex items-center gap-8">
                <span className="text-slate-700 font-mono tracking-widest">SUB-NODE: 0x{Math.random().toString(16).substr(2, 8).toUpperCase()}</span>
                <span className="text-primary font-black flex items-center gap-2 italic">
                  <Globe size={14} /> Global Availability Zone: US-EAST
                </span>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="p-12 bg-slate-900 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="size-24 bg-primary/20 rounded-[2.5rem] flex items-center justify-center text-primary mb-10 shadow-2xl shadow-primary/20 border border-primary/10 group-hover:scale-110 transition-transform duration-500 animate-pulse">
                <Cpu size={40} fill="currentColor" />
              </div>
              <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-4 leading-none text-white">Substrate <br />Health Core.</h3>
              <p className="text-slate-400 text-xs font-medium italic mb-12 leading-relaxed px-4">"The neural infrastructure is operating at peak computational efficiency across all logical layers."</p>

              <div className="w-full space-y-6">
                {[
                  { label: 'Neural Core-01', value: '99.99%', color: 'text-success' },
                  { label: 'Latency Delta', value: '12ms', color: 'text-primary' },
                  { label: 'Database Flux', value: 'Stable', color: 'text-success' },
                  { label: 'API Refraction', value: 'Nominal', color: 'text-success' }
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between items-center py-4 border-b border-white/5 last:border-none group/stat">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover/stat:text-white transition-colors">{stat.label}</span>
                    <span className={`text-sm font-black ${stat.color} tracking-tight`}>{stat.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-12 w-full">
                <Button className="w-full h-16 rounded-[2.5rem] bg-white text-slate-950 border-none font-[950] uppercase text-[10px] tracking-[0.2em] shadow-2xl transition-transform hover:scale-[1.02]">
                  Global Diagnostics
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm flex flex-col items-center justify-center text-center group cursor-help hover:bg-slate-50/50 transition-all overflow-hidden relative">
            <div className="absolute -top-10 -left-10 p-12 opacity-5 scale-150 -rotate-12 text-slate-900 pointer-events-none">
              <Code size={100} />
            </div>
            <div className="size-20 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-300 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform relative z-10">
              <ShieldCheck size={32} />
            </div>
            <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-4 relative z-10">Integrity Lock</h4>
            <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-8 relative z-10">"Packet streams are hardware-encrypted and niemals persistent without explicit diagnostic authorization."</p>
            <div className="flex items-center gap-3 relative z-10">
              <div className="size-2 rounded-full bg-success animate-pulse" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Protocol Active</span>
            </div>
          </Card>

          <Card className="p-12 bg-primary/5 border-2 border-primary/10 rounded-[4rem] text-center flex flex-col items-center justify-center group overflow-hidden relative">
            <div className="absolute inset-0 bg-primary/2 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Activity size={48} className="text-primary mb-6 animate-pulse" />
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Memory Index Utilization</p>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-6 shadow-inner">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '42%' }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="h-full bg-primary shadow-[0_0_15px_rgba(99,102,241,0.5)]"
              />
            </div>
            <p className="text-[11px] font-[950] text-slate-900 uppercase tracking-widest leading-none">42.4 GB / 100 GB</p>
          </Card>
        </div>
      </div>
      {/* Export Options Modal */}
      <Modal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} className="bg-white p-10 rounded-[3rem] w-full max-w-sm shadow-2xl">
        <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-8">Export Dataset</h3>
        <div className="space-y-4">
          <div
            onClick={() => setExportFormat('CSV')}
            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${exportFormat === 'CSV' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:bg-slate-50'}`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${exportFormat === 'CSV' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}><FileText size={20} /></div>
              <span className="font-black uppercase text-[10px] tracking-widest text-slate-900">Standard CSV</span>
            </div>
            {exportFormat === 'CSV' && <Check size={18} className="text-primary" />}
          </div>

          <div
            onClick={() => setExportFormat('JSON')}
            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${exportFormat === 'JSON' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:bg-slate-50'}`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${exportFormat === 'JSON' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}><FileJson size={20} /></div>
              <span className="font-black uppercase text-[10px] tracking-widest text-slate-900">Binary JSON</span>
            </div>
            {exportFormat === 'JSON' && <Check size={18} className="text-primary" />}
          </div>
        </div>
        <div className="flex gap-4 mt-10">
          <Button variant="secondary" className="flex-1 h-14 rounded-xl font-black uppercase text-[10px] tracking-widest border-none bg-slate-100" onClick={() => setIsExportModalOpen(false)}>Abort</Button>
          <Button className="flex-1 h-14 rounded-xl" onClick={handleExport}>Execute</Button>
        </div>
      </Modal>
    </div>
  );
};

export default SystemLogs;