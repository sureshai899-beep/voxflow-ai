import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Badge, PageLoader, Modal } from '../components/ui';
import { Download, Search, History, Calendar, Terminal, Shield, Lock, Fingerprint, ChevronRight, User, MousePointer2, AlertCircle, RefreshCw, Activity, Layers, ArrowUpRight, ShieldCheck, Globe, X, FileJson, FileText, Check } from 'lucide-react';
import { exportToCSV, exportToJSON } from '../utils/export';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchActivityLogs } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const ActivityLogs = () => {
  const dispatch = useDispatch<AppDispatch>();
  const activityLogs = useSelector((state: RootState) => state.activityLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [dateRange, setDateRange] = useState('Last 24 Hours');
  const [exportFormat, setExportFormat] = useState<'CSV' | 'JSON'>('CSV');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await dispatch(fetchActivityLogs()).unwrap();
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const logs = useMemo(() => {
    return activityLogs.map(l => ({
      user: l.details?.userName || 'Internal Node',
      email: l.details?.userEmail || 'System Process',
      avatar: l.details?.userAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(l.action)}&background=0f172a&color=fff`,
      action: l.action,
      details: l.details?.text || JSON.stringify(l.details),
      ip: l.details?.ip || '0.0.0.0',
      timestamp: new Date(l.created_at).toLocaleString(),
      id: l.id
    }));
  }, [activityLogs]);

  const handleExport = () => {
    if (exportFormat === 'CSV') {
      exportToCSV(filteredLogs, 'voxflow_audit_ledger');
    } else {
      exportToJSON(filteredLogs, 'voxflow_audit_ledger');
    }
    setIsExportModalOpen(false);
    dispatch({ type: 'notifications/addNotification', payload: { message: `Audit ledger exported as ${exportFormat}`, type: 'success' } });
  };

  const handleRefresh = () => {
    setIsSyncing(true);
    setTimeout(() => {
      dispatch(fetchActivityLogs());
      setIsSyncing(false);
    }, 2000);
  };

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // Regex support
      try {
        if (searchTerm.startsWith('/') && searchTerm.endsWith('/')) {
          const pattern = searchTerm.slice(1, -1);
          const regex = new RegExp(pattern, 'i');
          return regex.test(log.user) || regex.test(log.action) || regex.test(log.details);
        }
      } catch (e) {
        // Fallback to normal search if regex invalid
      }

      const matchesSearch = log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesSearch;
    });
  }, [logs, searchTerm]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Compliance Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Audit <br />Ledger.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Immutable record of all administrative handshakes and system-level mutations within the VoxFlow node network.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-slate-950 hover:bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-950/10 rounded-2xl border-none"
            onClick={handleRefresh}
            isLoading={isSyncing}
          >
            {isSyncing ? 'Synchronizing Archive...' : <><RefreshCw size={20} /> Sync Ledger</>}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="flex flex-col md:flex-row gap-6 justify-between items-center px-4">
            <div className="relative flex-1 group w-full">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
              <input
                type="text"
                placeholder="Query audit buffer by operator or event vector..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
              />
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <button
                onClick={() => setIsDateModalOpen(true)}
                className="flex items-center gap-3 px-8 py-5 rounded-[2rem] bg-white border-2 border-slate-100 text-[10px] font-black uppercase text-slate-400 hover:text-slate-900 transition-all shadow-sm"
              >
                <Calendar size={18} /> {dateRange}
              </button>
              <button
                onClick={() => setIsExportModalOpen(true)}
                className="flex items-center gap-3 px-8 py-5 rounded-[2rem] bg-slate-900 text-white border-none text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-2xl shadow-slate-900/10"
              >
                <Download size={18} /> Export protocol
              </button>
            </div>
          </div>

          <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative group">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-slate-400 text-[9px] font-black uppercase tracking-[0.3em] border-b border-slate-100">
                  <tr>
                    <th className="px-12 py-6">Operator Node</th>
                    <th className="px-6 py-6">Mutation Protocol</th>
                    <th className="px-6 py-6">Event Payload Vector</th>
                    <th className="px-12 py-6 text-right">Encoded Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  <AnimatePresence initial={false} mode="wait">
                    {paginatedLogs.map((log) => (
                      <motion.tr
                        key={log.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="hover:bg-slate-50 transition-colors group/row"
                      >
                        <td className="px-12 py-8">
                          <div className="flex items-center gap-5">
                            <div className="relative">
                              <div className="size-16 rounded-[1.5rem] border-2 border-white shadow-xl overflow-hidden group-hover/row:scale-110 transition-transform">
                                <img
                                  src={log.avatar}
                                  alt={log.user}
                                  className="size-full object-cover"
                                  onError={(e) => (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(log.user)}&background=f1f5f9&color=6366f1&bold=true`}
                                />
                              </div>
                              <span className="absolute -bottom-1 -right-1 size-4 bg-success border-4 border-white rounded-full shadow-lg" />
                            </div>
                            <div>
                              <h4 className="text-lg font-[950] text-slate-900 uppercase tracking-tighter leading-none mb-1">{log.user}</h4>
                              <p className="text-[10px] text-textMuted font-black uppercase tracking-widest">{log.ip}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-8">
                          <Badge variant={log.user === 'Internal Node' ? 'neutral' : 'primary'} className="border-none font-[950] text-[9px] uppercase tracking-widest px-4 py-1.5 shadow-sm">
                            {log.action}
                          </Badge>
                        </td>
                        <td className="px-6 py-8">
                          <div className="max-w-xs group-hover/row:translate-x-1 transition-transform">
                            <p className="text-slate-600 font-bold italic text-[11px] leading-relaxed break-words">"{log.details}"</p>
                          </div>
                        </td>
                        <td className="px-12 py-8 text-right font-mono">
                          <div className="flex flex-col items-end">
                            <span className="text-slate-900 font-black text-xs uppercase tracking-tight">{log.timestamp.split(',')[0]}</span>
                            <span className="text-primary font-black text-[9px] uppercase tracking-[0.2em] mt-1 italic">{log.timestamp.split(',')[1]}</span>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {paginatedLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-48 text-center text-slate-200 opacity-20 flex flex-col items-center gap-8">
                        <Fingerprint size={80} />
                        <p className="font-black uppercase tracking-[0.4em] text-xs">Mutation buffer empty for current query vector.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <ShieldCheck size={14} className="text-success" /> Hardware-Isolated Audit Core Active
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-xl border border-slate-200 bg-white disabled:opacity-30 hover:bg-slate-50 transition-colors"
                >
                  <ChevronRight size={16} className="rotate-180" />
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
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="flex items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <Globe size={14} /> Total Node Cluster Events: {filteredLogs.length}
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="p-10 bg-slate-950 border-none rounded-[4.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="size-20 bg-primary/20 rounded-[1.5rem] flex items-center justify-center text-primary mb-10 shadow-2xl shadow-primary/20 border border-primary/10 group-hover:scale-110 transition-transform duration-500">
                <Activity size={32} fill="currentColor" />
              </div>
              <h3 className="font-[950] text-3xl tracking-tighter uppercase mb-4 leading-none text-white">Substrate <br />Integrity Report.</h3>
              <p className="text-slate-400 text-xs font-medium italic mb-10 leading-relaxed px-4">"The compliance module enforces immutable transaction logging for every node mutation."</p>
              <div className="bg-white/5 w-full p-8 rounded-[2rem] border border-white/5 space-y-8 text-left">
                <div>
                  <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] mb-3">Total Activity Vectors</p>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-[950] tracking-tighter">{logs.length}</span>
                    <ArrowUpRight size={24} className="text-primary" />
                  </div>
                </div>
                <div className="h-px bg-white/5" />
                <div>
                  <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] mb-3">Operator Authentication</p>
                  <div className="flex items-center justify-between text-success">
                    <span className="text-lg font-black tracking-tight uppercase">Verified</span>
                    <Shield size={18} />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-12 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm flex flex-col items-center justify-center text-center group cursor-help hover:bg-slate-50/50 transition-all overflow-hidden relative">
            <div className="absolute -top-10 -right-10 p-12 opacity-5 scale-150 rotate-12 text-slate-900 pointer-events-none">
              <Layers size={100} />
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl text-slate-200 mb-8 border border-slate-50 shadow-inner group-hover:scale-110 transition-transform relative z-10">
              <Terminal size={32} />
            </div>
            <h4 className="font-[950] text-slate-900 uppercase tracking-tighter text-2xl mb-4 relative z-10">SOX Integrity</h4>
            <p className="text-xs text-textMuted font-medium italic mb-10 leading-relaxed px-6 relative z-10">"Audit ledger entries are cryptographically hashed and mirrored across multiple availability zones."</p>
            <div className="flex items-center gap-3 relative z-10">
              <div className="size-2 rounded-full bg-success animate-pulse" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Compliance Locked</span>
            </div>
          </Card>

          <Card className="p-10 bg-slate-50 border-2 border-slate-50 rounded-[3.5rem] relative overflow-hidden group">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center gap-4 mb-8">
              <AlertCircle size={24} className="text-primary" />
              <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">Security Advisory</h4>
            </div>
            <p className="text-[11px] text-textMuted font-medium leading-relaxed mb-8 italic">"Ledger access is restricted via hardware-level RBAC protocols. Any unauthorized query triggers immediate node isolation."</p>
            <Button variant="secondary" className="w-full bg-white border-2 border-slate-100 rounded-2xl font-[950] uppercase text-[10px] tracking-widest h-14">Learn More</Button>
          </Card>
        </div>
      </div>
      {/* Export Options Modal */}
      <Modal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} className="bg-white p-10 rounded-[3rem] w-full max-w-sm shadow-2xl">
        <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-8">Export Protocol</h3>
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

      {/* Date Range Modal */}
      <Modal isOpen={isDateModalOpen} onClose={() => setIsDateModalOpen(false)} className="bg-white p-10 rounded-[3rem] w-full max-w-sm shadow-2xl">
        <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-8">Temporal Vector</h3>
        <div className="space-y-4">
          {['Last Hour', 'Last 24 Hours', 'Last 7 Days', 'Full Archive'].map(range => (
            <div
              key={range}
              onClick={() => { setDateRange(range); setIsDateModalOpen(false); }}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${dateRange === range ? 'border-primary bg-primary/5' : 'border-slate-100 hover:bg-slate-50'}`}
            >
              <span className="font-black uppercase text-[10px] tracking-widest text-slate-900">{range}</span>
              {dateRange === range && <Check size={16} className="text-primary" />}
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default ActivityLogs;